window.pixelBatch("181-16bit",[
function(){
const mechanic_16bit = (() => {
  // 整備士　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", s: "#f39964",
    t: "#ffdab3"
  };

  const worker = { x: -2, y: -3, rows: [
    ".............KKKKKKKKKKK....................",
    "..........KKKKKKKKKKKKKKKKK.................",
    ".......KKKKKKKEEEEEEEEEKKKKKK...............",
    ".....KKKKKKRRRRRRRRRRREEEEKKKKK.............",
    "....KKKKRRRPPPPPPPRRRRRRREEEKKKK............",
    "...KKKRRRPPPPPPPPPPPRRRRRRREEEKKK...........",
    "..KKKRRPPPPPPPPPPPPPPPRRRRRREEEKKK..........",
    ".KKKRRRPPPPPPPPPPPPPPPRRRRRRREEEKKK.........",
    ".KKRRRPPPPPPPPBBBBBPPPPRRRRRBBBBBKKK........",
    ".KKRRRRPPPPPSSSSSSSBBPRRRRSSSSSSSBKKK.......",
    ".KKRRRRPPPPSSSdddbbSBBRRRSSSSdddSSBKKK......",
    "KKKRRRRRRPSSdnnnnndbSBBRRSSSnnnddSBBKKK.....",
    "KKMDDDDDDSSddnWWnnddbSBDSSSnWWnnddSBKKKKKK..",
    "KKMDDDDDDSSddnnnnnddbaBKSSadnnndddaBKMKKKKK.",
    "KKMDDDDDDSSdddddddddbaBKSSadddddddaBKPPRRKKK",
    "KKKDDDDDDKSadddddddbaaBKKSaadddddaaBKRRRRRKK",
    ".KKDDDDDDDKSaadddbbaaBKDDSSaadddaaBKRRRRRRKK",
    ".KKMMERRMMKKSaaaaaaaBKKMMKSSaaaaaBKKRRRRRKKK",
    ".KKHMMEERMMKKKBaaaBKKKMMMMKKBaaaBKKMMMKKKKK.",
    ".KKHHMMEEEERKKKKKKKKKREEEEEKKKKKKKtttKKKKK..",
    ".KKHHHMMMEEEEEEKKKEEEEEEEEEEMKKKtttttKK.....",
    ".KKKHHHMMMMEEEEEEEEEEEEEEEMMMMttKKtttKK.....",
    "..KKHHHHtMMMMMEEEEEEEEEMMMMMtttKWWKttKK.....",
    "..KKHHHHtttMMMMMMMMMMMMMMMtttttKWWKtsKK.....",
    "..KKKHHHttttHHHMMMMMMMKKtttttttKBBKtKKK.....",
    "...KKHHHHtttttHttttKBBBKttttttttKKtsKK......",
    "...KKHHHHHsssHHtPPPPKKKtttttttttttsKKK......",
    "...KKHHHHHHHHHssPPPPtttttttttttttssKK.......",
    "...KKHHHHHHHHsssstttttttttHHHHttssKKK.......",
    "...KKHHKKKHHHHssssstttttttttttsssKKK........",
    "...KKKKKKaaHHHHHsssssstttttssssaaaKKK.......",
    "...KKKKaaaacHccccsssssssssssssaaaaaKK.......",
    "..KKKaaaaaacccccccbbbsssssccccaaaaaKKK......",
    "..KKaaaaaaacccHbbbbHbbbbbccccccaaaaaKK......",
    "..KKaaaJJJaccHddddddHbbbbccccccaaaaaKK......",
    "..KKaSSSSSJJcHcccccbHbbbbcccccccaaaaKK......",
    ".KKKSSSSSSSJDHcccccbHbbbbcccccccaaaaKKK.....",
    ".KKSSSSSSSSSJHbcccbbHbbbbccccccbaaaaaKK.....",
    ".KKSSSSSSSSSJHHbbbbHHbbbbbccccbbaaaaaKK.....",
    ".KKSSSSSSSSSJDHHHHHHbHOOOHccbbbbaaaaKKK.....",
    ".KKSSSSSSSSSJDjjjjjjHYYYYYHjjjjjjaaKKK......",
    ".KKSSSSSSSSSJDjjjjjjHGGGGOHjjjjjjKKKK.......",
    ".KKKSSSSSSSJDjjjjjjjHOGGOOHjjjjjjKKK........",
    "..KKDSSSSSJJDjjjjjjjHHOOOHHjjjjjjKK.........",
    "..KKDDDJJJDDDbbbbbbbbHHHHHbbbbbaaKK.........",
    "..KKKDDDDDDDbbbbbbbbbaabbbbbbbbaaKKKK.......",
    "...KKKKDDDbbbbbbbbbbaaabbbbbbbbaaaKKKK......",
    "....KKKKKKbbbbbbbbbbaaKabbbbbbbaaaDDKKK.....",
    "......KKKKbbbbbbbbbaaaKaaaaaaaaaaaHDDKKK....",
    ".......KKaaaaaaaaaaaaKKKaaaaaaaaaaaHDDKKK...",
    ".......KKaaaaaaaaaaaaKKKaaaaaaaaaaaHHDKKK...",
    ".......KKKKHHHaaaaaaDKKKKaaaaaHTTTTTHDKKK...",
    "........KKKHHHHTTTTTDKKKKKKHHHHTTTTTHDKKK...",
    "........KKKDHHHHHHHDDKKKKKKDHHHHHHHHDDKKK...",
    "........KKKKDHHHHHDDKKKKKKKKDHHHHHHDDKKKK...",
    ".........KKKKDDDDDDKKKK..KKKKDDDDDDDKKKK....",
    "..........KKKKKKKKKKKK....KKKKKKKKKKKKK.....",
    "...........KKKKKKKKKK......KKKKKKKKKKK......",
    "............KKKKKKKK........KKKKKKKKK......."
  ] };

  const wrench = { x: 34, y: 11, rows: [
    "........KK..........",
    "......KKBBK.........",
    ".....KBBBBK.........",
    ".....KBCBBK......K..",
    "....KBCCBBK.....KBK.",
    "....KBCCBK.....KBBK.",
    "...KBCCCBK....KBBBK.",
    "...KWWCCBBKK..KBBBBK",
    "..KBWWWCBBBBKKBBCBBK",
    "...KBWWWCCBBBBBCCBBK",
    "...KBBWWWCCCBBCCBBK.",
    "....KBCWWCCCCCCCBBK.",
    "....KBBCCCCCCCCBBK..",
    ".....KBCCCCBBBBBK...",
    ".....KBBBBBBBBBBK...",
    "......KBBBBBBBBK....",
    "......KBBBBBBBK.....",
    "......KCAAABBK......",
    "......KCAAABBK......",
    "......KCAABBBK......",
    ".....KCAAABBBK......",
    ".....KCAAABBK.......",
    ".....KCAABBBK.......",
    ".....KCAABBBK.......",
    "....KCAAABBBK.......",
    "....KCAAABBK........",
    "....KCAABBBK........",
    "...KCAAABBBK........",
    "...KCAAABBK.........",
    "...KSSSBBBK.........",
    "..KAAASSBBK.........",
    ".KAAADASSBK.........",
    "KDSADDDSSDK.........",
    "KDSDDDDDSDK.........",
    "KDDSDDDSDDK.........",
    ".KDDSDSDDK..........",
    "..KDDDDDK...........",
    "..KBDDDBK...........",
    "...KKKKK............"
  ] };

  const grip = { x: 26, y: 29, rows: [
    "...KKKKKKKK.KKK.....",
    "..KbbbbbbbbKBBBKK...",
    ".KbccccccSSSSSSSBK..",
    "KacccccccSACCAASBBK.",
    "KaccccccSSACCAASSBK.",
    "KaccccccSSAAAABBBBBK",
    "KaccccccSSSSSSSSSBDK",
    "KabcccccDSSSSSSSBBDK",
    ".KabbbbbbSSSSSBBBBK.",
    "..KaaaaaaDDDBBBDDDK.",
    "...KKKKKKKDDDDDDDK..",
    "..........KKDDDKK...",
    "............KKK....."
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
    const t = frame % 40;
    const turn = Math.sin(Math.PI * t / 20);
    const y = -Math.round(Math.abs(turn));
    paint(worker, 0, y);
    tilt(wrench, 39, 35, 0.34 * turn, 0, y);
    paint(grip, 0, y);
    if (t >= 8 && t <= 12) shine(15, 9 + y, 3 - Math.abs(t - 10));
    return canvas;
  };
})();
return mechanic_16bit;
},
function(){
const gargoyle_16bit = (() => {
  // 石のガーゴイル　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    Y: "#fff28a", f: "#49266a"
  };

  const leftWing = { x: -2, y: 3, rows: [
    "..KK....................",
    ".KDDKKKK................",
    ".KDDDDDDKKK.............",
    ".KDBBDDDDDDK............",
    ".KDBSSBBBDDDK...........",
    ".KDBSSSSBBBDDK..........",
    ".KDBBSSSSSBBDDK.........",
    ".KDBBBBSSSSBBDDK........",
    "KDDDBffBBSSSBBDDK.......",
    "KDDDBffffBBBBBBDK.......",
    "KDDDBfffffBBSBBDDK......",
    "KDDDBBffffBBSSBBDDK.....",
    "KDDDBBfffBBBSSBBBDDK....",
    "KDDDBBfffBBBSSSBBBDDK...",
    ".KDDDBfffBBBfSSSBBBDDK..",
    ".KDDDBfffBBBffSSSBBDDK..",
    "..KDDDBfBBBBfffSSBBDDK..",
    "..KDDDBfBBfBfffSSSBDDK..",
    "...KDDBfBBfBffffSSSBDK..",
    "...KDDDfBBfBffffBSSBDDK.",
    "....KDfBBBfBfffffSSSDDK.",
    "....KDfBBffBfffffBSSDDK.",
    "...KDffBBffBfffffBBBDDK.",
    "...KDffffffBffffffBBDDK.",
    "..KDDBBBfffBffffffBBDDK.",
    "..KDBBBBBffBfffffffBBDK.",
    ".KDDDDBBBffffffffffBBDK.",
    ".KDDDDDDBBfffffffBBBBDDK",
    "..KKDDDDBBfffDDDDBBBBDDK",
    "....KKDDDBBBDDDDDDDDDDDK",
    "......KDDBBBDDDDDDDDDDDK",
    "......KDDBBDDDDDDDDDDDDK",
    "......KDDBDDDDKKKKKKKKK.",
    "......KDDDDDDK..........",
    "......KDDDDDK...........",
    "......KDDDKK............",
    "......KDDK..............",
    "......KDK...............",
    ".......K................"
  ] };

  const rightWing = { x: 31, y: 6, rows: [
    "...................K...",
    ".................KKDK..",
    "................KDDDK..",
    "...............KDDBDK..",
    ".............KKDDBBDK..",
    "............KDDDBSSDK..",
    "..........KKDDDBSSSDK..",
    ".........KDDDBBSSSDK...",
    "........KDDDBBSSSBDK...",
    "........KDDBBSSSBBDK...",
    ".......KDDBBSSSBBBDK...",
    ".......KDDBSSSBBBDDK...",
    "......KDDBBSSBBBBDDK...",
    "......KDDBBBBBBBBDDDK..",
    "......KDBBBBBBBBBBDDK..",
    ".....KDDBBBBBBBBBBBDDK.",
    ".....KDDBBBBBBBBBBBDDK.",
    "....KDDBBBBBBBBBBBBBDDK",
    "....KDDBBBBBBBBBBBBDDDK",
    "....KDDBBBBBBBBBBDDDDK.",
    "...KDDBBBBBBBBBBDDDDK..",
    "...KDDBBBBBBBBBBDDKK...",
    "..KDDBBBBBBBBBBBDDK....",
    "..KDDBBBBBBBBBBBDDK....",
    "..KDDDDBBBBBBBBBDDK....",
    ".KDDDDDDDDBBBBBBDDK....",
    ".KDDDDDDDKKDDDBBDDK....",
    "KDDDDDKKK..KKDDDDDK....",
    "KDDKKK.......KDDDDK....",
    ".KK...........KDDDK....",
    "...............KKDK....",
    ".................K....."
  ] };

  const statue = { x: 5, y: -4, rows: [
    "........KKK........................KKK......",
    ".......KKKKK......................KKKKK.....",
    ".......KKBKKK....................KKKBKK.....",
    ".......KKBBKKK..................KKKBBKK.....",
    ".......KKBSBKKK...KKKKKKKKK.....KKBABKK.....",
    "......KKKBSSBKKKKKKKKKKKKKKKKK.KKKAABKK.....",
    "......KKBBBSSBKKKKKBBBBBBBKKKKKKKAABBKK.....",
    "...KKKKKBBBSSSBSSSSSSSSSSSBBBKKKBAABKKK.....",
    "..KKKKKKBBBSSSBBSSSSSSSSSSSSBBBBAABBKK......",
    "..KKDKKKBBBSSSSBBAAAAASSSSSSSSBAAABBKK......",
    "..KKDDDKKBBBSSSSBBBAAAAASSSSSSAABBBBKK......",
    "..KKDDDDKKBBSSSBBBBBAAAAASSSSBBBBBBKKK......",
    "..KKDSDDDSSBSBBBBBBBAAAAAASSSSBBBBBKKK......",
    ".KKKDSSDDDDABBBBBBBBBBAAAASSSSBBBBBBKKK.....",
    ".KKDDDSSDBBBBBBBBBBBBBBAAASSBBBBBBBAAKK.....",
    ".KKDDDSSSBBBBBAAABBBBBBBBABBBBBBBAAAAKK.....",
    ".KKDDDSSSSBBBBAAAAAABBBBBBBBBBBAAAAADKKK....",
    ".KKDDDDSSSBBBBDDAAAAAAABBBBBBAAAAADDDBKKK...",
    ".KKDDDDSSSSBBBDDDDDAAAAAABBBAAAADDDDBBBKK...",
    ".KKKDDDDSSSBBBBDDDDDDDAAABBBAADDDDDDBBKKK...",
    "..KKKDDDDSSBBBBDDDDDDDDDDBBBDDDDDDDDBBKK....",
    "...KKKDDDDDSBBBDDDDDDDDDBBBBBDDDDDDDBDKK....",
    "....KKKDDDDDBBBBDDDDDDBBBBBBBBBDDDDBBDKK....",
    ".....KKKDDDDDBBBDDDSSSSSSSSSSSSSBBDBBKKK....",
    "......KKDDDSSBBBBSSSSSSDDDSSSSDDDSBBDKK.....",
    "......KKDBBSSSSSSSSSSSDDDDDSSDDDDDSBBKKK....",
    "......KKKDBBBSSDSSSSSSSDDDSSSSDDDSSBBDKK....",
    ".......KKDDBBBBDSSSSSSSSSSSSSSSSSSSBBDKK....",
    ".......KKKDDBBBDDSSSKCCCCKKKKKCCCCKBDDKK....",
    "........KKKDDBBBDDDSKKCCCKKKKKCCCCKDDKKK....",
    ".........KKKDDBBBDDDDDCCCBBBBBBCCDDDKKK.....",
    "........KKKSSDDDBBBDDDDCDDDDDDDCCDKKKK......",
    ".......KKKSSSSDDDDDBBBBCDDDDDDDCDKKKK.......",
    ".......KKBSSSSSSDDDDDDDDDDDDDSSBDDKK........",
    "......KKKSSSSSSSSSSSDDDDDSSSSSSBDDKKK.......",
    "......KKBSSSSSSSSSSSSSSSSSSSSSBBBDDKK.......",
    "....KKKKSSSSSSSSSSSSSSSSSSSSSSSBBDDKKKK.....",
    "...KKKKSSSSSBSSSSSSSSSSSSSSSSSSBBBBBKKKK....",
    "..KKKSSSSSSSSSBSSSBBBBBSSSSSSBSSSSSBBBKKK...",
    ".KKKSSSSSSSSSSSBSSBBBBBBBBBBSSSSSSSSSBBKKK..",
    ".KKSSSSSSSSSSSSSBSSSSSBBBBBSSSSSSSSSSSBDKK..",
    ".KKSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSBBKK..",
    "KKKSSSSSSSSSSSSSBBSSSBBBBBSSSSSSSSSSSSSBKKK.",
    "KKSSSSSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSBDKK.",
    "KKDSSSSSSSSSSSSSBBDSSSSSSSSSSSSSSSSSSSSBDKK.",
    "KKDSSSSSSSSSSSSSBBDSSSSSSSDSSSSSSSSSSSBBDKK.",
    "KKDSSSSSSSSBBBBBBBDSSSSSSSSSSSBBBBBBBSBDKKK.",
    "KKKBSSSSSSSSSSSSSSSBBSSSSBBDSSSSSSSSSBBDKK..",
    ".KKDBSSSAAAAAAAAASSSBBBBBBSSAAAAAAASSSSBKKK.",
    ".KKDDBSSAAAAAAADDSSDDBBBBBSAAAAAAADDSSDDBKKK",
    ".KKKDDSSAAAAAAADDSSDDBBDBSSSAAAAAADDSSDDBDKK",
    "..KKKDSSSSSSSSSDDSSDDBBDDDSSSSSSSSDDSSDDBDKK",
    "...KKDDSSSSSSSSDDSSDDBDDDDSSSSSSSSDDSSDDDDKK",
    "...KKKDDSSSSSSSDDSSDDDDKKKDDSSSSSSDDSBDDDKKK",
    "....KKKDDDDBBBBDDBDDDDKKKKKDDDBBBBDDBDDDKKK.",
    ".....KKKKDDDDDDDDDDDDKKK.KKKDDDDDDDDDDDKKK..",
    "......KKKKKKDDDDDKKKKKK...KKKKKDDDDDKKKKK...",
    "........KKKKKKKKKKKKKK.....KKKKKKKKKKKKK....",
    "...........KKKKKKK............KKKKKKK......."
  ] };

  const eyes = { x: 20, y: 14, rows: [
    "....................R",
    "RR................RRR",
    ".RRRRR..........RRRR.",
    ".RRRYYRR......RYYRRR.",
    "..RRYYR........YYRR..",
    "....RR.........RR...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 56;
    const wake = Math.min(1, Math.max(0, Math.min(t - 8, 47 - t) / 10));
    const spread = Math.min(1, Math.max(0, Math.min(t - 14, 43 - t) / 10));
    tilt(rightWing, 36, 31, 0.32 * spread - 0.22, 0, -Math.round(3 * spread));
    tilt(leftWing, 17, 31, 0.41 - 0.52 * spread, 0, -Math.round(3 * spread));
    paint(statue);
    if (wake > 0.2) paint(eyes);
    if (wake === 1) {
      shine(24, 17, 2, "R");
      shine(36, 17, 2, "R");
      dot(24, 17, "Y");
      dot(36, 17, "Y");
    }
    return canvas;
  };
})();
return gargoyle_16bit;
},
function(){
const seahorse_16bit = (() => {
  // サンゴのタツノオトシゴ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const fin = { x: -1, y: 14, rows: [
    "......K................",
    ".....KJKK..............",
    ".....KJJJKK............",
    ".....KJTJJJKK..........",
    ".....KJTTTJJJKK........",
    ".....KJTTTTTJJJKK......",
    ".....KJJYYTTTJJJJKK....",
    "...KKJJJYYYTTTTJJJJK...",
    ".KKJJJTTTYYYYTTTTJJK...",
    "KJJTTGGGTTYYYYTTTTJJK..",
    ".KJJTGGGGGGTYYYTTTJJK..",
    "..KJJTTGGGGGGYYYYTJJK..",
    "...KKJJTTTGGGGGGYYJJK..",
    ".....KJJTTTTGGGGGGTJJK.",
    "....KJJTTTTTTTTGGGTJJK.",
    "...KJJTTTTTTTGGGGGGJJK.",
    "...KJTTGGGGGGGGGGGGJJK.",
    "..KJTTTGGGGGGGTTTTJJJJK",
    ".KJJJJJJJJTTTTTTJJJJJJK",
    "..KKKJJJJJTTTTTJJJJJJK.",
    ".....KKKJTTTTJJJJJJKK..",
    ".......KJTTTJJJJJKK....",
    ".......KJTJJJJJKK......",
    "......KJJJJJJKK........",
    "......KJJJJKK..........",
    "......KJJKK............",
    ".......KK.............."
  ] };

  const horse = { x: 4, y: -2, rows: [
    "...........KKK.............................",
    "..........KKKKK.....KKK....................",
    "..........KKJKKK...KKKKK...................",
    "..........KKJJKKK.KKKJKK...................",
    "..........KKJJJKKKKKJJKK...................",
    ".........KKKJTJJKKKJJJKKKKK................",
    "....KKKKKKKJJTTJOOOOOOOKKKKK...............",
    "...KKKKKKKKJJTTTTTTTTTTTOOKKK..............",
    "...KKJJJKKKJTTTTTTTTFFFTTOOKKK.............",
    "...KKKJJJJTTGGGGGGFFFFFFFTTOKKK............",
    "....KKJJTTTGGGGGGFFFFFFFFFTTOKKK...........",
    "....KKKJJTTGGGGGGFFFFKKKKFTTOOKKK..........",
    ".....KKJTTGGGGGGGFFFKKKWWKTTTOOKK..KKKKK...",
    "...KKKKKTTTGIGGGFFFFKKKWWKFTTOOKKKKKKKKKK..",
    ".KKKKKJJTTTIIIGGFFFFKKKKKKFOTOOJKKKKOOOKKK.",
    "KKKKJJJJTTIIIIIGFFFFKKKKKKFGGOOOOOKJTTTJKK.",
    "KKJJJJTJTTTIIITTTFFFKBBBBKGGGGGGGGGIIIHTKK.",
    "KKKJJJJJOTTTITTTTFFFFKKKKFGGGGGGGGGIIIHTKKK",
    ".KKKKJJJOTTTTTTTTFFFFFFFFFGGGGGGGGJIIHHHJKK",
    "..KKKKKJJOTTTTTPPPPPFFFFFOOOGGGGGGJTTHHHJKK",
    "....KKKOJJOOTTTPPPPPFFFOOOHHOOOOOOJTTHHHJKK",
    "....KKKOOJJOOTTTTTTTTTTTHHOOOOOOOOOJTTHJKKK",
    "....KKOOOOJJOOOOOOOOOOOOOOOJOOOOOOOJOOHJKK.",
    "....KKOOOOOJJOOOOOOOOOOOOOJJKKKKOOOJJJJJKK.",
    "....KKOOOOGGJJJJOOOOOOOJJJJKKKKKKKKKKJKKKK.",
    "....KKOOOGIGGGJJJJJJJJJJJKKKK..KKKKKKKKKK..",
    "....KKTOOIIIGGGGGJJJJJJKKKKK........KKK....",
    "....KKTOOGIGGGGGGIIIIIOKKK.................",
    "....KKTOGGGGGGGGIIIIIIIKK..................",
    "...KKKTOGGGGGGGGTTTIIIIKKK.................",
    "...KKJTOGGGGGGGGIIITTTTJKK.................",
    "...KKJTOGGGGGGGIIIIIIIIIKK.................",
    "...KKJTTGGGGGGGIIIIIIIIIKK.................",
    "...KKJTTOIGGGGGTTTTIIIIIKKKKK..............",
    "...KKJTTIIIGGGGIIIITTTTIKKKKKK.............",
    "...KKKOTTIGGGGGIIIIIIIIIJJJJKKKK...........",
    "....KKJTTTGGGGGGIIIIIIITTTTJJKKKK..........",
    "....KKJOTTTGGGGGTTIIIIIGGGGTJJJKKK.........",
    "....KKJJOTTTGGGGIITTTIITTTTGTTTJKK.........",
    "....KKKJOOOTTTGGGIIIIIJJJJJTGGTJKKK........",
    ".....KKKJOOOOOOOOOIIIKKKKKJTTGTTJKK........",
    ".....KKKJJOOOOOOOOOJJKKKKKKJTTGTJKK........",
    ".....KKJJJJJOOOOOJJJKKKKKKKKJTTTJKK........",
    ".....KKJTGJJJJJJJJJJJKKKKKKKJTGTJKK........",
    ".....KKJJTGTJJJJKJGGJJJJKKKKJTGTJKK........",
    ".....KKJTGGGTJJKKJJGGGGJKKKKJTGTJKK........",
    ".....KKJJTGGGTJKKKJJJJJJKKKKJTGTJKK........",
    ".....KKKJJTTTTJJKKKKKKKKKKKKJTGTJKK........",
    "......KKKJTGGGTJJKKKKKKKKKKJTTTTJKK........",
    ".......KKKJTGGGTJJKKKKKKKJJTTGTJKKK........",
    "........KKJJTGGGTJJKKKKKJTTTGTTJKK.........",
    "........KKKJJTGGGTJJJJJJTTGGTTJKKK.........",
    ".........KKKJJTGGGTTTTTTTGTTTJKKK..........",
    "..........KKKJJTTTGGTGGTGTTJJKKK...........",
    "...........KKKJJJTTTTTTTTTJKKKK............",
    "............KKKKJJJJJJJJJJJKKK.............",
    ".............KKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const t = frame % 36;
    const y = Math.round(2 * Math.sin(t * Math.PI / 18));
    const sway = Math.round(Math.cos(t * Math.PI / 18));
    tilt(fin, 15, 27, 0.18 * Math.sin(t * Math.PI / 3), sway, y);
    paint(horse, sway, y);
    return canvas;
  };
})();
return seahorse_16bit;
},
function(){
const parachute_16bit = (() => {
  // 補給用パラシュート　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce"
  };

  const canopy = { x: -1, y: -1, rows: [
    "......................KKKKKKK......................",
    "..................KKKKEEEEAAEKKKK..................",
    "...............KKKEEERRWERECAAEEEKKK...............",
    ".............KKEEEERRWERRRREECAAEEEEKK.............",
    "...........KKEEERRRSWERRRRRREECCAAEEEEKK...........",
    "..........KMEERRRRWWWERRRRRREECCCCAAEEEMK..........",
    ".........KEEERRRSWWWERRRRRRRREECCCCCAAEEEK.........",
    "........KEEPPRRSWWWWEPPRRRRRREECCCCCCAAEEEK........",
    ".......KEEPPPRSWWWWEFFPRRRRRREEECCCCCAAEEEEK.......",
    "......KEEPPPRRSWWWWEFFPRRRRRREEECCCCCCAAEEEEK......",
    ".....KERRPPRRSWWWWERFFPRRRRRRREEECCCCCAARREEEK.....",
    "....KMRRPPPRRWWWWWERPPRRRRRRRREEECCCCCAARRREEMK....",
    "...KMERPPPRRWWWWWERRPPRRRRRRRREEEECCCCCAARREEEMK...",
    "...KERPPPRRSWWWWWERRPPRRRRRRRREEEECCCCCAARRREEEK...",
    "..KMERPPRRRSWWWWWERPPPRRRRRRRREEEECCCCCAAARRREEMK..",
    "..KMRRRRRRSWWWWWWERPPRRRRRRRRREEEECCCCCAAAERREEMK..",
    ".KMERRRRRRSWWWWWWERPPRRRRRRRRREEEECCCCCAAAERRREEMK.",
    ".KMERRRRRRSWWWWWWERRRRRRRRRRRRREEECCCCCCAAEERREEMK.",
    ".KMRRRRRRRSWWWWWWRRRRRRRRRRRRRREEECCCCCCAAEERRREMK.",
    ".KERRRRRRRSWWWWWWRRRRRRRRRRRRRREEEECCCCCAAEEERREEK.",
    "KMRRRRRRRRWWWWWWERRRRRRREEEERRREEEECCCCCAAAEEEEEEMK",
    "KMRRRRRRRSWWWWWSERRREEEEEEEEEEEEEEECCCCCAAAEEEEEEMK",
    "KMRRRRRRRSWWSSSSEEEEEEEEEEEEEEEEEEEAAAAAAAAEEEEEEMK",
    ".KRRRKKRRSSSSSSSEEEEEEKKKKKKKKEEEEEAAAAAAAAKKKKKKK.",
    "..KKK..KRSSSKSSSEEEEKK........KKEEEAAKKAAAAK.......",
    "........KSRK.KKSEEKK............KAEKK..KKAAK.......",
    ".........KK....KKK...............KK......KK........"
  ] };

  const crate = { x: 12, y: 35, rows: [
    "...KKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    ".KKKJDDDJJJJJJJJJDDDJKKK.",
    "KKKJTDSDTTTTTTTTTDSDTJKKK",
    "KKHOTDIDOOOOOOOOODIDOJHKK",
    "KKHOTIIITTTTTTTTTIIIHJHKK",
    "KKHOHDIDIHTTTTTTTDIDHJHKK",
    "KKHOHDSDTIHJJJJJJDSDHJHKK",
    "KKHOHDSDTTIHOOOOODSDHJHKK",
    "KKHOHDSDHTTIHOOOODSDHJHKK",
    "KKHOHDSDOHTTIIHOODSDHJHKK",
    "KKHOHDSDJJHTTTIHJDSDHJHKK",
    "KKHOHDSDOOOHHTTIHDSDHJHKK",
    "KKHOHDSDOOOOOHTTIDSDHJHKK",
    "KKHOHDSDOOOOOOHTTDSDHJHKK",
    "KKHOHDSDHHHHHHHHTDSDHJHKK",
    "KKHJODSDOOOOOOOOODSDTJHKK",
    "KKKHJDDDJJJJJJJJJDDDTHKKK",
    ".KKKHDDDHHHHHHHHHDDDHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const x = Math.round(3 * Math.sin(phase));
    const y = Math.round(1.4 * Math.cos(phase * 2));
    const drift = Math.round(4 * Math.sin(phase - 0.95));
    const lower = Math.round(Math.cos(phase * 2 - 0.8));
    for (const [from, to] of [[1, 16], [9, 17], [16, 21], [32, 27], [40, 31], [47, 32]]) {
      const len = 15 + lower - y;
      for (let j = 0; j <= len; j++) {
        const px = Math.round(x + from + (to + drift - from - x) * j / len);
        span(px, 22 + y + j, 2, "D");
      }
    }
    paint(canopy, x, y);
    tilt(crate, 24, 37, (x - drift) / 48, drift, lower);
    return canvas;
  };
})();
return parachute_16bit;
},
function(){
const honey_16bit = (() => {
  // 森のはちみつ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const jar = { x: -2, y: 13, rows: [
    ".................KKKKKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKCCCCCCCCCKKKKKKKKK.........",
    ".......KKKKKCCCCCCHHHHHHHHHCCCCCCKKKKK.......",
    "......KKKKCCCHHHHHHHHHHHHHHHHHHHCCCKKKK......",
    "......KKACCHHHHHHHOOOOOOOOOHHHHHHHCCAKK......",
    ".....KKKCCHHOOOOOOOOOOOOOOOOOOOOOHHCCKKK.....",
    ".....KKAACCOOOOOOOOOOOOOOOOOOOOOOOCCAAKK.....",
    ".....KKDAACCOOOOOOOOOOOOOOOOOOOOOCCAADKK.....",
    ".....KKKAAAACCCCCCOOOOOOOOOCCCCCCAAAAKKK.....",
    "....KKKADDAAAAAAAACCCCCCCCCAAAAAAAADDSKKK....",
    "...KKKACWWWWDAAAAAAAAAAAAAAAAAAADDDCSSSKK....",
    "...KKACWWWWWCDDDDDAAAAAAAAADDDDDCCCCCSSKKK...",
    "..KKKACWWWWWGGGYYYDDDDDDDDDYYGGOJJJCCSSSKKK..",
    "..KKACWWOWWGGGYYYYYYYYYYYYYYYYYYYYJJCCSSSKK..",
    ".KKKACWOGWWGYYYYYYYYYYYYYYYYYYYYYYYJJCSSSKKK.",
    ".KKBCCWGWWWYYYYYYYYYYYYYYYYYYYYYYYYJJHCSSBKK.",
    ".KKACCGGWWYYYYYYYYYYYYYYYYYYYYYYYYYYJJCSSSKK.",
    ".KKACWGWWWYYYYYYYYYYYYYYYYYYYYYYYYYYJJHSSSKK.",
    "KKKCCWGWWYYYYYYYYYYYYYYYYYYYYGGYYYYYYJJCSSKKK",
    "KKBCCGGWWYYYYYYYYYYYYYYYYYYYYGGGGGGYYJJCSSBKK",
    "KKBCCGGGGGYYYYYYYYYYYHHHHHHYGGGGGGGGJJJHSSBKK",
    "KKBCCGGGGGYYYYYYYYYYHHYYYYHHGGGGGGGGJJJHSSBKK",
    "KKBCCHGWWGYYYYYYYYGGHYYYYYYHHGGGGGGJJJJHSSBKK",
    "KKBSCHGWWGYYYYYYYGGHYYYYYYYYHGGGGGGJJJJHSSBKK",
    "KKKSCHGWWGYYYYYYYGHYYYYYYYYYYHGGGGGJJJJHSSKKK",
    ".KKBCCHWWGGYYYYYGGGHYYYYYYYYHGGGGGJJJJHSSBKK.",
    ".KKBSCHJGFFGYYYYGGGGHYYYYYYHHGGGGJJJJJHSSBKK.",
    ".KKBSCHHJFFGGGYGGGGGHHYYYYHHGGGGJJJJJHHSSBKK.",
    ".KKKBSCHJJGGGGGGGGGGGHHHHHHGGOOOJJJJJHSSBKKK.",
    "..KKBBCHHJJGGGGGGGGGGGGGGGGGOOOOOJJJHHSBBKK..",
    "..KKKBSCHHJJJJGGGGGGGGGGGGGOOOOOOOJHHSSBKKK..",
    "...KKKBSCHHJJJJTTTTTGGGGJJJJOOOOOJHHSSBKKK...",
    "....KKBBSCHHHTTTTTTTTTJJJJJJJOOOHHHSSBBKK....",
    "....KKKBBSSCHHHTTTTTJJJJJJJJJJHHHSSSBBKKK....",
    ".....KKKBBBSCHHHHHHJJJJJJJHHHHHHSSBBBKKK.....",
    "......KKKKBBBSSCHHHHHHHHHHHHHSSSBBBKKKK......",
    ".......KKKKBBBBSSSSHHHHHHHSSSSBBBBKKKK.......",
    ".........KKKKBBBBBSSSSSSSSSBBBBBKKKK.........",
    "..........KKKKKBBBBBBBBBBBBBBBKKKKK..........",
    "............KKKKKKKBBBBBBBKKKKKKK............",
    "..............KKKKKKKKKKKKKKKKK..............",
    "..................KKKKKKKKK.................."
  ] };

  const stick = { x: 16, y: -1, rows: [
    ".................................KKKKK.",
    "...............................KKIITTHK",
    ".............................KKIITTTTHK",
    "...........................KKIITTTTTTHK",
    ".........KKKK............KKIITTTTTTHHHK",
    ".....KKKKGGHHK.........KKIITTTTTTHHHKK.",
    "....KGGHHGGHHK......KKKIITTTTTTHHHKK...",
    ".KKKKGGHHGGGHHK...KKIIITTTTTTHHHKK.....",
    "KGGHHGGGHHGGHHK.KKIITTTTTTTHHHKK.......",
    "KGGHHTGGHHGGGHHKIITTTTTTTHHHKK.........",
    "KGGGHHGGGHHGGHHITTTTTTHHHHKK...........",
    "KTGGHHTGGHHGGGHHTTTTHHHKKK.............",
    "KTGGGHHGGGHHGGHHTTHHHKK................",
    "KHTYYHHTGGHHGGGHHHHKK..................",
    ".KHYYOOOOOGHHGGHHKK....................",
    "..KYYOOOOOOOHGGHHK.....................",
    ".KOOOOOOOOOOOKHHHK.....................",
    "..KOOOOOOOOOHKKKK......................",
    "...KKOOOOOKKK..........................",
    ".....KHHHK.............................",
    "......KKK.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    paint(jar);
    const lift = Math.round(8 * Math.sin(t * Math.PI / 48) ** 2);
    const x = Math.round(lift * 0.5);
    const start = 15 - lift;
    const thread = t < 24 ? 20 : Math.max(start, 20 - (t - 24) * 2);
    for (let y = start; y <= thread; y++) {
      span(22 + x, y, 3, "J");
      dot(23 + x, y, "G");
    }
    if (t >= 24 && t <= 30) {
      const y = 10 + Math.round((t - 24) ** 2 / 4);
      disk(27, y, 2, "O");
      disk(27, y, 1, "G");
    }
    if (t >= 30 && t <= 36) span(21, 20, 11, "Y");
    paint(stick, x, -lift);
    return canvas;
  };
})();
return honey_16bit;
},
function(){
const waterwheel_16bit = (() => {
  // 水車小屋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    n: "#bcf4ff"
  };

  const mill = { x: 3, y: -1, rows: [
    "........................KKKKKKKKK.....................",
    ".......................KKKKKKKKKKK....................",
    ".....................KKKKNNNNNNVKKK...................",
    "....................KKKKNNUUUNNNVKKK..................",
    "...................KKKNUUUUUNNNNNVKKK.................",
    ".................KKKKNUUUUUNNNNUUNVKKK................",
    "................KKKKNLLUUUNNNNNUUUNVKKK...............",
    "...............KKKNNLLLUUNNNVNNNUUUNVKKK..............",
    ".............KKKKNULLLUUNNNVVVNNNUUUNVKKK.............",
    "............KKKKNULLLUUNNNVVTVVNNNUUUNVKKK............",
    "...........KKKNNULLLUUNNVVVTTTVVVNNUUUNVKKK...........",
    ".........KKKKNNLLLLUUNNVVVTTTTTVVVNNUUUNVKKK..........",
    "........KKKKNNLLLLUUNNVVVTTTTTTTVVVNNUUUNVKKK.........",
    ".......KKKNNNLLLUUUNNVVKHJJJJJJJHVVVNNUUUNVKKK........",
    "......KKKNNNLLLUUUNNVVKHYYYHHYYYYHVVVNNUUUNVKKK.......",
    ".....KKKNNNLLLUUNNNVVKKHGGGHHGGGJHTVVVVNUUUNVKKK......",
    ".....KKNNULLLUUNNVVVKKTHGGGHHGGGJHTTVVVVNUUUNVKKK.....",
    "....KKKNUULLUUNNVVVKKTTHHHHHHHHHHHTTKVVVVNUUUNVKKK....",
    "...KKKNUUUUUUNNVVVKKTTTHGGGHHGGGJHTTTKVVVVNUUUNVKKK...",
    "..KKKNUUUUUUNNVVVHHTTTTHJGGHHGGJJHTTTTHVVVVNUUUNVKKK..",
    "..KKNUUUUUNNNVVVHHTTTTTHHJJHHJJJHHTTTTTHVVVVVUUNNVKKK.",
    ".KKKNNNUUNNVVVVJJJTTTTTTHHHHHHHHHTTTTTTTJVVVVVNNNNVKKK",
    "KKKNNNNNNNVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVVVVNNNVKK",
    "KKVVVVNNNVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjVVVVVVVVVKK",
    "KKVVVVVVVVVjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHVVVVVVVKKK",
    "KKKVVVVVVVJOOOOOOOOOOOOOOOHHHOOOOOOOOOOOOOHHHJVVVVVKK.",
    ".KKVVVVHHJJOOOOOOOOOOOOOOOHHHOOOOOOOOOOOOOHHHJHHVVKKK.",
    ".KKKKKKHHJJOOOOOOOOOOOOOOOHHHOOHHHHHHHHHHHHHHJHHKKKK..",
    "..KKKKKHHJJOOOOOOOOOOOOOOOHHHOOHHHHHHHHHHHHHHJHHKKK...",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJYJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJYYYHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJYJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHJJOOOOOOOOOOOOOOOHHHOOHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHTTJHJJJJHHHHJHHKK....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const wheel = { x: -1, y: 19, rows: [
    "..............KKKK...............",
    ".............KjjjjK..............",
    ".............KjTTTjK.............",
    "...........KKKHHHHHKKK...........",
    ".....KKKKKKHHHTTTTTHHHKKKKK......",
    "....KjjjjHHTTTTTTTTTTTHHjjjK.....",
    "....KjTTHTTTTTHHHHHTTTTTHTTjK....",
    "....KjTHTTTHHHjOOjKHHHTTTHTjK....",
    "....KjHTTTHHKKjOOjKKjHHTTTHjK....",
    "....KHTTTHOjjKjOOjKjjOOHTTTHK....",
    "....KHTTHOOOjjjOOjjjOOOjHTTHK....",
    "...KHTTHHjOOOjjOOjjOOOjjHHTTHK...",
    "...KHTTHKjjOOOjOjjOOOjjKKHTTHK...",
    ".KKKHTTHKKjjOOjjjOOOjjKKKHTTHKK..",
    "KjjHTTHjjjjjjOjjOOOjjjjjjjHTTHjK.",
    "KjTHTTHOOOOOjjjOOOjjOOOOOOHTTHTjK",
    "KjTHTTHOOOOOOjjOOjjjOOOOOOHTTHTjK",
    "KjjHTTHjjjjjjjjjjjOjjjjjjjHTTHjjK",
    ".KjHTTHKKKjjOOOjjjOOjjKKKKHTTHjK.",
    "..KKHTTHKjjOOOjjOjOOOjjKKHTTHKK..",
    "...KHTTHjjOOOjjOOjjOOOjjKHTTHK...",
    "...KHTTHHOOOjjjOOjjjOOOjHHTTHK...",
    "....KHTTHOOjjKjOOjKjjOOOHTTHK....",
    "....KHTTTHjjKKjOOjKKjjOHTTTHK....",
    "....KjHTTTHHKKjOOjKKKHHTTTHjK....",
    "....KjTHTTTHHHjOOjKHHHTTTHTjK....",
    "....KjjjHTTTTTHHHHHTTTTTHjjjK....",
    ".....KjjjHHTTTTTTTTTTTHHjjjK.....",
    "......KKKKKHHHTTTTTHHHKKKKK......",
    "...........KKKHHHHHKKK...........",
    ".............KjjjjjK.............",
    "..............KjjjK..............",
    "...............KKK..............."
  ] };

  const hub = { x: 10, y: 30, rows: [
    "....HHH....",
    ".OOOOOOOH..",
    ".OIIIIIOHH.",
    "OOIIADIOOH.",
    "OOIAAADOOHK",
    "OOODADDDOHK",
    "KOOODDDOHHK",
    ".OOOODOOHK.",
    ".KKKHHHKKK.",
    "..KKKKKKK..",
    "....KKK...."
  ] };

  const drop = { x: -1, y: -1, rows: [
    ".n.",
    "dnd",
    ".d."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 64;
    paint(mill);
    tilt(wheel, 15, 35, t * Math.PI / 32);
    paint(hub);
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 2) % 8;
      const x = 14 - k - i * 2;
      const y = 49 - Math.round((8 - k) * k * (i % 2 + 1) / 5);
      paint(drop, x, y);
    }
    return canvas;
  };
})();
return waterwheel_16bit;
},
function(){
const snowflake_16bit = (() => {
  // 六花の結晶　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const crystal = { x: -24, y: -27, rows: [
    "......................KKKKK......................",
    ".....................KaacaaK.....................",
    ".....................KacdcaK.....................",
    ".....................KcdddcK.....................",
    ".....................KacdcaK.....................",
    "................KKKKKKacccaKKKKKK................",
    "...............KaaaaaKacncaKaaaaaK...............",
    "...............KacccaaacncaaacccaK...............",
    "...............KacnccaacncaaccncaK...............",
    ".........KKKKK.KaccnccacncaccnccaK.KKKKK.........",
    "........KaaaaaKKaaccncccncccnccaaKKaaaaaK........",
    "........KacccaK.KaaccnccnccnccaaK.KacccaK........",
    ".KKKKK..KacncaaK.KaaccncncnccaaK..KacncaK..KKKKK.",
    "KaacaaKKKacnccaK..KaaccnnnccaaK..KaacncaKKKaacaaK",
    "KacdcaaaKaccncaK.KaaaaccnccaaaaK.KaccncaKaaacdcaK",
    "KcdddccaaaacncaKKKacccacncacccaKKKacnccaaaccdddcK",
    "KacdcncccaacncaaaaacncccncccncaaaaacncaacccncdcaK",
    "KaacccnnccccncccccaccnccnccnccacccacnccccnncccaaK",
    ".KaaacccnncccnccncaaccncncnccaacncccnccnncccaaaK.",
    "..KKaaacccnccnccncccccnnnnncccccnccnccncccaaaKK..",
    "...KKaaaaccnnncccnccnnccnccnnccncccnnnccaaaaKK...",
    "..KaaaccccnncnnccnnnccccdccccnnnccnncnnccccaaaK..",
    "..KacccnnncccccnnnnccaddWddaccnnnncccccnnncccaK..",
    "..KacnnccccaacccnnncddWWWnnddcnnncccaaccccnncaK..",
    "..KaccccaaacccnnncddWWWWWnnnnddcnnncccaaaccccaK..",
    "..KaaaaaaKacnnccncdWWWWWWnnnncdcnccnncaKaaaaaaK..",
    "...KKKKKKKacccccncdnWWWWWnncccdcncccccaKKKKKKK...",
    ".........KaaaaacncdnnnWWWcccccdcncaaaaaK.........",
    "...KKKKKKKacccccncdnnnnnccccccdcncccccaKKKKKKK...",
    "..KaaaaaaKacnnccncdnnnndccccccdcncnnncaKaaaaaaK..",
    "..KaccccaaacccnnncddddddcccccddnnnccccaaaccccaK..",
    "..KacnncccaaacccnnndddddcccdddnnnccaacccccnncaK..",
    "..KacccnnccccccnncncadddcdddccnnnnccccnnnncccaK..",
    "..KaaacccnnncnnccnncccadddcccncnccnnnncccccaaaK..",
    "...KKaaacccnnncccncnncccnccnnccncccnnnccaaaaKK...",
    "..KKaaacccnccnccnccccnnnnnncccccnccnccncccaaaKK..",
    ".KaaacccnncccnccncaaccnnncnccaacncccnccnncccaaaK.",
    "KaacccnnccccncccccaccnccnccnccacccacnccccnncccaaK",
    "KacdcncccaacncaaaaacncccncccncaaaaacncaacccncdcaK",
    "KcdddccaaaacncaKKKacccacncacccaKKKacnccaaaccdddcK",
    "KacdcaaaKaccncaK.KaaaaccnccaaaaK.KaccncaKaaacdcaK",
    "KaacaaKKKacnccaK..KaaccnnnccaaK..KaacncaKKKaacaaK",
    ".KKKKK..KacncaaK.KaaccncncnccaaK..KacncaK..KKKKK.",
    "........KacccaK.KaaccnccnccnccaaK.KacccaK........",
    "........KaaaaaKKaaccncccncccnccaaKKaaaaaK........",
    ".........KKKKK.KaccnccacncaccnccaK.KKKKK.........",
    "...............KacnccaacncaaccncaK...............",
    "...............KacccaaacncaaacccaK...............",
    "...............KaaaaaKacncaKaaaaaK...............",
    "................KKKKKKacccaKKKKKK................",
    ".....................KacdcaK.....................",
    ".....................KcdddcK.....................",
    ".....................KacdcaK.....................",
    ".....................KaacaaK.....................",
    "......................KKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const frost = Math.min(28, Math.max(0, t - 3));
    crystal.rows.forEach((row, j) => {
      const y = crystal.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = crystal.x + i;
        const r = Math.round(Math.hypot(x, y));
        let color = row[i];
        if (r <= frost && t < 37 && color !== "." && color !== "K") {
          if (color === "a") color = "b";
          else if (r > frost - 3 || color === "n") color = "W";
          else color = "n";
        }
        dot(x, y, color);
      }
    });
    if (t >= 26 && t < 35) {
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        shine(Math.round(24 * Math.sin(angle)), -Math.round(24 * Math.cos(angle)), 4 - Math.abs(t - 30));
      }
    }
    return canvas;
  };
})();
return snowflake_16bit;
},
function(){
const weathervane_16bit = (() => {
  // 風見鶏　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a"
  };

  const vane = { x: -1, y: 3, rows: [
    "......KKKKKKKKK.........................................",
    ".....KBBBBBBBBBKK.......................................",
    "....KBBBBBBDDBBBBKK.....................................",
    "...KBBBBBDDDDDDBBBBK....................................",
    "...KBBBBDDDDDDDDDBBBK...................................",
    "..KBBBDDDKKDDDDDDDDBBK..................................",
    ".KBBKDDKKKKKDDDDDDDDBK..................................",
    "..KK.KKKKDDDDDDDDDDDBBK.................................",
    "......KKDDDDDDDDDDDDDBKKKKKKK...........................",
    "....KKKKDDDDDDDDDDDDDBBBBBBDDKKK........................",
    "...KKKKDDDDDDDDDDDDBBBBBBBBBBBDDKK......................",
    "..KKKKDDDDDDDDDDDBBBBBBBBBBBBBBBDDK.....................",
    "..KKKDDDKKKKKKKDBBBBBBBBBBBBBBBBBDDK....................",
    "..KKKDDKKKKKKKKBBBBBBBBDDDDBBBBBBBDDK...................",
    ".KKKDKKKKKKKKKBBBDDDDDDDDDDDBBBBBBBDKK..................",
    ".KKDKKKKKK..KDDDDBBBSSSSDDDDDDBBBBBDDK..................",
    ".KKKKKK......KDDDBBBBBBBBBBBBDDBBBBDDK..................",
    ".KKKKK......KKBDDDDDDDBBBBBBBDDDBBBDDKK.................",
    ".KKKKK......KKBBBDDDDDDDDDDDDDDBBBBDDKK.................",
    "KKKKK.......KKDBBBDDDDDDDDDDDDDBBBDDDKK.................",
    "KKKK.........KKDBBBDDDDDDDDDDDBBBDDDKK..................",
    "KKK..........KKDDBBBBDDDDDDDDDBBDDDDKK..................",
    ".K...........KKKDDDBBBDDDDDDDBDDDDDKKK..................",
    "..............KKKDDDDDBBBBBDDDDDDDKKK...................",
    ".KKKK..........KKKKDDDDDDDDDDDDDKKKK.....K..............",
    "KHHHHKKKK.......KKKKKKDDDDDDDKKKKKK.....KHKK............",
    ".KOOOHHHHK........KKKKKKKKKKKKKKK.......KHHHKK..........",
    ".KHOGGOOHHK........KKOOKKKKKHGGK........KHHHHHK.........",
    "..KOGGGOOHHK.........KOOHGGHGGGK........KHHOHHHKK.......",
    "...KOGGGGOHHK........KOOOGGHGGK.........KHHHOOHHHK......",
    "...KHOGGGGOHHKKKKKKKKKKOOGGHGGKKKKKKKKKKKHHHGGOOHHKK....",
    "....KHOOGGGOHHHHHHHHHHHOOHHHGGHHHHHHHHHHHHHHGGGGOOHHKK..",
    "....KHOOYGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOOHHK.",
    ".....KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGGOOOHK",
    "....KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGOOHK.",
    "....KHOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOOOOHKK..",
    "...KHOOOOOHHHKKKKKKKKKKKHOOOHKKKKKKKKKKKKHHHOOOOOHKK....",
    "...KOOOOOOHHK........KGGGGGGGOK.........KHHOOOOOHK......",
    "..KOOOOOOHHK.........KGYYYYYGOOK........KHHOOOHKK.......",
    ".KHOOOOOHHK.........KGGYYYYYGGOK........KHHOHHK.........",
    ".KOOOHHHHK..........KGGYYYYYGGOHK.......KHHHKK..........",
    "KHHHHKKKK...........KGGGGGGGGGOHK.......KHKK............",
    ".KKKK...............KHGGGGGGGOOHK........K..............",
    ".....................KGGGGGGGOHK........................",
    ".....................KHHHOOOHHHK........................",
    "......................KHHHHHHHK.........................",
    ".......................KHHHHHK..........................",
    ".......................KHGGHHK..........................",
    ".......................KHGGHHK..........................",
    "........................KKKKK..........................."
  ] };

  const cock = { x: 23, y: -3, rows: [
    "..........KKK............",
    ".........KRRRK...........",
    ".....KKKKPPPRRKKKK.......",
    "....KRRRPPPPPRRRRRK......",
    "...KRRRRRPPPRRRRRRRK.....",
    "..KRRRRRRRRRRRRRRRRRK....",
    "..KRRRRRRRRRRRRRRRRRK....",
    "..KRRRRRRRRRRRRRRRRRK....",
    "...KRRRRRDDDDDRRRRRK.....",
    "....KRRRDDDDDDDRRRK......",
    "....KDDDDDDDDYDDDDK......",
    "....KDDDDDDDYYKDDDK......",
    "...KDDDDDDDYYKKKOODK.....",
    "...KDDDDDDDDYYKDOYYOKK...",
    "...KDDDDDDDDDYDDOOOYYYKK.",
    "....KDDDDDDDDDDEEEOOOOOOK",
    "....KDDDDDDDDDEEEEEOOOKK.",
    "....KDDDDDDDDDEEEEEKKK...",
    "...KKKDDDDDDDEEEEEEEK....",
    "...KKBBDDDDDDEEEEEEEK....",
    "..KKKBBBBBDDDEEEEEEEK....",
    "..KKBBBBBBBBBKEEEEEK.....",
    ".KKKBBBBBBBBKKEEEEEK.....",
    ".KKBBBBBBBBBKKKEEEK......",
    "KKKKBBBBBBBKKKKKKK.......",
    ".KKKKKBBBBBKKKKK.........",
    "..KKKKKKBBKKKKK..........",
    "....KKKKKKKKKK...........",
    ".....KKKKKKKK............",
    ".......KKKK..............",
    ".........K..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const t = frame % 48;
    paint(vane);
    const wind = Math.sin(t * Math.PI / 12) * (0.6 + 0.4 * Math.sin(t * Math.PI / 24));
    tilt(cock, 31, 20, 0.18 * wind, Math.round(wind), 0);
    return canvas;
  };
})();
return weathervane_16bit;
},
function(){
const puzzle_16bit = (() => {
  // 最後のピース　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    o: "#ff6b22"
  };

  const board = { x: -1, y: 0, rows: [
    "....KKKKKKKKKKKKKKKK.......................",
    "...KnnnnnnnnnnnnnnnaK......................",
    "..KnddWWWWWWWWdddbbaK......................",
    ".KnddddddddddddddbbaK......................",
    "KndWWddddddddddddbbaK......................",
    "KndWWddddddddddddbbaKKK....................",
    "KndWWdddddddddddddddnnaK...................",
    "KndWWddddddddddddddddbbaK..................",
    "KndWWdddddddddddddddddbbaK.................",
    "KndWWddddddddddddddddddbbaK................",
    "KndddddddddddddddddddddbbaK................",
    "KnddddddddddddddddcccccbbaK................",
    "KndddddddddddddddccccccbbaK................",
    "KnddddddddddddddcccccccbbaK................",
    "KndddddddddddddcccccbbbbaK.................",
    "KnddddnnddddddccccccbbbaK..................",
    "KnddddnndddddcccccccaaaK...................",
    "KnddddddddddcccccbbaKKK....................",
    "KndddddddddccccccbbaK......................",
    "KnddddddddcccccccbbaK......................",
    "KndddddddccccccccbbaK......................",
    "KnddddddcccccccccbbaKKKKK...........KKKKKK.",
    "KndddddcccccccccccccnnnnaK.........KnnnnnaK",
    "KnddddccccccccccccccddbbaK.........KnddbbaK",
    "KndddcccccccccccccccdddbbaK.......KndddbbaK",
    "KnddccccccccccccccccccccbbaK.....KnddccbbaK",
    "KnddcccccccccccccccccccccbbaKKKKKnddcccbbaK",
    "KnddccccccccccccccccccccccddnnnnnddccccbbaK",
    "KnddcccccccccccccccccccccccdddddddcccccbbaK",
    "KnddccccccccccccccccccccccccdddddccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnddcccccccccccccccccccccccccccccccccccbbaK",
    "KnbdcccccccccccccccccccccccccccccccccccbbaK",
    "KabbcccccccccccccccccccccccccccccccccccbbaK",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK.",
    "..KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK..",
    "...KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tab = { x: 18, y: 0, rows: [
    ".KKKKKKKKKKKKKKKKKKK....",
    "KYYYYYYYYYYYYYYYYYYHK...",
    "KYGGGFFFFFFFFFGGGGJJHK..",
    "KYJJGGGGGGGGGGGGGGGJJHK.",
    "KYJJJGGGGGGGGGGGGGGGJJHK",
    "KHHHJJGGGGGGGGGGGGGGJJHK",
    ".KKKHJJGGGGGGGGGGGGGJJHK",
    "....KHJGGGGGGGGGGGGGJJHK",
    ".....KHGGGGGGGGGGGGGJJHK",
    "......KYGGGGGGGGGGGGJJHK",
    "......KYGGGGGGGGGGGGJJHK",
    "......KYGGooooooooooJJHK",
    "......KYGGooooooooooJJHK",
    "......KYGGooooooooooJJHK",
    ".....KYGGoooooooooooJJHK",
    "....KYGGooooooooooooJJHK",
    ".KKKYGGoYYYoooooooooJJHK",
    "KYYYGGooYYYoooooooooJJHK",
    "KYGGGoooooooooooooooJJHK",
    "KYJJJJoooooooooooJJJJJHK",
    "KYJJJJoooooooooooJJJJJHK",
    "KHHHHHJoooooooooJHHHHHHK",
    ".KKKKKYJGoooooJJHKKKKKK.",
    ".....KHJJoooooJJHK......",
    "......KHJJJJJJJHK.......",
    ".......KHJJJJJHK........",
    "........KHHHHHK.........",
    ".........KKKKK.........."
  ] };

  const seam = { x: 19, y: 2, rows: [
    "W....................",
    "W....................",
    "W....................",
    "WWW..................",
    "...W.................",
    "....W................",
    ".....W...............",
    "......W..............",
    "......W..............",
    "......W..............",
    "......W..............",
    "......W..............",
    ".....W...............",
    "....W................",
    "...W.................",
    "WWW..................",
    "W....................",
    "W....................",
    "W....................",
    "WWWWW...........WWWWW",
    ".....W.........W.....",
    ".....W.........W.....",
    "......W.......W......",
    ".......W.....W.......",
    "........WWWWW........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 18, 1, 1);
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
    const t = frame % 48;
    paint(board);
    const separation = Math.min(1, Math.max(0, Math.max(17 - t, t - 37) / 10));
    const gap = Math.round(11 * separation);
    paint(tab, gap, -gap);
    if (t >= 17 && t <= 22) paint(seam);
    if (t >= 19 && t < 26) shine(23, 15, 4 - Math.abs(t - 22));
    return canvas;
  };
})();
return puzzle_16bit;
},
function(){
const phone_16bit = (() => {
  // 着信の受話器　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    X: "#3bd7bf", z: "#9cffe7"
  };

  const phone = { x: -1, y: 0, rows: [
    "..........KKKKKK.....................................",
    ".....KKKKKKKKKKKK....................................",
    "....KKKKKKKVVVVKKK...................................",
    "...KKKVVVVVVVVVVKK...................................",
    "...KKVVNNUUUUUUVKKK..................................",
    "..KKKVNNULLLLLUUVKK..................................",
    ".KKKVNNULLLLLUUUVKKK.................................",
    ".KKVNNULLWWLUUUUUVKKK................................",
    "KKKNNULLWWWUUUUUUVVKK................................",
    "KKNNULLWWWLUUUUUUUVKKK...............................",
    "KKNULLWWWLUUUUUUUUVVKK...............................",
    "KKVULLWWLUUUUUUUUUUVKKK..............................",
    "KKVNULLLUUUUUUUUUUUVVKK..............................",
    "KKVNULLLUUUUUUUUUUUUVKKK.............................",
    "KKVNULLLUUUUUUUUUUVVVVKK.............................",
    "KKVVULLLLUUUUUUUVVVVVVKK.............................",
    "KKVVNULLLUUUUUUVVVVNVVKK.............................",
    "KKVVNULLLUUUUVVVVNNVVVKK.............................",
    "KKKVNULLLUUVVVVVNNNVVVKK.............................",
    ".KKVVNLLLUVVVVUNNNVVVVKK.............................",
    ".KKVVNULVVVVUUNNNVVVVKKK.............................",
    ".KKKVVUVVVVUNNNNVVVVKKK..............................",
    "..KKVVUVVLLUUNNVVVKKKK...............................",
    "..KKVVVULLLUUNNNVKKKK................................",
    "..KKKVVUULLLUNNNVVKK.................................",
    "...KKVVVUULLUUNNNVKKK................................",
    "...KKKVVNULLLUNNNVVKK................................",
    "....KKVVVNULLUUNNNVKKK.........KKKKK.................",
    "....KKKVVNNULLUUNNVVKK........KKKKKKKKKK.............",
    ".....KKKVVNNULUUNNNVKKKK.....KKKVVVKKKKKKK...........",
    "......KKVVNNUUUUUNNVVKKKK...KKKVVVVVVVVKKKKK.........",
    "......KKKVVNNUUUUUNNVVVKKK..KKVVVVNNVVVVVKKKK........",
    ".......KKKVVNNUUUUUNNVVVKKKKKKVVVNNVVVVVVVVKKKK......",
    "........KKVVVNNUUUUNNNNVVKKKKVVVNNVVVUUUVVVVKKKKK....",
    "........KKKVVVNNUUUUNNNNVVVKVVVNNUVVULLUUUVVVVKKKKK..",
    ".........KKKVVVNNUUUUNNNNVVVVVVNNVVVLLLUUUUNVVVVKKKK.",
    "..........KKVVVVNNUUUUNNNNNVVVNNVVVLYYYYUUUUUNVVVVKKK",
    "..........KKKVVVVVNNUUUUNNNNVNNVVVULYYYYUUUUUUUNVVVKK",
    "...........KKKVVVVVNNNUUUNNNNNUVVULLLUUUUUUUUUUUNNVKK",
    "............KKKVVVVVNNNUUUNNNNVVVLLLUUUUUUUUUUUUNNVKK",
    ".............KKKKVVVVNNNNUUUNVVVLLLUUUUUUUUUUUUNNVVKK",
    "..............KKKKVVVVNNNNUUUVVULLUUUUUUUUUUUUUNNVVKK",
    "................KKKVVVVVNNNNUUUUUUUUUUUUUUUUUUNNVVKKK",
    ".................KKKVVVVVVNNNNUUUUUUUUUUUUUUNNNNVVKK.",
    "..................KKKKVVVVVNNNNNUUUUUUUUUUNNNNNVVVKK.",
    "...................KKKKVVVVVVNNNNNNNUUUUNNNNNVVVVVKK.",
    ".....................KKKKVVVVVVNNNNNNNNNNNNNVVVVVKKK.",
    "......................KKKKKVVVVVVNNNNNNNNNVVVVVKKKK..",
    "........................KKKKKVVVVVVVVVVVVVVVVVKKKK...",
    "..........................KKKKKVVVVVVVVVVVVVVKKK.....",
    "............................KKKKKVVVVVVVVVVKKKK......",
    "..............................KKKKKKKKKKKKKKKK.......",
    "................................KKKKKKKKKKKK........."
  ] };

  const first = { x: 25, y: 11, rows: [
    ".KKKKK............",
    "KXXXQQKKK.........",
    "KXXXXXXQQKK.......",
    "KQQXXXXXXQQK......",
    "KQQQQQXXXXQQK.....",
    ".KKQQQQQXXXQQK....",
    "...KKKQQQXXXQQK...",
    "......KKQQXXQQK...",
    "........KQXXXQQK..",
    ".........KQXXXQQK.",
    ".........KQQXXQQK.",
    "..........KQXXQQK.",
    "...........KXXXQQK",
    "...........KQXXQQK",
    "...........KQXXQQK",
    "............KXXQQK",
    "............KQQQQK",
    "............KQQQQK",
    ".............KKKK."
  ] };

  const second = { x: 26, y: 1, rows: [
    ".KKKKK.....................",
    "KzzzQQKKK..................",
    "KzzzzzzQQKKK...............",
    "KQQzzzzzzzQQKK.............",
    "KQQQQQzzzzXXQQK............",
    ".KKQQQQQQzXXXQQK...........",
    "...KKKQQQQQXXXQQK..........",
    "......KKKQQQXXXQQK.........",
    ".........KKQQXXXQQK........",
    "...........KQQXXXQQK.......",
    "............KQQXXXQQK......",
    ".............KQQXXXQQK.....",
    "..............KQQXXXQQK....",
    "...............KQQXXXQQK...",
    "................KQQXXQQK...",
    ".................KQXXXQQK..",
    "..................KQXXQQK..",
    "..................KQXXQQK..",
    "...................KXXXQQK.",
    "...................KQXXQQK.",
    "...................KQXXQQK.",
    "....................KXXQQK.",
    "....................KXXXQQK",
    "....................KQXXQQK",
    "....................KQXXQQK",
    ".....................KQQQQK",
    ".....................KQQQQK",
    "......................KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 36;
    const ring = t % 12;
    const active = t < 24;
    const jitter = active ? [0, 1, 0, -1][t % 4] : 0;
    tilt(phone, 22, 28, 0.075 * jitter, jitter, 0);
    if (active && ring < 9) paint(first);
    if (active && ring > 2 && ring < 11) paint(second);
    return canvas;
  };
})();
return phone_16bit;
}
]);
