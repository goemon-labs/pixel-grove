window.pixelBatch("2141-16bit",[
function(){
const sailplane_16bit = (() => {
  // グライダー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", b: "#1552af", c: "#148cef",
    d: "#4dcfff"
  };

  const wingback = { x: -12, y: -24, rows: [
    "....KKKK................",
    "..KKKKKKK...............",
    ".KKKKEBKKK..............",
    "KKKEEREBKK..............",
    "KKERRRRCKKK.............",
    "KKBERRRECKKK............",
    "KKKERRRRCBKKK...........",
    ".KKBERREECBKK...........",
    ".KKKEEECCCCKKK..........",
    "..KKBSSSCCCCKKK.........",
    "..KKKSSSSCCCCKKK........",
    "...KKBSSSCCCCCKK........",
    "...KKKBSSSCCCCKKK.......",
    "....KKBSSSSCCCCKKK......",
    "....KKKBSSSSCCCCKKK.....",
    ".....KKBSSSSCCCCCKKK....",
    ".....KKBBSSSSCCCCCKKK...",
    ".....KKKBSSSSSCCCCCKK...",
    "......KKBBSSSSSCCCCKKK..",
    "......KKKBSSSSSCCCCCKKK.",
    ".......KKBBSSSSBCCCCCKK.",
    ".......KKKBBBBBBBBBBBKK.",
    "........KKBBBBBBBBBBBKKK",
    "........KKKBBBBBBBBBBBKK",
    ".........KKBBBBBBBBBKKKK",
    ".........KKKBBBBBKKKKKK.",
    "..........KKBBKKKKKKK...",
    "..........KKKKKKKK......",
    "...........KKKK........."
  ] };

  const hull = { x: -27, y: -15, rows: [
    ".KKKKKKKKK.............................................",
    "KKKKKKKKKKK............................................",
    "KKSRPPPPRKK............................................",
    "KKSRRRRRRKKK...........................................",
    "KKKRRRRRRSKK...........................................",
    ".KKSSSSSSSKKK.......................KKKKKK.............",
    ".KKBSSSSSSSKK......................KKKKKKKKKKK.........",
    ".KKKSSSSSSSKK.....................KKKDDDDKKKKKK........",
    "..KKBACWWWWKK....................KKKDDbccDDDDKKK.......",
    "..KKBBACWWWKKKKKKKKKKKKKKKKKKKKKKKKDDbdWWWdbbDKKK......",
    "..KKKBACCWWWKKKKKKKKKKKKKKKKKKKKKKDDbddWWWddcbDKKK.....",
    "...KKBACCWWWWWWWWWWWWWWWWWWCCCCCCDDbcddddddddbbDKKK....",
    "...KKBBACCWWWWWWWWWWWWWWWWWCCCCCDDbcdddddcccccbDDKKK...",
    "...KKBBACCCCCCCCCCWWWWWWWWWCCCCDDDDDDDccccccccbbDDKKKK.",
    "...KKKBBBBAACCCCCCCCCCCCCCCCCCCCDDDDDDCbbbbbbbbbbDBKKKK",
    "....KKBBBBBBBBBBAAACCCCCCCCCCCCCCWWWWDDDDDDDDDDDDDWCBKK",
    "....KKKKKKKKBBBBBBBBBBAAAAACCCCCCCWWWWWWWWWWWWCCCCCABKK",
    ".....KKKKKKKKKKKKKKKKKBBBBBAAAAACCCCCCCCCCCCCCCCCCAABKK",
    "...........KKKKKKKKKKKKKKKKKKBBAAAAACCCCCCCCAAAAAAAABKK",
    ".....................KKKKKKKKKKBBBBAAAAAAAAAAAAAAABBKKK",
    "............................KKKKKKBBBBBBBBBBBBBBBBBKKK.",
    "..............................KKKKKKBBBBBBBBBBBBBKKKK..",
    ".................................KKKKKKKKKKKKKKKKKKK...",
    "...................................KKKKKKKKKKKKKKK....."
  ] };

  const wing = { x: -16, y: -1, rows: [
    "..............DDDD........",
    ".............DBBBCDDDD....",
    "............DBWWWBBBBCDDD.",
    "............DBWWWCCCCBBBBD",
    "...........DBWWWWCCCAAABD.",
    "...........DCWWWCCCAAABD..",
    "..........DBWWWCCCAAABD...",
    ".........DBCWWCCCCAABBD...",
    ".........DCWWWCCCAAABD....",
    "........DBCWWCCCAAABD.....",
    "........DCWWCCCAAABD......",
    ".......DCWWCCCAAABD.......",
    ".......DCWWCCAAABD........",
    "......DCWWCCAAABD.........",
    ".....DCCWCCAAABBD.........",
    ".....DCWCCAAABBD..........",
    "....DCCWCAAABBD...........",
    "...DCCWCCAABBD............",
    "...DECCCAAABD.............",
    "..DEPREAAABD..............",
    ".DCPRRRREBD...............",
    ".DEPRRREBBD...............",
    "DCPRRRREBD................",
    "DRRRRREBD.................",
    ".DDEEEBD..................",
    "...DDDD..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 34, 1, 1);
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
    const t = frame % 48;
    const roll = Math.sin(t * Math.PI / 24);
    const rise = Math.round(-1.5 * roll);
    stretch(wingback, 0, 0, 1, .97 + roll * .12, 0, rise);
    paint(hull, 0, rise);
    tilt(wing, 2, 1, .17 * roll, 0, rise);
    return canvas;
  };
})();
return sailplane_16bit;
},
function(){
const paddlesteamer_16bit = (() => {
  // 外輪船　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#773520",
    G: "#ffbf24", Y: "#fff18b", F: "#fff4d0", a: "#15295e",
    b: "#1552af", n: "#a6f2ff", o: "#ec5632"
  };

  const steamer = { x: -26, y: -24, rows: [
    "............KKKKKKKKK.....KKKKKKKKK..................",
    "...........KKKKKKKKKKK...KKKKKKKKKKK.................",
    "..........KKKDBBBBBDKKK.KKKDBBBBBDKKK................",
    "..........KKDWWWAAAADKK.KKDWWWAAAADKK................",
    "..........KKDDBBBBBDDKK.KKDDBBBBBDDKK................",
    "..........KKKDDDDDDDKKK.KKKDDDDDDDKKK................",
    "...........KKDBBDDDDKK...KKDBBDDDDKK.................",
    "...........KKDBBDDDDKK...KKDBBDDDDKK.................",
    "...........KKDBBDDDDKK...KKDBBDDDDKK.................",
    "...........KKRRRRRRRKK...KKRRRRRRRKK.................",
    "...........KKRRRRRRRKK...KKRRRRRRRKK.................",
    "...........KKRRRRRRRKK...KKRRRRRRRKK.................",
    ".........KKKKDBBDDDDKKKKKKKDBBDDDDKKKKKKKKK..........",
    "........KKKKKDBBDDDDKKKKKKKDBBDDDDKKKKKKKKKK.........",
    "........KKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKK.........",
    "........KKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKK.........",
    "........KKKBCCCCCCCCCCCWWWWWWWWWWWWWWWWWWBKK.........",
    ".........KKBAWWaaWWWaaWWWaaWWWaaWWWaaWWASBKK.........",
    ".........KKBAWannaWannaWannaWannaWannaWASBKK.........",
    ".........KKBAWabbaWabbaWabbaWabbaWabbaWASBKK.........",
    "......KKKKKBAWaaaaWaaaaWaaaaWaaaaWaaaaWASBKKKKK......",
    ".....KKKKKKBAWWaaWWWaaWWWaaWWWaaWWWaaWWASBKKKKKK.....",
    ".....KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKK.....",
    ".....KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKK....",
    ".....KKDWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCDKK....",
    ".....KKDAWWbbWWWWbbWWWWbbWWWWbbWWWWbbWWWWbbWABDKK....",
    ".....KKDAWbbbbWWbbbbWWbbbbWWbbbbWWbbbbWWbbbbABDKK....",
    ".....KKDAWbbbbWWbbbbWWbbbbWWbbbbWWbbbbWWbbbbABDKKKKK.",
    ".....KKDAWbbbbWWbbbbWWbbbbWWbbbbWWbbbbWWbbbbABDKKKKKK",
    ".KKKKKKDAWbbbbWWbbbbWWbbbbWWbbbbWWbbbbWWbbbbABDKKDDKK",
    "KKKKKKKDBWWbbWWWWbbWWWWbbWWWWbbWWWWbbWWWWbbWBDDDDDDKK",
    "KKDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDDDDDEEKKK",
    "KKDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDEPPPEDKK.",
    "KKDERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPEEEEKKK.",
    "KKDDRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRREEEEDKK..",
    "KKDDRYYYRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYYYRREEEDKKK..",
    "KKDDDYYYEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEYYYEEEEEDKK...",
    "KKKDDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEDKKK...",
    ".KKKDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEDKKK....",
    "..KKKDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEDDKKK.....",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const wheel = { x: -10, y: -10, rows: [
    "........RRERR........",
    ".....RRRREEERRRR.....",
    "....RRRRMMERMRRRR....",
    "...RERMMEEoREMMRER...",
    "..REEEEEEKoREEEEEER..",
    ".RRREoRKKKoRKKEoERRR.",
    ".RRMERoRKKoRKKoRRMRR.",
    ".RRMEKRoRGGGKoRREMRR.",
    "RRMEEKKRYFFGGRRKEEMRR",
    "REMEKKKHYFFGGHKKKEMER",
    "EEEooooHYYYGGHooooEEE",
    "RERRRRRHHGGGHHRRRRRER",
    "RRMEEKKKHHHHHRKKEEMRR",
    ".RRMEKKoRHHHRoRKEMRR.",
    ".RRMEEoRRKoRKRoREMRR.",
    ".RRREoRRKKoRKKRoERRR.",
    "..REEEREEKoREEEEEER..",
    "...RERMMEEoREMMRER...",
    "....RRRRMMERMRRRR....",
    ".....RRRREEERRRR.....",
    "........RRERR........"
  ] };

  const rim = { x: -12, y: -12, rows: [
    "..........KKKKK..........",
    ".......KKKKKKKKKKK.......",
    ".....KKKKPPRRRRKKKKK.....",
    "....KKKPPPMMMMMRRRKKK....",
    "...KKPPPMM.....MMRRKKK...",
    "..KKPPMM.........MMRKKK..",
    "..KKPMM...........MMRKK..",
    ".KKPPM.............MRRKK.",
    ".KKPM...............MRKK.",
    ".KKRM...............MRKK.",
    "KKRM.................MRKK",
    "KKRM.................MRKK",
    "KKRM.................MRKK",
    "KKRM.................MRKK",
    "KKRM.................MRKK",
    ".KKRM...............MRKK.",
    ".KKRM...............MRKK.",
    ".KKRRM.............MRRKK.",
    "..KKRMM...........MMRKK..",
    "..KKKRMM.........MMRKKK..",
    "...KKKRRMM.....MMRRKKK...",
    "....KKKRRRMMMMMRRRKKK....",
    ".....KKKKKRRRRRKKKKK.....",
    ".......KKKKKKKKKKK.......",
    "..........KKKKK.........."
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
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const dy = Math.round(1.25 * wave);
    tilt(steamer, 0, 0, -.04 * wave, 0, dy);
    tilt(wheel, 0, 0, t * Math.PI / 24, -3, 10 + dy);
    paint(rim, -3, 10 + dy);
    return canvas;
  };
})();
return paddlesteamer_16bit;
},
function(){
const bumpercar_16bit = (() => {
  // バンパーカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    J: "#ad531d", O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    F: "#fffbd0"
  };

  const pole = { x: -25, y: -25, rows: [
    "..KKKKKKKK...",
    ".KDBBBBBBDK..",
    "KDWWWWAAAADK.",
    "KDDBBBBBBDDK.",
    ".KDDDDDDDDK..",
    "..KKKCSKKK...",
    "....KCSK.....",
    "....KSCSK....",
    ".....KCSK....",
    ".....KCSK....",
    ".....KCSK....",
    ".....KSCSK...",
    "......KCSK...",
    "......KCSK...",
    "......KCSK...",
    "......KCSK...",
    "......KSCSK..",
    ".......KCSK..",
    ".......KCSK..",
    ".......KCSK..",
    ".......KCSK..",
    ".......KSCSK.",
    "........KCSK.",
    "........KCSK.",
    "........KCSK.",
    "........KSCSK",
    ".........KCSK",
    ".........KCSK",
    ".........KSSK",
    "..........KK."
  ] };

  const car = { x: -25, y: -12, rows: [
    "............KKKKKKKKKKK............................",
    "...........KKKKKKKKKKKKKK.........KKKK.............",
    "..........KKKBBBRRRBBBKKKK......KKKKKKK............",
    "........KKKKBBBRRRRRDDDDKKK....KKKKKDKK............",
    ".......KKKKBBBRRRRRRRDDDDKKK..KKKAADKKKK...........",
    "......KKKJJJBRRRRRRRRRDDDDKKKKKKADDDKKKKK..........",
    ".....KKKJGGJJJJJRRRRRRDDDDDKKKKADDKKKKBKK..........",
    "....KKKJJGYYGGOOJMMMMMMMMMDKKAADDKKBBBBKK..........",
    "...KKKJJGGYYYYGOJEEMMMMMMMMKKDDDKKBBBBKKK..........",
    "...KKJJJGWWWYYYOOJEEMMMMMMMMDKKKKBBBKKKK...........",
    "..KKKJJGGWWWYYYGOJEEMMMMMMMMMKKBBBBBKKKKKK.........",
    "..KKJJJGYYYYYYYYOOJEMMMMMMMMMKKBBBBBBKKKKKKK.......",
    "..KKJJGGYYYYYYYYGOJEMMMMMMMMMKBBJJJJJJJJJKKKKK.....",
    "..KKJOGYYYYYYYYYYGOJMMMMMMMMMKKJJJJOOOOOOOJKKKK....",
    ".KKKJGGYYYYYYYYYYGOJJJJJMMMMMJJJJJOOOOOGGGGJJKKK...",
    ".KKJOGYYYYYYYYYYYYGOJJJJJJJJJJJJGGGGGGGGGGGGJJKKK..",
    ".KKJOGGYYYYYYGGYYYGOOOOOGGGGGGGGGGGFFFFFYYHHHJJKK..",
    ".KKJOPPPYYYYGGGGGGGGGGGGGGGYYYYYYYYFFFFFHHFFFHHKKK.",
    ".KKJEPPPEYGGGGGGGGGGGYYYYYYYYYYYYYYYYYGHHFFFFFHHKK.",
    ".KKJEEEEEGGGGGGGGGGGGYYYYYYYGGGGGGGGGGGHFFFFFFFHKKK",
    ".KKJEEEEEGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHFFFFFHHJKK",
    ".KKJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHJJKK",
    ".KKKDBBAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBSSSSSSDDDJJKK",
    "KKKDBBBAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBSSSSSSBDDDKKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK",
    "KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDKKK..",
    "...KKDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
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
    const t = frame % 36;
    const dash = pulse(t, 2, 10, 11, 16);
    const rebound = pulse(t, 12, 16, 17, 26);
    const dx = Math.round(3 * dash - rebound);
    tilt(pole, -15, 0, .17 * (rebound - dash), dx);
    stretch(car, 0, 17, 1 - .05 * pulse(t, 9, 11, 12, 15), 1 - .09 * rebound, dx);
    return canvas;
  };
})();
return bumpercar_16bit;
},
function(){
const palletjack_16bit = (() => {
  // ハンドリフト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab"
  };

  const grip = { x: -25, y: -25, rows: [
    "......KKKKK......",
    ".....KKKKKKK.....",
    "....KSSSSSSKK....",
    "...KKSSSSSSKKK...",
    "..KKKBKKKKKBKKK..",
    ".KKKBK.....KBKKK.",
    "KKKBK.......KBKKK",
    "KKBBK.......KBBKK",
    "KKBDK.......KDBKK",
    "KKBDDK.....KDDBKK",
    "KKKDDDKKKKKDDDKKK",
    ".KKKDDDDDDDDDKKK.",
    "..KKKDDDDDDDKKK..",
    "...KKKDDDDDKKK...",
    "....KKKBBBKKK....",
    ".....KKKKKKK.....",
    "......KDSDDK.....",
    "......KDSDDDK....",
    "......KDDSDDK....",
    "......KDDSDDK....",
    ".......KDSDDK....",
    ".......KDSDDDK...",
    ".......KDDSDDK...",
    ".......KDDSDDK...",
    "........KDSDDK...",
    "........KDSDDK...",
    "........KDDSDDK..",
    "........KDDSDDK..",
    "........KDDSDDK..",
    ".........KDSDDK..",
    ".........KDSDDK..",
    ".........KDDSDDK.",
    ".........KDDSDDK.",
    ".........KDDSDDK.",
    "..........KDSDDK.",
    "..........KDDSDDK",
    "..........KDDSDDK",
    "..........KDDSDDK",
    "...........KDDDDK",
    "...........KDDDDK",
    "...........KDDDDK",
    "............KKKK."
  ] };

  const truck = { x: -19, y: 6, rows: [
    "......................................KKK....",
    ".....................................KDDDK...",
    ".....................................KDDDK...",
    ".....................................KDDDK...",
    ".....KKKKK...KKKKKKKKKKKKKKKKKKKKKKKKKDDDK...",
    "...KKDDDDDKKKDDDDDDDDDDDDDDDDDDDDSDDDDDDDBK..",
    "..KBSSSBBBDDDDDDDDDDDDDDDDDDDDDDDSDDDDDDDBBK.",
    ".KBSSSSSBBDDDDDDDDDDDDDDDDDDDDDDDSDDDDDDDBBKK",
    ".KSSAAASSDDDDDDDDDDDDDDDDDDDDDDDDSDDDDDDDBBKK",
    "KBBSAAADDDDDDDDDDDDDDDDDDDDDKKKKDSDKKBBBBBKKK",
    "KBBBSSDDDDDDDDDKKKKKSSSSKKKK...KDSDKKKBBBKKK.",
    "KBBBBBBDDDDDDDK....KSSSSSSSSKKKSDDDBKKKKKKK..",
    "KKBBBBBBDDDDDDK.....KKKSSSSSSSSSASSBBKKKKK...",
    ".KBBBBBBDDDDDK.........KKKKSSSSSSSSBBKKKK....",
    ".KKBBBBBBDDDKK.............KKKBSSSSBBKK......",
    "..KKKDDDDDDKK...............KKKBBBBBKKK......",
    "...KKKKKKKKK.................KKKBBBKKK.......",
    "....KKKKKKK...................KKKKKKK........",
    "......KKK......................KKKKK.........",
    "................................KKK.........."
  ] };

  const forks = { x: -15, y: -3, rows: [
    ".......KKKKK.............................",
    "......KYYYGJK............................",
    ".....KYYYGGJHK...........................",
    "....KYYYYGGGJK...........................",
    "...KJYYYGGGGJHK..........................",
    "..KJYYYYGGGGJOK..........................",
    ".KJYYYYGGGGGJJHK.........................",
    "KJYYYYYGGGGGGJHK.........................",
    "KJYYYYHOOOOGGJJHKKKKKKKKKKKKKKKKKKKKKKK..",
    "KJYYYYHOOOOGGJJGGGGGGGGGGGGGGGGGGGGGGHHK.",
    ".KJYYGHOOOOGGGJGGGGGGGGGGGGGGGGGGGGGGOHK.",
    ".KJYYGHOOOOGGGJJOOOOOOOOOOOOOOOOOOOOOOOHK",
    ".KJYYYHHHHGGGGJJOOOOOOOOOOOOOOOOOOOOOOOHK",
    ".KJYYYGGGGGGGGJJHHHHHHHHHHHHHHHHHHHHHHHHK",
    "..KYYYGGGGGGGGGJJHHHHHHHHHHHKKKKKKKKKKKK.",
    "..KYYYGGGGGGGGIIIIIIIIIIIIIIIIIIGJK......",
    "..KJYYYGGGGGGGIIIIIIIIIIIIIIIIIIGGJK.....",
    "..KJYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGJK....",
    "..KJYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGJK....",
    "...KGGGGGGGGGGGGGGGGJJJJJJJJJJJJJJJJK....",
    "...KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK....",
    "...KJJJJJJJJJJJJJJJJKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKK....................."
  ] };

  const pump = { x: -18, y: 6, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KAAASSK..",
    ".KAWWAASSK.",
    "KDSAAASSSDK",
    "KDSSSSSSSDK",
    "KDDSSSSSDDK",
    ".KDDSSSDDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 33, 1, 1);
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
    const t = frame % 48;
    const pumpDown = pulse(t, 3, 16, 18, 26);
    const lift = Math.round(4 * pulse(t, 8, 20, 30, 42));
    paint(truck);
    tilt(grip, -12, 12, -.235 * pumpDown);
    paint(forks, 0, -lift);
    paint(pump);
    return canvas;
  };
})();
return palletjack_16bit;
},
function(){
const planetaryrover_16bit = (() => {
  // 惑星探査車　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    H: "#883b20", J: "#ad531d", O: "#d97a12", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", Q: "#104967", X: "#2dd1c5",
    a: "#1b2b61", c: "#198be8", d: "#55cdff"
  };

  const rover = { x: -23, y: -19, rows: [
    "..............................KKKKKKKK.......",
    "...KKK.......................KKKKKKKKKK......",
    "..KKKKK......................KKBCCBBBKK......",
    ".KKKRKKK.....................KKBCCBBBKK......",
    "KKKYYRKKK....................KKBCCBBBKK......",
    "KKRRRRRKK...................KKKBCCBBBKK......",
    "KKKRRRKKK..................KKKDBBBBBDKKK.....",
    ".KKKRAKKKKKKKKKKKKK........KKDWWWAAAADKK.....",
    "..KKAAKKKKKKKKKKKKKK.......KKDDBBBBBDDKK.....",
    "..KKAAKKKBBBBBBBBBKKK......KKKDDDDDDDKKK.....",
    "..KKAAKKBWWWWWAAAABKKK......KKKBCCBBBKK......",
    "..KKAAKDSSSSSSSSSSBDKK.......KKBCCBBBKK......",
    "..KKAAKDSSSSSSSSSSBDKKKKKKKKKKKBCCBBBKKKKK...",
    "..KKAAKDSSSSSSSSSSBDKKKKKKKKKKKBCCBBBKKKKKK..",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKJYIIIIIIIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGJKKK",
    "KKHOOIIIIIIIIIIIOOOOOOOOOOOOOOOOOOODDDDDDDHKK",
    "KKHOOOOOOOOOHOOOOOOOOOOOJOOOOOOOOOODXXXDDDHKK",
    "KKHOOOOOOOOOHOOOOOOOOOOOJOOOOOOOOOODXXXDDDHKK",
    "KKHOOOOOOOOOHOOOOOOOOOOOJOOOOOOOOOODDDDDDDHKK",
    "KKHOOOOOOOOOHOOOOOOOOOOOJOOOOOOOOOODDDDDDDHKK",
    "KKHJOOOOOOOOHOOSSSOOOOOOJOOOOOOOOOOOOOOOJJHKK",
    "KKKHJJJJJBBBBBAAASSBBBBBBBBBBBBBBJJJJJJJJHKKK",
    ".KKKHHHHBBBBBAWWAASSBBBBBBBBBBBBBBHHHHHHHKKK.",
    "..KKKKKKBBBBDSAAASSSDBBBBBBBBBBBBBKKKKKKKKK..",
    "...KKKKKBBBBDSSSSSSSDBBBBBBBBBBBBBKKKKKKKK...",
    "......KKKBBDDDSSSSSDDDDDDDDDDBBBBKKK.........",
    ".......KKKKCBDDSSSDDDDDDDDDDDKKKKKK..........",
    "......KKKCCBBBDDDDDSDDDDDDDDDKKKKK...........",
    "....KKKKCBBBBBKDDDSSSKKKKKKKKKK..............",
    "...KKKKCBBBBBKKKKSSSSKKKKKKKKK...............",
    "..KKKCCBBBBKKKKKKKSSSSKKK....................",
    "..KKCBBBBBKKKK..KKSSSSSKK....................",
    "..KKBBBBBKKK....KKKSSSSKKK...................",
    "..KKBBBKKKK......KKKSSSSKK...................",
    "..KKKKKKKK........KKSSSSKK...................",
    "...KKKKK..........KKKSSSKK...................",
    "...................KKKKKKK...................",
    "....................KKKKK...................."
  ] };

  const camera = { x: -3, y: -24, rows: [
    "...KKKKKKKKKKKKKKKKKKK...",
    "..KJJJJJJJJJJJJJJJJJJJK..",
    ".KJYYYDcccDDDDDDcccDGGJK.",
    "KHOOODdWWccDDDDdWWccDOJHK",
    "KHOODQdWWccQDDadWWccaDJHK",
    "KHOODQdddccQDDadddccaDJHK",
    "KHOODQQcccQQDDaacccaaDJHK",
    "KHOOODQQQQQDDDDaaaaaDOJHK",
    ".KOOOODQQQDDDDDDaaaDOOHK.",
    "..KHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKK..."
  ] };

  const tire = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKBBBKK....",
    "...KBBBBBBBK...",
    "..KBBBKKKBBBK..",
    ".KDBBKAAAKBBDK.",
    ".KBBKWWWAAKBBK.",
    "KDBKBWWWAABKBDK",
    "KDBKBWWWAABKBDK",
    "KDDKBBAAABBKDDK",
    ".KDBKBBBBBKBDK.",
    ".KDDBKBBBKBDDK.",
    "..KDDDKKKDDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  const mark = { x: -6, y: -5, rows: [
    "...S.....S...",
    "....S....S...",
    "....S...S....",
    ".............",
    ".............",
    "SSS.......SSS",
    ".............",
    ".............",
    "....S...S....",
    "....S....S...",
    "...S.....S..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const bump = pulse(t, 5, 15, 18, 29);
    const dy = -Math.round(4 * bump);
    stroke(5, 6, 17, 15 + dy, 6, "K");
    stroke(5, 6, 17, 15 + dy, 3, "S");
    stroke(6, 5, 17, 14 + dy, 1, "W");
    paint(rover, 0, Math.round(dy / 3));
    tilt(camera, 11, -17, .26 * pulse(t, 8, 18, 22, 36), 0, Math.round(dy / 3));
    for (const x of [-18, -1, 17]) {
      const y = x === 17 ? 15 + dy : 15;
      paint(tire, x, y);
      tilt(mark, 0, 0, t * Math.PI / 20, x, y);
    }
    return canvas;
  };
})();
return planetaryrover_16bit;
},
function(){
const glassprism_16bit = (() => {
  // 三角プリズム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", A: "#abc7ea", C: "#c8edffeb",
    W: "#ffffff", R: "#f33743", O: "#e67926", G: "#ffbf24",
    L: "#b1ed58", X: "#1adac3", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#9af8ffce", h: "#9556e7"
  };

  const prism = { x: -26, y: -22, rows: [
    "...................................KKK...............",
    ".................................KKKKKK..............",
    "...............................KKKKKBKK..............",
    ".............................KKKKKBBBKKK.............",
    "...........................KKKKKBBddBBKK.............",
    ".........................KKKKKBBWWWWBBKKK............",
    ".......................KKKKKBBWWWWWndBBKK............",
    ".....................KKKKKBBWWWWWnnndBBKKK...........",
    "...................KKKKKBddWWWWnnnnnndBBKK...........",
    ".................KKKKKBddWWWWnnnnnnnddBBKKK..........",
    "................KKKKBddWWWWnnnnnnndddddBBKK..........",
    "...............KKKAddWWWWnnnnnnndddddddBBKKK.........",
    "...............KKAbAWWWnnnnnnnddddddddddBBKK.........",
    "..............KKKAAbWnnnnnnnndddddddddddBBKKK........",
    "..............KKAACbAnnnnnndddddddddddddcBBKK........",
    ".............KKKACWCbdnnnddddddddddddddddBBKKK.......",
    ".............KKAACWCbAnddddddddddddddddddcBBKK.......",
    "............KKKAWWWnCbddddddddddddddddddddBBKK.......",
    "............KKAAWWWnCbAdddddddddddddddddddcBKKK......",
    "...........KKKAWWWnnnCbAdddddddddddddddddddBBKK......",
    "...........KKAAWWWnnnCAbdddddddddddddddddddcBKKK.....",
    "..........KKKAWWWWnnnnCbAdddddddddddddddddddBBKK.....",
    "..........KKAAWWWWnnnnCAbdddddddddddddddddddcBKKK....",
    ".........KKKAWnWWWnnnnnCbAddddddddddddddddcccBBKK....",
    ".........KKAAWWWWWnnnnnnCbddddddddddddddccccccBKKK...",
    "........KKKAWnWWWnnnnnnnCbAddddddddddcccccccccBBKK...",
    ".......KKKAAWWWWWnnnnnnnnCbAddddddcccccccccccccBKKK..",
    ".......KKAAWnWWWWnnnnnnnnCAbddddcccccccccccccccBBKK..",
    "......KKKAAWWWWWWnnnnnnnnnCbAdccccccccccccccccccBKKK.",
    "......KKAAWnWWWWnnnnnnnnnnCAbdccccccccccccccccccBBKK.",
    ".....KKKAAWWWWnnnnnnnnnnnnnCbAdccccccccccccccccccBKKK",
    ".....KKAAWnWnnnnnnnnnnnnnnnnCbddccccccccccccccccCBBKK",
    "....KKKAAWnnnnnnnnnnnnnnnnddCbAdccccccccccccccCCBBBKK",
    "....KKAAWnnnnnnnnnnnnndddddddCbddcccccccccccCCBBBBKKK",
    "...KKKAAWnnnnnnnnndddddddddddCAbddccccccccCCBBBBKKKK.",
    "...KKAAWnnnnnnddddddddddddddddCbAdccccccCCcBBBKKKKK..",
    "..KKKAACnnddddddddddddddddddddCAbddcccCCcBBBBKKKK....",
    "..KKAACndddddddddddddddddddddddCbAdcCCcBBBBKKKK......",
    ".KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCAbdCcBBBBKKKKK.......",
    ".KKAACCCWWWWWWWWWWWWWWWWWWWWWWWCCbABBBBBKKKK.........",
    "KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbBBBKKKK...........",
    "KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKKKK............",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................"
  ] };

  const light = { x: -13, y: 3, rows: [
    "WWGRRRRRRR.........",
    "WWWWGOORRRR........",
    ".WWWWWGGOOOR.......",
    "..hWWWLGGGGOOO.....",
    "...hhccXLLGGGOO....",
    "....hhhcXXLLGGG....",
    "......hhccXXLLG....",
    ".......hhhcXXXLL...",
    "........hhhhcXXX...",
    ".........hhhhcXXX..",
    "..........hhhhhcXX.",
    "............hhhhcX.",
    ".............hhhhh.",
    "..............hhhhh"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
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
    const t = frame % 48;
    paint(prism);
    const angle = pulse(t, 2, 16, 24, 43);
    if (angle > 0) {
      stretch(light, -12, 4, angle, angle);
      const x = Math.round(-8 + 10 * angle);
      stroke(x + 2, -8 - Math.round((x + 7) / 2), x + 6, -1 - Math.round((x + 7) / 2), 2, "W");
    }
    return canvas;
  };
})();
return glassprism_16bit;
},
function(){
const graduatedcylinder_16bit = (() => {
  // メスシリンダー　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const glass = { x: -15, y: -26, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKK......",
    "..KKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKSSSSSSSSSSSSSSSSSSSSKK.....",
    "..KKKWWWBBBBBBBBBBBBBWWSKK.....",
    "...KKSWWWWWAAAAAAAAAAAWSKK.....",
    "...KKKSSWWWWWWWWWWWWWWWSKK.....",
    "....KKSSSSSSSSSSSSSSSSSSKK.....",
    "....KKKSSSSSSSSSCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    ".....KKSCWWCCCCCCCCAAASSKK.....",
    "....KKKSCWWCCCCCCCCAAASSKKK....",
    "..KKKKBSCWWCSSSSSSSAAASSBKKKK..",
    ".KKKKBASCSSSSSSSSSSSSSSSABKKKK.",
    "KKKBAAASSSSSSSSSSSSSSSSSAAABKKK",
    "KKAAAAAASSSSSSSSSSSSSSSAAAAABKK",
    "KKBAAAWWWSSSSSSSSSSSSSAAAAABBKK",
    "KKBBBAAACCCCCCCCCCCCCCCAAABBBKK",
    "KKBBBBAACCCCCCCCCCCCCCCABBBBBKK",
    "KKKBBBBBAAAAAAAAAAAAAAABBBBBKKK",
    ".KKKKBBBBBBBBBBBBBBBBBBBBBKKKK.",
    "..KKKKKBBBBBBBBBBBBBBBBBKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKK......"
  ] };

  const marks = { x: -6, y: -18, rows: [
    "W............",
    "W............",
    "W........DDDD",
    "W............",
    "W............",
    "W.....DDDDDDD",
    "W............",
    "W............",
    "WC.......DDDD",
    "WC...........",
    "WC...........",
    "WC....DDDDDDD",
    "WC...........",
    "WC...........",
    "WC.......DDDD",
    "WC...........",
    "WC...........",
    "WC....DDDDDDD",
    "WC...........",
    "WC...........",
    "WC.......DDDD",
    "WC...........",
    "WC...........",
    "WC....DDDDDDD",
    "W............",
    "W............",
    "W........DDDD",
    "W............",
    "W............",
    "W.....DDDDDDD",
    "W............",
    "W............",
    "W........DDDD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 10) * pulse(t, 0, 7, 13, 34);
    paint(glass);
    for (let x = -6; x <= 6; x++) {
      const y = Math.round(-3 + wave * 2.1 * Math.sin(.43 * x + .22 * t));
      stroke(x, y, x, 16, 1, x > 3 ? "b" : "c");
      stroke(x, y, x, y + 2, 1, "d");
      dot(x, y, "n");
    }
    paint(marks);
    return canvas;
  };
})();
return graduatedcylinder_16bit;
},
function(){
const eyedropper_16bit = (() => {
  // スポイト　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const tube = { x: -24, y: -14, rows: [
    "..........................KKK..........",
    ".........................KKKKK.........",
    "........................KKKBKKK........",
    ".......................KKKABBKKK.......",
    "......................KKKAACBBKKK......",
    ".....................KKKAACCCBBKKK.....",
    "....................KKKAACWWCCBBKKK....",
    "...................KKKAACWWWCCABBKKK...",
    "..................KKKAACWWWCCCCABBKKK..",
    ".................KKKAACWWWCCCCCCABBKKK.",
    "................KKKAACWWWCCCCCCAAABBKKK",
    "................KKAACWWWCCCCCCAAAAABBKK",
    "...............KKKACWWWCCCCCCAAAAABBKKK",
    "..............KKKACWWWCCCCCCAAAAABBKKK.",
    ".............KKKACWWWCCCCCCCAAAABBKKK..",
    "............KKKACWWWCCCCCCCAAAABBKKK...",
    "...........KKKACWWWCCCCCCCAAAABBKKK....",
    "..........KKKACWWWCCCCCCCAAAABBKKK.....",
    ".........KKKACWWWCCCCCCCAAAABBKKK......",
    "........KKKACWWWCCCCCCCAAAABBKKK.......",
    ".......KKKACWWWCCCCCCCAAAABBKKK........",
    "......KKKACWWWCCCCCCCAAAABBKKK.........",
    "......KKAAWWWCCCCCCCAAAABBKKK..........",
    ".....KKKACWWCCCCCCCCAAABBKKK...........",
    "....KKKAACCCCCCCCCCAAABBKKK............",
    "....KKBACCCCCCCCCCAAABBKKK.............",
    "...KKKAACCCCCCCCCAAABBKKK..............",
    "...KKBACCCCCCCCCAAABBKKK...............",
    "..KKKAACCCCCCCSAAABBKKK................",
    ".KKKBACCCCCASSAABBBKKK.................",
    ".KKBAACCAASSAABBBBKKK..................",
    "KKKBACAASSAABBBBKKKK...................",
    "KKBACAASAABBBKKKKKK....................",
    "KKBBBAAABBBKKKKKK......................",
    "KKKBBBBBKKKKKK.........................",
    ".KKBBBKKKKKK...........................",
    ".KKBKKKKK..............................",
    ".KKKKKK................................",
    "..KKK.................................."
  ] };

  const fluid = { x: -18, y: -2, rows: [
    "................c......",
    "...............ccc.....",
    "..............cccdc....",
    ".............ccndddc...",
    "............ccndddddb..",
    "...........ccndddddbcc.",
    "...........cndddddbcccc",
    "..........cndddddbcccc.",
    ".........cndddddbcccc..",
    "........cndddddbccc....",
    ".......cndddddbccc.....",
    "......cndddddbccc......",
    ".....cndddddbcc........",
    "....cddddddbcc.........",
    "....dddddddcc..........",
    "...cddddddc............",
    "..cdddddcc.............",
    ".cddddcc...............",
    ".ddcc..................",
    "cc....................."
  ] };

  const bulb = { x: -3, y: -24, rows: [
    "..............KKKKKKK........",
    "............KKERRRRRMKKK.....",
    "..........KKERRRRRRRRRMMKK...",
    ".........KERRPPPPPRRRRRRMMK..",
    "........KERPPWWWWPPPRRRRRMK..",
    ".......KERPPPWWWWPPPPRRRRRMK.",
    ".......KEPPPPPPPPPPPPPRRRRMK.",
    "......KEERPPPPPPPPPPPRRRRRMK.",
    "......KERPPPPPPPPPPPRRRRRRRMK",
    ".....KEERPPRRPPPPPRRRRRRRRRMK",
    ".KKKKKEEPPPRRRRRRRRRRRRRRRRMK",
    "KEEMMMEEPPRRRRRRRRRRRRRRRREK.",
    "KEERRMEEERRRRRRRRRRRRRRRRREK.",
    "KMERRRMEERRRRRRRRRRRRRRRRREK.",
    "KMMERRRMEERRRRRRRRRRRRRRREK..",
    ".KMMERRRMEERRRRRRRRRRRRREEK..",
    "..KMMERRMMEEERRRRRRRRREEEK...",
    "...KMMEEEMMEEEERRRRREEEEEK...",
    "....KMMEEEMMEEEEEEEEEEEEK....",
    ".....KMMEEEMMEEEEEEEEEEK.....",
    "......KMMEEEMMEEEEEEEKK......",
    ".......KMMEEEMMEEEEKK........",
    "........KMMEEEMMMKK..........",
    ".........KMMEEEMMK...........",
    "..........KMMEEEMMK..........",
    "...........KMMEEEMMK.........",
    "............KMMEEMMK.........",
    ".............KMMMMMK.........",
    "..............KMMMMK.........",
    "...............KKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 40;
    const press = pulse(t, 2, 11, 17, 32);
    paint(tube);
    fluid.rows.forEach((row, j) => {
      const y = j + fluid.y;
      for (let i = 0; i < row.length; i++) {
        const x = fluid.x + i;
        const h = y - x - Math.round(press * 13);
        if (h >= 0 && row[i] !== ".") dot(x, y, h < 2 ? "d" : row[i]);
      }
    });
    stretch(bulb, 3, -4, 1 - .14 * press, 1 - .14 * press);
    if (t > 6 && t < 21) {
      const y = 22 + Math.max(0, t - 14);
      const r = t < 10 || t > 18 ? 1 : 2;
      disk(-22, y, r + 1, "a");
      disk(-22, y, r, "d");
      dot(-22, y - 1, "W");
    }
    return canvas;
  };
})();
return eyedropper_16bit;
},
function(){
const watermolecule_16bit = (() => {
  // 水分子　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d"
  };

  const oxygen = { x: -13, y: -20, rows: [
    "..........KKKKKKK..........",
    ".......KKKKKKKKKKKKK.......",
    "......KKKKKEEEEEKKKKK......",
    "....KKKKERRRRRRREEEKKK.....",
    "...KKKKRPPPPPRRRRREEKKK....",
    "...KKRPPPPPPPPPRRRRREKKK...",
    "..KKKPPPWWWPPPPPRRRREEKKK..",
    ".KKKRPPWWWWWPPPPRRRRREEKKK.",
    ".KKRRPWWWWWWWPPPRRRRRREMKK.",
    ".KKRRPPWWWWWPPPPRRRRRREEKK.",
    "KKKRRPWWWWWPPPPPRRRRRREEKKK",
    "KKMRRRWWPPPPPPPRRRRRRREEMKK",
    "KKMRRRWWPPPPPRRRRRRRRREEMKK",
    "KKMRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMRRPPRRRRRRRRRRRRRRREEMKK",
    "KKMERPPRRRRRRRRRRRRRREEEMKK",
    "KKKMERRRRRRRRRRRRRRREEEMKKK",
    ".KKMERRRRRRRRRRRRRRREPPMKK.",
    ".KKMMEERRRRRRRRRRRERRPPMKK.",
    ".KKKMMEEERRRRRRREEERRRMKKK.",
    "..KKKMMEEEEEEEEEEEERRRKKK..",
    "...KKKMMEEEEEEEEEEEMMKKK...",
    "....KKKMMMMEEEEEMMMMKKK....",
    ".....KKKMMMMMMMMMMMKKK.....",
    "......KKKKKMMMMMKKKKK......",
    ".......KKKKKKKKKKKKK.......",
    "..........KKKKKKK.........."
  ] };

  const hydrogen = { x: -8, y: -8, rows: [
    ".....KKKKKKK.....",
    "...KKKKKKKKKK....",
    "..KKKKSSSSSKKK...",
    ".KKKAWWWAAASKKK..",
    ".KKAWWWWWAAASKKK.",
    "KKKWWWWWWWAASSKK.",
    "KKAWWWWWWWAAASKKK",
    "KKAWWWWWWWAAASBKK",
    "KKAAWWWWWAAAASBKK",
    "KKBAAWWWAAAASSBKK",
    "KKKAAAAAAAACCCKKK",
    ".KKBAAAAAAACCCKK.",
    ".KKKBBSSSSSBBKKK.",
    "..KKKBBBBBBBKKK..",
    "...KKKKBBBKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const bend = Math.sin(t * Math.PI / 18);
    const x = Math.round(19 + bend * 1.3);
    const y = Math.round(8 - bend * 2.2);
    for (const sign of [-1, 1]) {
      stroke(0, -7, sign * x, y, 7, "K");
      stroke(0, -7, sign * x, y, 4, "B");
      stroke(0, -8, sign * x, y - 1, 2, "A");
    }
    paint(oxygen);
    paint(hydrogen, -x, y);
    paint(hydrogen, x, y);
    return canvas;
  };
})();
return watermolecule_16bit;
},
function(){
const resistor_16bit = (() => {
  // 抵抗器　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", j: "#512131", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
  };

  const part = { x: -26, y: -14, rows: [
    "............KKKKKKK................KKKKKK............",
    "...........KKKKKKKKK..............KKKKKKKK...........",
    "..........KKKJJjjjKKKKKKKKKKKKKKKKKKOOOJKKK..........",
    ".........KKKJTTHHHJKKKKKKKKKKKKKKKKJGGGTJKKK.........",
    "........KKKJTFFJJJFFHKKKHHHMMMHHHHFFYYYFTJKKK........",
    ".......KKKJTTFFJJJFFJDDDTTTRRRTTTJFFYYYFTTJKKK.......",
    ".......KKHTTIFFJJJFFIBBBFFFPPPFFFTFFYYYFITTHKK.......",
    ".......KKHTIIIIJJJIIIBBBFFFPPPFFFIIIYYYIIITHKK.......",
    ".....KKKKHTTIIIJJJIIIBBBIIIPPPIIITIIYYYIITTHKKKK.....",
    "....KKKKKHTTTIIHHHIITDDDIIIRRRIIITTIGGGITTTHKKKKK....",
    "...KKKCCCHTTTTIHHHITTDDDIIIRRRIIITTTGGGTTTTHSSDKKK...",
    "..KKKACCCHTTTTTHHHTTTDDDTTTRRRTTTTTTGGGTTTTHSSSDKKK..",
    ".KKKAAADDHTTTTTHHHTTTDDDTTTRRRTTTTTTGGGTTTTHDSSSDKKK.",
    "KKKAAADDKHTTTTTHHHTTTDDDTTTRRRTTTTTTGGGTTTTHKDSSSDKKK",
    "KKAAADDKKHJTTTTHHHTTJDDDTTTRRRTTTJTTGGGTTTJHKKDSAADKK",
    "KKAADDKKKHJJTTTHHHTJJDDDTTTRRRTTTJJTGGGTTJJHKKKDAADKK",
    "KKAADKKKKKHJJTTjjjJJTKKKTTTMMMTTTTJJOOOTJJHKKKKKAADKK",
    "KKAADKK.KKKHJJJjjjJHHKKKHHHMMMHHHHHJOOOJJHKKK.KKAADKK",
    "KKAADKK..KKKHJJjjjHHHKKKHHHMMMHHHHHHOOOJHKKK..KKAADKK",
    "KKAADKK...KKKHHjjjKKKKKKKKKKKKKKKKKKOOOHKKK...KKAADKK",
    "KKAADKK....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....KKAADKK",
    "KKAADKK.....KKKKKKK................KKKKKK.....KKAADKK",
    "KKAADKK.......................................KKAADKK",
    "KKDDDKK.......................................KKDDDKK",
    "KKKKKKK.......................................KKKKKKK",
    ".KKKKK.........................................KKKKK."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    paint(part);
    if (t < 6) span(-24, 6 - t, 2, "W");
    if (t >= 6 && t < 34) {
      const x = -19 + Math.floor((t - 6) * 1.48);
      const y = Math.abs(x) >= 17 ? -4 : Math.abs(x) >= 7 ? -9 : -7;
      span(x, y, 2, "W");
      if (x >= 9 && x <= 13) shine(11, -8, 2, "F");
    }
    if (t >= 34 && t < 40) span(22, t - 34, 2, "W");
    return canvas;
  };
})();
return resistor_16bit;
}
]);
