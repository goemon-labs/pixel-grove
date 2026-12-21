window.pixelBatch("121-16bit",[
function(){
const gardener_16bit = (() => {
  // 花屋の庭師　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", L: "#adec55", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", s: "#f39964",
    t: "#ffdab3"
  };

  const florist = { x: -3, y: -2, rows: [
    "....................KKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKOOOOOOOKKKKKKK..............",
    "............KKKKKGGGGGGGGGGGOOOOKKKK.............",
    "...........KKKKGGYYYYYYYGGGGGGOOOOKKK............",
    "..........KKKGGYYYYYYYYYYYGGGGGGOOOKKK...........",
    ".........KKKGGYYYYYTTYYYYYYGGGGGGOOOKKK..........",
    "........KKKGGYYYYTTYYYYYYYYYGGGGGGOOOKKK.........",
    "........KKGRRRYTTYYYYYYYYYYYGGGGGGGOOOKKK........",
    ".......KKKPPPRRYYYYYYYYYYYYYGGGGGGGOOOOKKK.......",
    "......KKKPPPYPRRPPPPPPPRRRRRRRRRRRRRRRRRKK.......",
    "....KKKKMRPYYYRRMGGGGGGGGGGGGGGGRRRRRRRRKKKKK....",
    "..KKKKKKMRYYYYYRMYYYYYYYYYYYGGGGGGGGGGGGKKKKKKK..",
    ".KKKKYYYMMRYYYRMMYYYYYYYYYYYYYYYYYYYGGGGGGGGKKKK.",
    "KKKYYYYYYMMRYRMMYYYYYYYYYYYYOOYYYYYYYYGGGGGGGGKKK",
    "KKGGGYYYYYMMMMMYYYYYYYYYYYYYYYOOYYYYGGGGGGGGGGGKK",
    "KKJGGGGGGGGMMMYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGJKK",
    "KKKJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJJKKK",
    ".KKKKJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJJJJKKKK.",
    "..KKKKKKKJJJJJJJJGGGGGGGGGGGGGGGJJJJJJJJJKKKKKK..",
    "....KKKKOOJJJJJOOJJJJJJJJJJJJJJJOOJJHHHHJKKKK....",
    "......KKOJJJJHJJJOOOOOOOOOOOOOOOJJJKKttHHJKK.....",
    ".....KKKOJJJHHHJJJJJJOOOOOOOJJJJJJKWWKttJJKK.....",
    ".....KKOOJJJHHHHHHJJJJJJJJJJJJJtttKWWKttJJKK.....",
    ".....KKOOOJJHHHHHHtttJJJJJJJttttttKKKKttJKKK.....",
    ".....KKOOOJJHHHHHHttttKKKKKtttttttKQQKtsJKK......",
    ".....KKHOOJJHHHHHHttttKQQQKttttttttKKttJJKK......",
    ".....KKHOOOJJHHHHstttttKKKtttttttttPPPPJHKK......",
    ".....KKHOOOOJJJHHsstPPPPPttttttttttPPPPJHKK......",
    ".....KKKJOOOOJJJJJssPPPPPttttHHHHttttJJHKKK......",
    "......KKHOOOOOJJJJJsstttttttttttttttJJJHKK.......",
    "......KKHJOOOOOOJJJJssstttttttttttsJJJHHKK.......",
    "......KKKHJJJJJJJJJJJJsssstttttssJJJHHHKKK.......",
    ".......KKHHJJJJJJJHHbWJJJsssssHHHHHHHHKKK........",
    ".......KKKHHHJJJHHHbbbbbbbbbbbbbHHHWWWKK.........",
    "........KKKHHHHHHHbbbccccccccbbbbWWWWWKK.........",
    ".........KKKWHHHWbGGGccccccccbGGGaWWWWKK.........",
    "..........KKWWWWWbGGGccccccccbGGGaWWWWKK.........",
    "..........KKWWWWWbGGGccccccccbGGGaWWWWKK.........",
    "..........KKKWWWWbbbbcccccccccccbaWWWaKK.........",
    "...........KKaWWWWacccccccccccccbaWWbaKK.........",
    "...........KKaccccacccccccccccccbaccbaKK.........",
    "...........KKaccccacccccccccccccbaccbaKK.........",
    "...........KKaccccacccccccccccccbaccbaKK.........",
    "...........KKaccccabcccccccccccbbaccbaKK.........",
    "...........KKacccccabbbbbbbbbbbbacccbaKK.........",
    "...........KKabcccccaaaaBBBBaaaacccbbaKK.........",
    "...........KKKabccccccccBBBBccccccbbaKKK.........",
    "..........KKKJOabcccccccBBBBcccccbbaJJKKK........",
    "..........KKHOOOabbbbbbbBBBBbbbbbbaOOJHKK........",
    "..........KKHOOOOaaaaaaaBBBBaaaaaaOOOJHKK........",
    "..........KKHOOOOOOOOOJHBBBBHOOOOOOOOJHKK........",
    "..........KKHOOOOOOOOOJHKKKKHOOOOOOOOJHKK........",
    "..........KKHJOOOOOOOJJHKKKKHJOOOOOOJJHKK........",
    "..........KKKHJJJJJJJJHKKKKKKHJJJJJJJHKKK........",
    "...........KKKHHHHHHHHKKK..KKKHHHHHHHKKK.........",
    "............KKKKKKKKKKKK....KKKKKKKKKKK..........",
    ".............KKKKKKKKKK......KKKKKKKKK..........."
  ] };

  const bouquet = { x: 14, y: 19, rows: [
    ".....................................K..",
    "....................................KVK.",
    "........................KKKKK......KVVK.",
    "......................KKGGGGGK....KVVVK.",
    ".....................KYFFFYYYGK..KVVVVK.",
    "....................KYFFFFFYYYGKKVVVVK..",
    "....................KFFFFFFFYYGGVLLVVK..",
    "................KKKKYYFFFFOYYYYGLLLVVK..",
    "..............KKEEEEYYYFFOOOYYYGOLVVVK..",
    ".........K...KRPPPRRYYYYOOOOOYYGOVVVVK..",
    "........KVK.KRPPPPPROYYYYOOOYYGGOVVVVK..",
    "........KVVKKPPPPPPPRYYYYYOYYYEEEEEVVK..",
    "........KVVVRRPPPPYRROYYYYYYRPPPRRREK...",
    "........KVVVRRRPPYYYRROOGGGRPPPPPRRREK..",
    "........KVVTRRRRYYYYYRROOOOPPPPPPPRREEK.",
    "........KVTIMRRRRYYYRREEMORRPPPPYRRRREK.",
    "........KTIIIRRRRRYRRYYYVVRRRPPYYYRRREMK",
    ".......KTIIIIMRRRRRRYYYYYVRRRRYYYYYRREMK",
    "......KTIIIIIIMMEEEYYYYYYYMRRRRYYYRREEMK",
    "....KKTTRRIIIIIMMMOYYYYYYFFFRRRRYRRREMK.",
    "..KKFFFttRRIIIIIIMOYYYYYFFFFFRRRRRREMMK.",
    ".KFFFFFFFtRIIIIIIIOOYYYFFFFFFFEEEEEMMK..",
    "KFFFFFFFFFtRIIIIIIIOOYsFFFFFFFsMMMMMK...",
    "KFFFFFFFFFtsIIIIIIIIOOsFFFFFFFsMMMKK....",
    "KFFFFFFFFFtsRIIIIIIIIOssFFFFFssKKK......",
    "KsFFFFFFFtssRIIIIITTTTTssFFFssK.........",
    ".KssFFFttssRRRITTTTTTTKKsssssK..........",
    "..KsssssssIIRRTTTTTKKK..KsssK...........",
    "...KKsssTTTTTTTKKKK......KKK............",
    ".....KKKKKTTKKK.........................",
    "..........KK............................"
  ] };

  const sleeve = { x: 4, y: 31, rows: [
    ".....KKKKKK.....",
    "....KCCCCCCK....",
    "...KCWWWWWCCK...",
    "..KCWWWWWWWCCK..",
    ".KCWWWWWWWWWCCK.",
    "KAWWWWWWWWWWWCAK",
    "KAWWWWWWWWWWWCAK",
    "KAWWWWWWccccWCAK",
    "KACWWWWWccccCCAK",
    ".KACWWWWccccCAK.",
    "..KACWWWccccAK..",
    "...KACCCccccK...",
    "....KAAAccccK...",
    ".....KKKKKKK...."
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
    const hug = Math.max(0, Math.sin(t * Math.PI / 20));
    const y = -Math.round(3 * hug);
    paint(florist);
    tilt(bouquet, 24, 41, -0.085 * Math.sin(t * Math.PI / 10), -Math.round(hug), y);
    paint(sleeve, 0, y);
    return canvas;
  };
})();
return gardener_16bit;
},
function(){
const manta_16bit = (() => {
  // 空飛ぶエイ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const tail = { x: -1, y: 11, rows: [
    ".K.............................",
    "KaKK...........................",
    ".KaaK..........................",
    "..KaaKK........................",
    "...KaaaKKKK....................",
    "....KbbbaaaKKKKKKKK............",
    "....KbbbbbbbaaaaaaaKKKK........",
    ".....KabbbbbbbbbaaaaaaaK.......",
    "......KaaaabbbbbbbbbaaaaK......",
    ".......KaaaaaaabbbbbbbbaaK.....",
    "........KKaaaaaaaaabbbbaaaK....",
    "..........KKaaaaaaaaaaaaaaaK...",
    "............KKKaaaaaaaaaaaaaK..",
    "...............KKaaaaaaaaaaaaK.",
    ".................KKKKKKKaaaaaaK",
    "........................KKKKKK."
  ] };

  const wingBack = { x: 16, y: -2, rows: [
    "..............................KKKK.",
    "...........................KKKKKKKK",
    "........................KKKKKKKaaKK",
    ".....................KKKKKKKaaaaKKK",
    "..................KKKKKKKaaaabbaKK.",
    "................KKKKKKaaaaabbbaKKK.",
    "...............KKKKaaaaaabbbbbKKK..",
    "..............KKKaaaaabbbbccbaKK...",
    ".............KKKaaaabbbbccccbKKK...",
    ".............KKaaabbbbbccccbKKK....",
    "............KKKaabbbbccccbbbKK.....",
    "...........KKKaabbbcccccbbbKKK.....",
    "..........KKKaabbbccccbbbbbKK......",
    ".........KKKaabbccccbbbbbbaKK......",
    "........KKKaabbccccbbbbbbbaKK......",
    "........KKaabbbccbbbbbbbbaaKK......",
    ".......KKKabbbbbbbbbbbbbbaaKK......",
    "......KKKabbbbbbbbbbbbbbaaaKK......",
    ".....KKKabbbbbbbbbbbbbbbaaaKK......",
    "....KKKabbbbbbbbbbbbbbbaaaaKK......",
    "...KKKabbbbbbbbbbbbbaaaaaaaKK......",
    "...KKabbbbbbbbaaaaaaaaaaaaaKK......",
    "..KKKbbbaaaaaaaaaaaaaaaaaaaKK......",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaKK......",
    "KKKaaaaaaaaaaaaaaaaaaaaaaaaKK......",
    "KKaaaaaaaaaaaaaKKKKKKKKKKKKKK......",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".KKKKKKKKKKKKKKK..................."
  ] };

  const body = { x: 10, y: 5, rows: [
    ".............................KKK...............",
    "............................KKKKK..............",
    "...........................KKKdKKK.............",
    "...........................KKdWdKK........KKKK.",
    "..........................KKKWWdKKK....KKKKKKKK",
    ".........................KKKdWWddKKKKKKKKKKaaKK",
    "........................KKKdWWWddKKKKKKKaaaaaKK",
    ".................KKKKKKKKKdWWWddddKKaaaaabbaKKK",
    ".............KKKKKKKKKKKKKdWWWddddaaabbbbbbaKK.",
    "..........KKKKKKKKaaaaaaadWWWWdddddbbbbbbbaaKK.",
    ".......KKKKKKKaaaaabbbbbbbddWWdddddbbbbbbbaKKK.",
    "...KKKKKKKKaaaaabbbbbccccccdddddddbbbbbbbaaKK..",
    ".KKKKKKKaaaaabbbbbbcccccccccdddddbKKKbbbbaaKK..",
    "KKKKaaaaaabbbbbbYYYcccccccccdddddKWWdKbbaaKKK..",
    "KKaaaaabbbbbbbccYYYccccccccccdddKKWWdKKbaaKKK..",
    "KKKaabbbbbbbccccccccccccccccccdbKKdddKKbbaaKK..",
    ".KKKaaabbbbbbbbbbbbbWWbbbcccccbbKKKKKKKbbbbKKK.",
    "..KKKaaaaabbbbbbbbbbWWbbbbbbccbbbKKKKKbbbbbbKK.",
    "...KKKKaaCCCCCCCbbbbbbbbbbbbbbbbbbKKKbbbbbCCKKK",
    "....KKKKaaaCCCCCCCCCCCCCCbbbbbbbbbbbbbbCCCCaaKK",
    "......KKKaaaaCCCCCCCCCCCCCCCbbbbbbbbbCCCCCaaKKK",
    ".......KKKKaaaaaCCCCCCCCCCCCCCCbbbCCCCCCCaaKKK.",
    "........KKKKKKKaaaaCCCCCCCCCCCCCCCCCCCCCaaKKK..",
    "..........KKKKKKKKaaaCCCCCCCCCCCCCCCCCCaaKKK...",
    "..............KKKKKKKKaaCCCCCCCCaaaaaKKKKKK....",
    ".................KKKKKKKKKaaaaaKKKKKKKKKKK.....",
    ".....................KKKKKKKKKKKKKKKKK.........",
    ".........................KKKKKKK..............."
  ] };

  const fin = { x: 15, y: 19, rows: [
    "........KKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKK....",
    "KKKKKKKKKaaaaaaaaaKKKKKKKK.",
    "KKaaaaaaaaaaaaaaaaaaaaKKKKK",
    "KKaabbcccccccbbbbbbbbbaaaKK",
    "KKaaabbccccccccccccccbaaKKK",
    "KKaaabbcccccccccccccbaaaKK.",
    "KKaaaabbccWWWcccccbbbaaKKK.",
    "KKaaaabbbcWWWccccbbbaaaKK..",
    "KKaaaaabbcWWWccbbbbbaaKKK..",
    "KKaaaaabbbcccccbbbbaaaKK...",
    "KKaaaaaabbbcccccbbbaaKKK...",
    "KKaaaaaaddbbccccbbaaaKK....",
    "KKKaaaaaddbbccnnbbaaKKK....",
    ".KKKaaaaaabbbcnnbaaaKK.....",
    "..KKaaaaaabbbbcccaaaKK.....",
    "..KKKaaaaaabbbcccbaaKKK....",
    "...KKKaaaaabbbbccbaaaKK....",
    "....KKKaaaaabbbbcbaaaKK....",
    ".....KKaaaaabbbbccbaaKK....",
    ".....KKKaaaaabbbbcbaaKK....",
    "......KKKaaaaabbbbbaaKK....",
    ".......KKKaaaaaabbbaaKK....",
    "........KKKKaaaaabbbaKKK...",
    ".........KKKKKaaaaabaaKK...",
    "...........KKKKKaaaaaaKK...",
    ".............KKKKKaaaaKK...",
    "...............KKKKKaaKK...",
    ".................KKKKKKK...",
    "...................KKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const phase = t * Math.PI / 20;
    const y = Math.round(2 * Math.sin(phase));
    bend(tail, (_, row) => Math.sin(phase + row / 5) * 2, y);
    tilt(wingBack, 32, 20, 0.29 * Math.sin(phase), 0, y);
    paint(body, 0, y);
    fin.rows.forEach((row, j) => {
      const lift = Math.round(5 * Math.sin(phase - j / 14) * j / fin.rows.length);
      const prev = Math.round(5 * Math.sin(phase - (j - 1) / 14) * (j - 1) / fin.rows.length);
      for (let i = 0; i < row.length; i++) {
        for (let k = Math.min(lift, prev); k <= lift; k++) dot(fin.x + i, fin.y + j + y + k, row[i]);
      }
    });
    return canvas;
  };
})();
return manta_16bit;
},
function(){
const flamingo_16bit = (() => {
  // 片足のフラミンゴ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", I: "#ffdf9e",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const body = { x: -1, y: 14, rows: [
    "................KKKKKKKKK............",
    "............KKKKrrrrrrrrrKKK.........",
    "..KKKKKKKKKKpppppppprrppprrrKK.......",
    ".KrrpppppppppppppppppprpppprrrKK.....",
    "KKKrrppppuuuuuuuuuuuupppppppprrrK....",
    ".KKKKrrppuuuuuuuuuuuuppppppppprrrK...",
    ".KmKKKKrrpppppppppppppppppppppprrrK..",
    "..KKKKKKrrrppppppppppppppprpppprrrmK.",
    "...KKKKKKKrrrpppppppppppprrrppprrrrK.",
    "....KKKKKKKKrrrrrrppppprrrrrppprrrrK.",
    "....KmKKKKrrrrrrrrrrrrrrrrrpppprrrrmK",
    "....KmKKrrrrrrrrrrrrrrrrrrrpppprrrrmK",
    "....KmpKKKKKKKrrrrrrrrrrrrppppprrrrmK",
    ".....KmpKKKKKKKKKKrrrrrrpppppprrrrmK.",
    ".....KmrpppKKKKKKrrrrpppppppprrrrrmK.",
    ".....KmmrrpppppKrrppppppppprrrrrrmmK.",
    "......KmmrrrppppppppppppprrrrrrrmmK..",
    ".......KmmmrrrrrrrrrrrrrrrrrrrmmmK...",
    "........KmmmmrrrrrrrrrrrrrrrmmmmK....",
    ".........KKmmmmmrrrrrrrrrmmmmmKK.....",
    "...........KKmmmmmmmmmmmmmmmMK.......",
    ".............KpppmmmmmmmKKrrrMK......",
    ".............KpppppMMKKK.KMrrMK......",
    ".............KMMppppppMKKKKrrrMK.....",
    "..............KKMMpppppppMKMrrMK.....",
    "................KKMMMppppppMrrrMK....",
    ".................KrrMMMMppppppMMK....",
    ".................KrrMKKKMMppppppMK...",
    ".................KrrMK..KKMMMpppMK...",
    ".................KrrMK....KKKMMMMK...",
    ".................KrrMK.......KMMMK...",
    ".................KrrMK........KKK....",
    ".................KrrMK...............",
    ".................KrrMK...............",
    ".................KrrMK...............",
    ".................KrrMK...............",
    ".................KrrMK...............",
    ".................KrrMK...............",
    ".................KrrMKKKKKKK.........",
    ".................KMMMMMMMMMMK........",
    ".................KMMMMMMMMMMK........",
    ".................KMMMKKKKKKK.........",
    "..................KKK................"
  ] };

  const neck = { x: 19, y: 4, rows: [
    ".............KK....",
    ".........KKKKmmK...",
    "......KKKmmrmmmK...",
    ".....KmmmrrrrmmmK..",
    "....KmmpppppprmmK..",
    "...KmrpppppprrrmK..",
    "...KrppppprrrrmmmK.",
    "..KmruupprrrmmmmmK.",
    ".KmruuurrrmmmmmKK..",
    "KmmpuuprmmmmKKK....",
    "KmruuurrmmmK.......",
    "KmruuprrmmK........",
    "KmrpprrrmmK........",
    "KmrrpprrmmmKK......",
    ".KmrrpprrmmmmK.....",
    "..KmrrpprrmmmmK....",
    "...KmmrpprrmmmmK...",
    "....KmmrrprrrmmmK..",
    ".....KKmrrprrrmmmK.",
    ".......KmmrprrrmmK.",
    "........KmmrprrrmmK",
    "........KmmppprmmmK",
    ".......KKmppprrmmK.",
    ".....KKmmpprrrmmmK.",
    "....KmmrprrrrmmmK..",
    ".....KrrrrrmmmmK...",
    "......KrrmmmmKK....",
    "......KmmmmKK......",
    ".......KmKK........",
    "........K.........."
  ] };

  const arched = { x: 21, y: 6, rows: [
    "....K............",
    "...KmK...........",
    "...KrmK..........",
    "..KmrrmKK........",
    "..KmrrrmmK.......",
    ".KmrrrrrmmK......",
    ".KmrprrrrmmK.....",
    "KmmrpprrrrmmK....",
    ".KmpppprrrrmmK...",
    "..KmpppprrrmmK...",
    "...KmpppprurmmK..",
    "....KKppppurrmmK.",
    "......KmpppurrmK.",
    ".......KmppurrmmK",
    ".......KmmppurrmK",
    ".......KmmppurrmK",
    "........KmppprrmK",
    "........KmppprrmK",
    "........KmppprmmK",
    ".......KmppprrmmK",
    ".....KKmrpprrrmmK",
    "....KmmrpprrrmmK.",
    "...KmmrrprrmmmK..",
    "..KmmrrprrmmKK...",
    "...KmmrrmmmK.....",
    "....KmmmmmK......",
    ".....KKmKK.......",
    ".......K........."
  ] };

  const head = { x: 26, y: -1, rows: [
    ".......KKKKK.............",
    ".....KKrrrrrKK...........",
    "....KppppppprrK..........",
    "...KpuuuuuppprrK.........",
    "..KpuuuuuuuppprrK........",
    ".KpuuuuuuuKuppprrK.......",
    ".KppuuuuuKWKppprrK.......",
    "KppppuuuKKKKKppprmK......",
    "KmpppppppKKKIIIrrmK......",
    "KmppppppppKpIIIIIIIK.....",
    ".KmpppppppppIIIIIIIIK....",
    ".KmmpppppppIIIIIIIIIKK...",
    "..KmmppppppIIIIIIKKKKKK..",
    "...KmmmrrrrIIIIIIKKKKKKK.",
    "....KmmmmmmmmIIIKKKKKKKK.",
    ".....KKmmmmmKKKKKKKKKKKKK",
    ".......KKKKK....KKKKKKKKK",
    "..................KKKKKKK",
    "...................KKKKK.",
    "...................KKKKK.",
    "....................KKK..",
    "....................KKK..",
    ".....................K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 56;
    const dip = Math.max(0, Math.sin((t - 5) * Math.PI / 28));
    const peck = Math.max(0, Math.min(1, (dip - 0.74) * 5));
    paint(body);
    paint(dip < 0.5 ? neck : arched);
    const angle = 1.86 * dip;
    const dx = -Math.round(12 * dip);
    const dy = Math.round(peck * (2 + 1.4 * Math.cos((t - 19) * Math.PI / 4)));
    tilt(head, 35, 7, angle, dx, dy);
    return canvas;
  };
})();
return flamingo_16bit;
},
function(){
const harp_16bit = (() => {
  // 妖精のハープ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    c: "#258ee8", d: "#64ceff"
  };

  const frameGold = { x: -1, y: -1, rows: [
    "........KKKKKKK....KKKKKKKKK...........................",
    "......KKKKKKKKKK..KKKKKKKKKKKK.........................",
    ".....KKKKOOOOOKKKKKKHHHHOOHKKKK........................",
    "....KKKGYYYGGGOKKKKHGGGGOOOOHKKKK..............KKK.....",
    "....KKGYYYcccGGOKGGGGGGGGGGOOOKKKK............KKKKK....",
    "...KKKYYWdddccGOOGGGGGGGGGGGGOOHKKKK........KKKKHKKK...",
    "...KKGGYdWWddccGOGGGGGGGGGGGGGGOOKKKKKKK...KKKKHHOKK...",
    "...KKGGacdddcccaOHGGGGGOGGGGGGGGGOOKKKKKKKKKKHHHOOKKK..",
    "...KKGGacccccccaOHGGGOOOOOGGGGGGGGGOOHHKKKKKHHOOOOHKKK.",
    "...KKHGaacccccaaOHGOOOKKKOOOGGGGGGGGGOOOOOOGGGGGOOOHKK.",
    "...KKKGGaacccaaOHOOKKKKKKKKOOOGGGGGGGGGGGGGGGGGOOOOHKKK",
    "....KKHGGaaaaaOHHKKKKKK.KKKKKOOOGGGGGGGGGGGGGGOOOOOHHKK",
    "....KKHHHOaaaOHHKKKK......KKKKKOOOGGGGGGGGGGGOOOOOOHKKK",
    "....KKHHHHHHHHHHKK..........KKKKKOOOOOOOOOOOOOYGGOHHKK.",
    "....KKKHHGHHHGOHKK............KKKKKKKKKOOOOOOYGGGHHKKK.",
    ".....KKHHGGGGGOHKK..............KKKKKKKKKKOOOYGGGHHKK..",
    ".....KKHHGGGGGOHKK....................KKKOOOYGGGHHKKK..",
    ".....KKHHGGGGGOHKK....................KKKOOYGGGGHKKK...",
    ".....KKHHGGGGGOHKK...................KKKOOYGGGGHHKK....",
    ".....KKHHGGGGGOHKK..................KKKOOOYGGGHHKKK....",
    ".....KKHHGGGGGOHKK..................KKOOOYGGGHHKKK.....",
    ".....KKHHGGGGGOHKK.................KKKOOYGGGGHHKK......",
    ".....KKHHGGGGGOHKK................KKKOOOYGGGHHKKK......",
    ".....KKHHGGGGGOHKK...............KKKOOOYGGGHHKKK.......",
    ".....KKHHGGGGGOHKK...............KKOOOYGGGGHKKK........",
    ".....KKHHGGGGGOHKK..............KKKOOYGGGGHHKK.........",
    ".....KKHHGGGGGOHKK.............KKKOOOYGGGHHKKK.........",
    ".....KKHHGGGGGOHKK............KKKOOOYGGGHHKKK..........",
    ".....KKKHGGGGGOHKK............KKOOOYGGGGHHKK...........",
    "......KKHGGGGGOHKK...........KKKOOOYGGGHHKKK...........",
    "......KKHGGGGGOHKK..........KKKOOOYGGGHHKKK............",
    "......KKHGGGGGOHKK.........KKKOOOYGGGGHKKK.............",
    "......KKHGGGGGOHKK.........KKOOOYGGGGHHKK..............",
    "......KKHGGGGGOHKK........KKKOOOYGGGHHKKK..............",
    "......KKHGGGGGOHKK.......KKKOOOYGGGHHKKK...............",
    "......KKHGGGGGOHKK......KKKOOOYGGGGHHKK................",
    "......KKHGGGGGOHKK......KKOOOYGGGGHHKKK................",
    "......KKHGGGGGOHKK.....KKKOOOYGGGHHKKK.................",
    "......KKHGGGGGOHKK....KKKOOOYGGGHHHKK..................",
    "......KKHGGGGGOHKK...KKKOOOYGGGGHHKKK..................",
    "......KKHGGGGGOHKK...KKOOOOYGGGHHKKK...................",
    "......KKHGGGGGOHKK..KKKOOOYGGGHHKKK....................",
    "......KKHGGGGGOHKK.KKKOOOYGGGGHHKK.....................",
    "......KKHGGGGGOHKKKKKOOOYGGGGHHKKK.....................",
    "......KKHGGGGGOHKKKKOOOOYGGGHHKKK......................",
    "....KKKKHGGGGGOHKKKKOOOYGGGOHHKK.......................",
    "...KKKKKHGGGGGOHHHHOOOOGGGGHHKKK.......................",
    "..KKKOOOOOOOOOOOOOOOOOOOOOOOOOKKK......................",
    ".KKKOYYFFFFFFFFFFFFFFYYYYYYYYYOKKK.....................",
    "KKKOGGGFFFFFFFFFFFFFFGGGGGGGGGOOKKK....................",
    "KKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHKK....................",
    "KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK....................",
    "KKKHOGGGGGGGGGGGGGGGGGGGGGGGGOOHKKK....................",
    ".KKKHOOOOOOOOOOOOOOOOOOOOOOOOOHKKK.....................",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK......................",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    for (let i = 0; i < 6; i++) {
      const x = 38 - i * 4;
      const top = [11, 11, 9, 7, 6, 7][i];
      const end = 21 + i * 5;
      const age = t - i * 5;
      for (let y = top; y <= end; y++) {
        const dx = age >= 0 && age < 6 ? Math.round(Math.sin((y - top) * Math.PI / (end - top)) * (age % 2 ? -1 : 1)) : 0;
        dot(x + dx, y, "O");
        dot(x + dx + 1, y, "W");
      }
      if (age > 0 && age < 10) shine(x, end - age * 2, 1, "Y");
    }
    paint(frameGold);
    return canvas;
  };
})();
return harp_16bit;
},
function(){
const onigiri_16bit = (() => {
  // 梅のおにぎり　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", V: "#154336", N: "#237942",
    Q: "#0b5263"
  };

  const rice = { x: -2, y: -1, rows: [
    ".......................KKKKKKKKKKKK.......................",
    ".....................KKKKKKKKKKKKKKKK.....................",
    "...................KKKKKBWWWWWWWWWKKKKK...................",
    "..................KKKKBWWWWWWWWWWWWBKKKK..................",
    ".................KKKBWWWWWWWWWWWWWWWCBKKK.................",
    "................KKKBWWWWWWWWWWWWWWWWWCBKKK................",
    "...............KKKBCWWWWWWWWWWWWWWWWWCCBKK................",
    "..............KKKWWWWWWWWWWEEEEEWWWWWWCCKKK...............",
    ".............KKKWWWWWWWWWRRRRRRREEWWWWWCBKKK..............",
    ".............KKWWWWWWWWWRPPPPPRRREEWWWWWCBKK..............",
    ".............KKWWWWWWWWRPPPPPPPRRREEWWWWCAKKK.............",
    "............KKKWWWWWWWRPPPPPPPPPRRREECCWWCBKKK............",
    "............KKBWWWWWWWRRPPPPPPPRRRREECCWWCABKK............",
    "...........KKKCWWWWWWRRRRPPPPPRRRRRREMWWWCCAKKK...........",
    "..........KKKBWWWWWWWMRRRRRRRRRRRRREEMWWWWCCBKKK..........",
    "..........KKBWWWWWWWWMRRRRRRRRRRMMMEEMWWWWCCACKKK.........",
    ".........KKKWWWWWWWWWWMRRRRRRRRRMMMEMWWWWWWCCCCKKK........",
    "........KKKCWWWWWWWWWWMMRREEERRRREEMMWWWWWWCCCCCKK........",
    "........KKBWWWWWWWWWWWWMMREEERRREEMMWWWWWWWCCCCBKKK.......",
    ".......KKKWWWWWWWWWWWWWWMMMEEEEEMMMWWWWWWWWWCCABBKK.......",
    "......KKKWWWWWWWCCCWWWWWWMMMMMMMMMWWWWWWWWWWCCCABKKK......",
    "......KKCWWWWWWWCCCWWWWWWWWMMMMMWWWWWWWWWWWWCCCCABKKK.....",
    "....KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWCCCABBKK.....",
    "...KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWCCCCABKKK....",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABKK....",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCABKKK...",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAABKK...",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCABKKK..",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCABBKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAABKK..",
    "..KKCWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAABKKK.",
    ".KKKWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCABBKK.",
    ".KKBWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCABBKKK",
    ".KKCWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAACCCABBBKK",
    ".KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAACCCABBBKK",
    "KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAABBKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABBKK",
    "KKBBCCCWWAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAABKKK",
    "KKBBBCCCCAAAWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCAAABBKK.",
    "KKKBBCCCCCCWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBKK.",
    ".KKBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBBKK.",
    ".KKKBBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBBKKK.",
    "..KKBBBBAACCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAABBBBKK..",
    "..KKKBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKKK..",
    "...KKKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKKK...",
    "....KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK....",
    "......KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const nori = { x: 13, y: 25, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KDQQQQQQQQQQQQQQQQQQQQQQDK.",
    "KKVVVVVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVNNVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVNNVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVNNVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVNNVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVVVVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVVVVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVVVVVVQQQVVVVVVVVVVVVVDKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVDKK",
    "KKVVVVVVVVVVVVVVVVVVVQQVVDKK",
    "KKVVVVVVVVVVVVVVVVVVQQQVVDKK",
    "KKVVVVVVVVVVVVVVVVVQQQVVVDKK",
    "KKVVVVVVVVVVVVVVVVQQQVVVVDKK",
    "KKVVVVVVVVVVVVVVVQQQVVVVVDKK",
    "KKVVVVVVVVVVVVVVQQQVVVVVVDKK",
    "KKVVVVVVVVVVVVVQQQVVVVVVVDKK",
    "KKDVVVVVVVVVVVVQQVVVVVVVDDKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const press = [0,0,1,2,3,3,2,1,0,0,1,2,3,2,1][t] || 0;
    const width = rice.rows[0].length - 2 * press;
    rice.rows.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        dot(rice.x + i + press, rice.y + j, row[Math.floor(i * row.length / width)]);
      }
    });
    paint(nori);
    return canvas;
  };
})();
return onigiri_16bit;
},
function(){
const fountain_16bit = (() => {
  // 広場の噴水　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const stone = { x: -2, y: 7, rows: [
    "..........................KKKKK..........................",
    ".......................KKKKKKKKKK........................",
    "......................KKKKKSSSKKKK.......................",
    "......................KKAAAAAAASKKK......................",
    ".....................KKKACWWCCASSKK......................",
    "...............KKKKKKKKAACWWCCAASKKKKKKKKK...............",
    "...........KKKKKKKKKKKKAACCCCCAASBKKKKKKKKKKKK...........",
    "..........KKKKKKCCCCCCCAAAAAAAAASBCCCCCCCKKKKKK..........",
    ".........KKKCCCCccnnnnnBAAAAAAASSBnnnnnccCCCCKKK.........",
    "........KKKCCccccnnnnnnnAAAAAAASBnnnnnnnccccCCKKK........",
    "........KKCCccccccnnnnnnBBBSSSBBBnnnnnnccccccCCKK........",
    "........KKBCCcccccccccccnBBBBBBBncccccccccccCCBKK........",
    "........KKKBCCCCcccccccccccBBBcccccccccccCCCCBKKK........",
    ".........KKKBBAACCCCCCCcccccccccccCCCCCCCABBBKKK.........",
    "..........KKKKBAAAAAAAACCCCCCCCCCCAAAAAABBBBKKK..........",
    "...........KKKKBBAAAAAAAAAAAAAAAAAAAAAABBBBKKK...........",
    ".............KKKBBAAAAAAAAAAAAAAAAAAAABBBKKKK............",
    "..............KKKBBBAAAAAAAAAAAAAAAABBBBKKKK.............",
    "...............KKKKBBBBBBBBBBBBBBBBBBBBKKK...............",
    "................KKKKBBBBBBBBBBBBBBBBBBKKK................",
    "............KKKKKKKKBAABAAAAAAASBASBKKKKKKKKK............",
    ".......KKKKKKKKKKKKKBACBAAAAAAASBCCBKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKCCCCCCCCCCBAAAAAAASBCCCCCCCCCCCKKKKKKKK.....",
    "...KKKKKCCCCCCCCCCCCdddBAAAAAAASBddddCCCCCCCCCCCCKKKKK...",
    "..KKKKCCCCCddddddddddddBAAAAAAASBdddddddddddddCCCCCKKKK..",
    ".KKKCCCddddddddddddddddBSAAAAASSBdddddddddddddddddCCCKKK.",
    "KKKCCCddddddddddddddddddBSSSSSSBdddddddddddddddddddCCCKKK",
    "KKCCCbbddddddddddddddddddBBBBBBdddddddddddddddddddbbCCCKK",
    "KKKCCCbbbbbdddddddddddddddddddddddddddddddddddbbbbbCCCKKK",
    ".KKBCCCCbbbbbbbbbbbbdddddddddddddddddbbbbbbbbbbbbCCCCKKK.",
    ".KKKBBCCCCCCbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbCCCCCCKKKK..",
    "..KKKBBSCCCCCCCCCCCCCbbbbbbbbbbbbbbbCCCCCCCCCCCCCBKKKK...",
    "...KKKBBBSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSBBBKK.....",
    "....KKBBBBSSSSSAAAAAAACCCCCCCCCCCCCAAAAASSSSSSBBBKKK.....",
    "....KKKBBBBSSSSSSAAAAAAAAAAAAAAAAAAAAAASSSSSSBBBKKK......",
    ".....KKKBBBBSSSSSSSAAAAAAAAAAAAAAAAAAASSSSSSBBBKKK.......",
    "......KKKKBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBKKK........",
    ".......KKKKKBBBBBBBSSSSSSSSSSSSSSSSBBBBBBBBBKKKK.........",
    ".........KKKKKBBBBBBBBBSSSSSSBBBBBBBBBBBBKKKKKK..........",
    "...........KKKSSBBBBBBBBBBBBBBBBBBBBBBSSSSKKK............",
    "..........KKKSWWWWWWWBSSSBBBBBBBBBBCCCCCCCSKKK...........",
    ".........KKKSAAAAAAAAABBBBBBBBBBBBAAAAAAAASSKKK..........",
    ".........KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKK..........",
    ".........KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK..........",
    "..........KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK...........",
    "...........KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const jet = { x: 4, y: 1, rows: [
    ".........bbbb............",
    ".....bbbbccccbbbb........",
    "....bcccccdddccccbb......",
    "...bccccdddddddccccb.....",
    "..bcccdddddcdddddcccb....",
    ".bccdddddcccccddnndcb....",
    "bcccdddbbbbbccccnnnccb...",
    "bcccccb.....bbcccnncccb..",
    "bccccb........bbcnnncccb.",
    ".bccb...........bcnnnccb.",
    ".bccb...........bccnnnccb",
    ".bcb.............bccnnccb",
    "..b..............bccnnncb",
    "..................bccnncb",
    "..................bcccccb",
    "...................bccccb",
    "....................bbbb."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const t = frame % 36;
    paint(stone);
    const rise = Math.round(Math.sin(t * Math.PI / 9));
    paint(jet, 0, rise);
    jet.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(52 - jet.x - i, jet.y + j - rise, row[i]);
    });
    for (const x of [12, 17, 35, 40]) {
      for (let y = 18; y < 35; y++) {
        const dx = Math.round((x < 25 ? -1 : 1) * (y - 18) / 5);
        span(x + dx, y, 3, "c");
        span(x + dx, y, 2, (t + x - y) % 6 === 0 ? "W" : "d");
      }
    }
    for (const x of [6, 46]) disk(x, 11 + (t + x) % 9, 1, "d");
    return canvas;
  };
})();
return fountain_16bit;
},
function(){
const maple_16bit = (() => {
  // 紅葉の一枝　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", o: "#ff6b22"
  };

  const branch = { x: -1, y: 1, rows: [
    ".KKKKKK..............................................",
    "KHHHHHHKKKKKKKK......................................",
    "KHHHOOOHHHHHHHHKK....................................",
    ".KHHOOOOOOOHHHHHHKK..................................",
    ".KHHHHOOOOOOOOOHHHHKK................................",
    ".KHHHHHHHHOOOOOOOOHHHKKK.............................",
    "..KKKHHHHHHHHHOJJOHHHHHHKK...........................",
    ".....KKKKHHHHHHJJHHHHHHHHHKK.........................",
    ".........KKKKHJJJHHHHHHHHHHHKKKKKKKKK................",
    ".............KJJKHHHHHHHHHHHHHHHHHHHHKKKKKKKK........",
    "............KJJJKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKK......",
    "............KJJK....KKHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "...........KJJJK......KKKHHHHHHHHHHHHHHHHHHHHHHHK....",
    "...........KJJK.........KHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    "..........KJJJK.......KKHHHHHHHHHKKKKKHHHHHHHHHHHHHK.",
    "..........KJJK.......KHHHHHHHHHKK.....KKKKHHHKKHHHHHK",
    ".........KJJJK......KHHHHHHHHKK...........KHHK.KKKKK.",
    ".........KJJK......KHHHHHHHHK.............KHHK.......",
    ".........KJJK.......KHHHHHKK..............KHHK.......",
    "..........KK.........KKHKK................KHHK.......",
    ".......................K..................KHHK.......",
    "..........................................KHHHK......",
    "...........................................KHHK......",
    "...........................................KHHK......",
    "...........................................KHHK......",
    "............................................KK......."
  ] };

  const red = { x: -1, y: 10, rows: [
    "........K......................",
    ".......KMKK....................",
    ".......KMMMKK..................",
    ".......KMMMMMK.................",
    ".......KMMRMMMK................",
    "........KMRRRMMK........KK.....",
    ".KK.....KMMRRRRMK.....KKMMK....",
    "KMMKKKK.KMMRRooMK..KKKMMMMK....",
    ".KMMMMMKKMMRRooRMKKMMMMRMK.....",
    ".KMMRRMMMMMRRooRMMMMMROMMK.....",
    "..KMMRRRMMMMRooRMMMRRORMK......",
    "...KMMGRRRRMRoooRRRRORMMK......",
    "...KMMRGGRRRRRooRROORRMMKKKK...",
    "....KMMRRGGRRRooRORRRRRMMMMMKK.",
    "..KKMMMRRRRGGRooORRRRRRRRRRMMMK",
    ".KMMRRRRRRRRRGGORRRRRRRRMMMMKK.",
    "KMMMMMMMMRRRRRooRRRRRRMMMMKK...",
    ".KKKKMMMMMMMRRooRRRRRRMMKK.....",
    ".....KKKMMMRRRooRRRRRRRK.......",
    ".......KMMMRRRoooRRRRRRMK......",
    "......KMMMRRRRRooMMMRRRRK......",
    "......KMMRRRMMRooMMMMMRRMK.....",
    ".....KMMRRMMMMRooMMMMMMMMK.....",
    "....KMMMMMMKMMRooMKKKMMMMK.....",
    "....KMMMMKKKMMRRMMK..KKMMMK....",
    "...KMMKKK...KMRRMK.....KKMK....",
    "....KK......KMRRMK.......K.....",
    "............KMRMMK.............",
    "............KMRMK..............",
    ".............KMMK..............",
    ".............KMK...............",
    ".............KMK...............",
    "..............K................"
  ] };

  const gold = { x: 28, y: 14, rows: [
    "............K................",
    "...........KJK...............",
    "...........KJJK..............",
    "...K.......KJJK..........K...",
    "..KJKK.....KJGJK.......KKJK..",
    "..KJJJKK..KJJGJK.....KKJJJK..",
    "...KJGJJKKKJJGGJK..KKJJJJK...",
    "...KJJGGJJKJJGYYJKKJJGGJJK...",
    "...KJJGGGGJJGGYYJJJGGGGJK....",
    "...KJJJGGGGGGGYYYGGGGGJJK....",
    "....KJJGGGGGGGGYYGGGGGJK.....",
    "...KKJJJGGGGGGGYYGGGGJJK.....",
    ".KKJJJJGGGGGGGGYYYGGGGJJK....",
    "KJJJGGGGGGGGGGGGYYGGGGGJJK...",
    ".KKKJJJJJJJJGGGGYYGGGGGGJJK..",
    "....KKKKJJJGGGGGYYGJJGGGGJJK.",
    "........KKJGGGGGYYYJJJJJJJJJK",
    "........KJGGGGGJGYYJKKKKKKKK.",
    "........KJGGGJJJGYYJK........",
    ".......KJGGGJJKJJGGJK........",
    ".......KJGJJKK.KJGGJK........",
    "......KJJJKK...KJJGJJK.......",
    "......KJKK......KJGJJK.......",
    ".......K.........KJJJK.......",
    "..................KJJK.......",
    "..................KJJK.......",
    "...................KJK.......",
    "....................K........"
  ] };

  const falling = { x: 16, y: 17, rows: [
    "............K.........",
    "....KK.....KEK....K...",
    "...KEEKKK.KEEK...KEK..",
    "...KEEEEEKKEEK.KKEEK..",
    "...KEEoEEEEEEEKEEEK...",
    "....KEooEGEEEEEooEK...",
    "....KEEooGEEoooooK....",
    ".KKKEEEoooGoooooEK....",
    "KEEoooooooGoooooEEK...",
    ".KEEoooooooGooooooEK..",
    "..KKEEoooooGooEEoooEK.",
    "....KKEEooooGoEEEEEEEK",
    "......KEEEEoGooEKKKKK.",
    "......KEEEEEEooEK.....",
    ".....KEEEEKEEooEK.....",
    ".....KEEKK.KEEoK......",
    "......KK...KEEEK......",
    "............KEEK......",
    ".............KEK......",
    "..............K......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const t = frame % 56;
    const wind = Math.sin(t * Math.PI / 28);
    paint(branch);
    tilt(red, 13, 16, 0.15 * wind);
    tilt(gold, 43, 20, -0.15 * wind);
    const fall = Math.max(0, t - 16);
    tilt(falling, 26, 25, 0.07 * fall, Math.round(5 * Math.sin(fall / 6)), Math.round(fall * 0.57));
    return canvas;
  };
})();
return maple_16bit;
},
function(){
const coin_16bit = (() => {
  // 跳ねる金貨　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const gold = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKOOOOOOOOOKKKKKKK...............",
    "............KKKKKKGGGGGYYYYYYYGOOOKKKKKK.............",
    "...........KKKKGGGGYYYYYYYYYYYYYYYOOOKKKK............",
    "..........KKKGGGGYYYYYYYYYYYYYYYYYYYOOOKKKK..........",
    "........KKKKGGGYYYYYYYYYGGGGGGYYYYYYYYOOKKKK.........",
    ".......KKKKGGYYYYYYYYYYYYYYGGGGGGYYYYYYYOOKKK........",
    ".......KKGGGYYYYYWWWWWYOOOOOOOGGGGGGYYYYYOOKKK.......",
    "......KKKGGYYYYWWWWWWWOOOOOOOOOOOGGGGYYYYYOOKKK......",
    ".....KKKGGYYYYWWWYOOOOOYYYOYYYOOOOOGGGGYYYYOOKKK.....",
    "....KKKGGYYYYWWWOOOOYYYYGOOOGYYGGOOOOGGGYYYYOHKK.....",
    "....KKGGYYYYWWWOOOYYYGGGOOOOOGGGGGGOOOGGGYYYYOKKK....",
    "...KKKGGYYYWWWOOOYYGGGGOOOYOOOGGGGGGOOOGGGYYYOOKKK...",
    "...KKGGYYYWWWOOYYGGGGGOOOYYYOOOGGGGGGGOOGGYYYYOHKK...",
    "..KKKGGYYWWWOOYYGGGGGOOOYYYYYOOOGGGGGGGOOGGYYYOOKKK..",
    "..KKHGYYYWWOOOYGGGGGOOOYYYYYYYOOOGGGGGGOOOGGYYYOHKK..",
    "..KKGGYYYYYOOYGGGGGOOOYYYYGYYYYOOOGGGGGGOOGGYYYOOKK..",
    ".KKKGYYYYYOOYYGGGGGOOYYYYTGGYYYYOOOGGGGGGOOGYYYYOKKK.",
    ".KKHGYYYGGOOYGGGGGOOYYYYTGGGGYYYYOOGGGGGGOOGGYYYOHKK.",
    ".KKOGYYYGOOYGGGGGOOOYYYTTGGGGGYYYOOOGGGGGGOOGYYYOOKK.",
    ".KKOGYYYGOOYGGGGOOOYYYTTTGGGGGGYYYOOOGGGGGOOGYYYOOKK.",
    "KKKOYYYGGOOGGGGOOOYYYYTTGGGGGGGYYYYOOOGGGGOOGOYYYOKKK",
    "KKHOYYYGOOGGGGOOIIIYYTTTGGGGGGGGYYYYOOOGGGGOOOYYYOHKK",
    "KKHOYYYGOOGGGOOOIIIYTTTTGGGGGGGGGYYYYOOOGGGOOOYYYOHKK",
    "KKHOYYYGOOGGOOOYIIITTTTGGGGGGGGGGGYYYYOOOGGOOOYYYOHKK",
    "KKHOYYYGOOGOOOYYYYTTTTTGGGGGGGGGGGGYYYYOOOGOOOYYYOHKK",
    "KKHOYYYGOOGGOOOYYYYTTTTTGGGGGGGGGGYYYYOOOGGOOOYYYOHKK",
    "KKHOYYYGOOGGGOOOYYYYTTTTGGGGGGGGTYYYYOOOGGGOOOYYYOHKK",
    "KKHOOYYYOOGGGGOOOYYYYTTTTGGGGGGTYYYYOOOGGGGOOYYYOOHKK",
    "KKKOOYYYGOOGGGGOOOYYYYTTTGGGGTTYYYYOOOGGGGOOOYYYOOKKK",
    ".KKHOYYYGOOGGGGOOOOYYYTTTTGTTTTYYYOOOOGGGGOOOYYYOHKK.",
    ".KKHOYYYYOOGGGGGOOOOYYYTTTTTTTYYYOOOOGGGGOOOYYYYOHKK.",
    ".KKHOOYYYGOOGGGGGOOOYYYYTTTTTYYYYOOOGGGGOOOOYYYOOHKK.",
    ".KKKHOYYYGOOGGGGGGOOOYYYYTTTYYYYOOOGGGGGOOOOYYYOHKKK.",
    "..KKHOOYYYOOOGGGGGGOOOYYYYTYYYYOOOGGGGGOOOOYYYOOHKK..",
    "..KKHHOYYYYOOOGGGGGGOOOYYYYYYYOOOGGGGGOOOOYYYYOHHKK..",
    "..KKKHOOYYYOOOGGGGGGGOOOYYYYYOOOGGGGGOOOOOYYYOOHKKK..",
    "...KKHHOYYYYOOOGGGGGGGOOOYYYOOOGGGGGOOOOOYYYYOHHKK...",
    "...KKKHHOYYYYOOOOOGGGGOOOOYOOOOGGGOOOOOOYYYYOHHKKK...",
    "....KKKHOOYYYYOOOOOOOGGOOOOOOOGGOOOOOOOYYYYOOHKKK....",
    ".....KKHHOOYYYYYOOOOOOOOOOOOOOOOOOOOOYYYYYOOHHKK.....",
    ".....KKKHHOOYYYYYOOOOOOOOOOOOOOOOOOOYYYYYOOHHKKK.....",
    "......KKKHHOOYYYYYYYOOOOOOOOOOOOOYYYYYYYOOHHKKK......",
    ".......KKKHHHOOYYYYYYYYOOOOOOOYYYYYYYYOOHHHKKK.......",
    "........KKKHHHOOOYYYYYYYYYYYYYYYYYYYOOOHHHKKK........",
    ".........KKKKHHHOOOYYYYYYYYYYYYYYYOOOHHHKKKK.........",
    "..........KKKKHHHHHOOOOYYYYYYYOOOOHHHHHKKKK..........",
    "............KKKKHHHHHHOOOOOOOOOHHHHHHKKKK............",
    ".............KKKKKKHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKHHHHHHHKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  const rim = { x: 19, y: 0, rows: [
    "....KKK....",
    "...KOOOK...",
    "..KOYYYOK..",
    ".KOGGGGOOK.",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGOOOOOOHK",
    "KHGOOOOOOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGOOOOOOHK",
    "KHGOOOOOOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGOOOOOOHK",
    "KHGOOOOOOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGOOOOOOHK",
    "KHGOOOOOOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGOOOOOOHK",
    "KHGOOOOOOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHGGGGGGOHK",
    "KHOGGGGOOHK",
    ".KHOGGOOHK.",
    "..KHOOOHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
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
    const t = frame % 36;
    const lift = -Math.round(7 * Math.sin(t * Math.PI / 36) ** 2);
    const angle = t * Math.PI / 18;
    const width = Math.round(26 * Math.abs(Math.cos(angle)));
    paint(rim, 0, lift);
    if (width > 2) {
      gold.rows.forEach((row, j) => {
        for (let i = -width; i <= width; i++) {
          const index = Math.round((1 + i / width) * (row.length - 1) / 2);
          dot(24 + i, gold.y + j + lift, row[index]);
        }
      });
    }
    if (t >= 15 && t <= 21) shine(37, 5 + lift, 4 - Math.abs(18 - t));
    return canvas;
  };
})();
return coin_16bit;
},
function(){
const microphone_16bit = (() => {
  // 録音マイク　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const mic = { x: 7, y: -2, rows: [
    ".................KKKKK.................",
    "................KKKKKKKKKK.............",
    "...............KKKSSSKKKKKK............",
    "..............KKKSWWWWWWWKK............",
    ".............KKKSAAAASSKKKK............",
    "............KKKSAAAAAASSKKK............",
    "...........KKKSAAAAAAAASSKKK...........",
    "..........KKKSAAAAAAAAAASSKKK..........",
    ".........KKKSAWWAAAAAAAAASSKKK.........",
    "........KKKSAAWWAAAAAAAAAASSKKK........",
    ".......KKKSAAWWWAAAAAAAAAAASSKKK.......",
    ".......KKBAAAWWAAAAAAAAAAAAASBKK.......",
    ".......KKBAAWWWAAAAAAAAAAAAASBKK.......",
    ".......KKBAAWWAAAAAAAAAAAAAASBKK.......",
    ".......KKBAAAAAAAAAAAAAAAAAASBKK.......",
    ".......KKBAAAAAAAAAAAAAAAAAASBKK.......",
    ".......KKBAAAAAAAAAAAAAAAAAASBKK.......",
    ".......KKBAAAAAAAAAAAAAAAAAASBKK.......",
    ".......KKBAAAAAAAAAAAAAAAAAASBKK.......",
    "...KKK.KKBAAAAAAAAAAAAAAAAAASBKK.KKK...",
    "..KKKKKKKBAAAAAAAAAAAAAAAAAASBKKKKKKK..",
    ".KKKaKKKKBAAAAAAAAAAAAAAAAAASBKKKKaKKK.",
    "KKKaaaKKKBBBBBBBBBBBBBBBBBBBBBKKKaaaKKK",
    "KKaabbaKKBBBBBBBBBBBBBBBBBBBBBKKabbaaKK",
    "KKaabbaKKBBBBBBBBBBBBBBBBBBBBBKKabbaaKK",
    "KKaabbaKKBAAAAKKKKKKKKKKKAAASBKKabbaaKK",
    "KKaabbaKKBSAAKBBBBRRRBBBKKASSBKKabbaaKK",
    "KKaabbaKKKBSDBBBBPPPRRBBBKDSBKKKabbaaKK",
    "KKKabbaaKKKBDBBBMPPPRRMBBKDBKKKaabbaKKK",
    ".KKaaaaaKKKKDBBBMPPPRRMBBKDKKKKaaaaaKK.",
    ".KKaaaaaKKKKDBBBMMRRRMMBBKDKKKKaaaaaKK.",
    ".KKaaaaaaKKKDKBBBMMMMMBBKKDKKKaaaaaaKK.",
    ".KKKaaaaaKKKKDKKKKMMMKKKKDKKKKaaaaaKKK.",
    "..KKaaaaaaKKKKDDDDDDDDDDDKKKKaaaaaaKK..",
    "..KKKaaaaaaKKKKKKBSSSBKKKKKKaaaaaaKKK..",
    "...KKaaaaaaaKKKKKKBBBKKKKKKaaaaaaaKK...",
    "...KKKaaaaaaaKKKKKKKKKKKKKaaaaaaaKKK...",
    "....KKKaaaaaaaKKKKKKKKKKKaaaaaaaKKK....",
    ".....KKKaaaaaaaaaKKKKKaaaaaaaaaKKK.....",
    "......KKKaaaaaaaaaaaaaaaaaaaaaKKK......",
    ".......KKKaaaaaaaKBBBKaaaaaaaKKK.......",
    "........KKKaaaaaKBSSBBKaaaaaKKK........",
    ".........KKKKaaaKSSSSBKaaaKKKK.........",
    "..........KKKKKKKSSSSBKKKKKKK..........",
    "............KKKKKSSSSBKKKKK............",
    "..............KKKSSSSBKKK..............",
    "..............KKKSSSSBKKK..............",
    "..............KKKSSSSBKKK..............",
    "........KKKKKKKKKSSSSBKKKKKKKKK........",
    ".......KKKKKKKKKKSSSSBKKKKKKKKKK.......",
    "......KKKaaaaaaaaaaaaaaaaaaaaaKKK......",
    ".....KKKaSSSSSSSSSSSSSSSSSSSSSaKKK.....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBaBKK.....",
    ".....KKBaBBBBBBBBBBBBBBBBBBBBaaBKK.....",
    ".....KKKBaaaaaaaaaaaaaaaaaaaaaBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const wave = { x: 0, y: 10, rows: [
    ".KK....",
    "KbbK...",
    "KccbK..",
    "KcccbK.",
    ".KccbK.",
    ".KcccbK",
    "..KccbK",
    "..KddbK",
    "..KddbK",
    "..KddbK",
    "..KddbK",
    "..KddbK",
    "..KddbK",
    "..KddbK",
    "..KddbK",
    "..KbbbK",
    "..KbbK.",
    ".KbbbK.",
    "KbbbK..",
    "KbbK...",
    ".KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 36;
    paint(mic);
    for (let y = 7; y < 20; y += 3) {
      for (let x = 20 + y % 2; x <= 32; x += 3) span(x, y, 2, "B");
    }
    if (t % 18 >= 10) disk(26, 27, 2, "M");
    const pulse = t % 12;
    for (const direction of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        if (pulse < 4 * i || pulse > 7 + i * 3) continue;
        wave.rows.forEach((row, j) => {
          for (let k = 0; k < row.length; k++) {
            dot(26 + direction * (20 + k + i * 5), wave.y + j, row[k]);
          }
        });
      }
    }
    return canvas;
  };
})();
return microphone_16bit;
},
function(){
const umbrella_16bit = (() => {
  // 雨の日の傘　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const umbrella = { x: -2, y: -2, rows: [
    "..........................KKKKK............................",
    ".........................KKKKKKK...........................",
    "........................KKKAAAKKK..........................",
    ".......................KKKCCCAAKKK.........................",
    ".......................KKBCCCAABKK.........................",
    "...................KKKKKKBCCCAABKKKKKKKK...................",
    ".................KKKKKKKKBBAAABBBKKKKKKKKK.................",
    "...............KKKKKBBBBBBBBBBBCBBBBBBBKKKK................",
    ".............KKKKKBBBBBccWCBBBcCCCCbbbBBBKKK...............",
    "...........KKKKKBBBccccCWCCCdddcCWCCCCCbbbKKKK.............",
    "..........KKKKBBccccccWWWCCCddddCCWWCCCCCbbKKKK............",
    ".........KKKBBbccccccWWWCCCCddddcCWWWWCCCCbbbKKKK..........",
    "........KKKBBcccccccWWWWCCCCdddddcCWWWWWCCCbbbKKKK.........",
    ".......KKKBbccccccWWWWWCCCCcdddddccCWWWWWWCCbbbBKKK........",
    "......KKKBbccccccWWWWWCCCCCcdddddcccWWWWWWWCbbbbBKKK.......",
    ".....KKKbcccccccWWWWWWCCCCCcdddddcccCWWWWWWCCbbbbbKKK......",
    ".....KKbcccccccCWWWWWCCCCCCdddddddcccCWWWWWWCCbbbbbKKK.....",
    "....KKKccccccccWWWWWWCCCCCCdddddddccccWWWWWWCCCbbbbbKK.....",
    "...KKKbcccccccCWWWWWCCCCCCCdddddddccccCWWWWWWCCbbbbbKKK....",
    "...KKBccccccccWWWWWWCCCCCCCdddddddccccbWWWWWWCCCbbbbbKKK...",
    "..KKKBcccccccCWWWWWCCCCCCCCddddddddccccCWWWWWCCCbbbbbBKK...",
    "..KKBccccccccWWWWWWCCCCCCCCddddddddccccCCWWWCCCCCbbbbbKKK..",
    "..KKBcccccccCWWWWWCCCCCCCCCddddddccccccCCWWWCCCCCbbbbbBKK..",
    "..KKccccccccWWWWWWCCCCCCCCcddcccccccccccCCWCCCCCCbbbbbBKKK.",
    ".KKKcccccccCWWWCCCCCCCCCCCccccccccccccccCCCCCCCCCCbbbbbBKK.",
    ".KKccccccccCCCCCCBBCCCCCCCcccccccBbbccccCCCCCCCCCCbbbbbBKK.",
    ".KKcccccbbCCCCCBBBBBBCCCCCcccccBBBBBbbbcCCCCCCCCBBBBbbbbKK.",
    "KKKbbbbbbbCCBBBBBKKBBBBCCCccBBBBBBKBBBbbbCCCCCBBKBBBBBbbKKK",
    "KKBBBBBBBBBBBBBKKKKKKBBBBCCBBBBBKKKKKBBBbCCBBBKKKKKBBBBBBKK",
    "KKBBBBBBBBBBBKKKKKKKKKKBBBBBBBHKKKKKKKKBBBBBKKKKKKKKKBBBBKK",
    "KKKKKKBBBBBKKKKK....KKKKKBBBTTHKK...KKKKKBKKKKK...KKKKKBBKK",
    ".KKKKKKKKKKKKK........KKKKKHTTHKK.....KKKKKKK.......KKKKKKK",
    ".....KKKKKKK............KKKHTTHKK.......KKK...........KKKK.",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHTTHKK..........................",
    ".........................KKHHTHKK..........................",
    ".........................KKHHTHKK..........................",
    ".........................KKHHHHKK..........................",
    ".........................KKHHHHKK..........................",
    "...............KKKKKK....KKHHHHKK..........................",
    "..............KKKKKKKK...KKHHHHKK..........................",
    "..............KKHHJJKK...KKHHHHKK..........................",
    "..............KKHHJJKKK.KKKHHHHKK..........................",
    "..............KKHHJJJKK.KKHHHHHKK..........................",
    "..............KKKHHJJKKKKKHHHHKKK..........................",
    "...............KKHHJJHKKKHHHHHKK...........................",
    "...............KKKHOOOOHHHHHHKKK...........................",
    "................KKHOOOOOOOHHHKK............................",
    "................KKKKHHOOOOHKKKK............................",
    ".................KKKKKHHHKKKKK.............................",
    "...................KKKKKKKKK...............................",
    ".....................KKKKK................................."
  ] };

  const rain = { x: -1, y: -1, rows: [
    "...b...",
    "..bcb..",
    "..bccb.",
    ".bcccb.",
    ".bnnccb",
    "bcnnccb",
    ".bccccb",
    ".bcccb.",
    "..bbb.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const angle = 0.09 * Math.sin(t * Math.PI / 24);
    tilt(umbrella, 26, 33, angle);
    for (const [x, start] of [[0, 0], [50, 12], [7, 24], [38, 36]]) {
      const age = (t + start) % 48;
      if (age < 12) {
        const y = 25 + Math.round((x - 26) * angle + age ** 2 / 6);
        paint(rain, x, y);
      }
    }
    return canvas;
  };
})();
return umbrella_16bit;
}
]);
