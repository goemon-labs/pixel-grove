window.pixelBatch("1541-8bit",[
function(){
const projector_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", C: "#daefff", D: "#302d4f", A: "#abc7ea",
    B: "#485184", b: "#1552af", c: "#148cef", a: "#15295e",
    d: "#4dcfff", n: "#a6f2ff"
  };
  const shell = [
    "..WWWWWWWWWWWWW..",
    ".WCCCCCCCCCCCCCW.",
    "WCCCCCCCCCCCCCCCW",
    "WWWWWWWWWWDDDWWWW",
    "CCDDDDDCCDDDDDCCC",
    "CCAAAAACDDDDDDDCC",
    "CCDDDDDCDDDDDDDCC",
    "CCAAAAACDDDDDDDCC",
    "CCCCCCCCCDDDDDCCC",
    ".AAAAAAAAADDDAAA.",
    "..BB.........BB.."
  ];
  const glass = [
    ".bbb.",
    "bWcba",
    "bcbaa",
    "baaca",
    ".aaa."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const focus = pulse(t, 4, 20, 27, 42);
    paint(shell, 0, 3);
    for (let i = 0; i < 4; i++) {
      const ridge = (i + Math.round(3 * focus)) % 3 === 0;
      dot(9 + i, 3, ridge ? "W" : "A");
      dot(9 + i, 4, ridge ? "A" : "B");
    }
    paint(glass, 9, 7);
    if (focus) {
      disc(11, 9, Math.round(2 * focus), focus > .45 ? "d" : "c");
      disc(11, 9, Math.round(focus), focus > .75 ? "n" : "d");
      if (focus > .75) spark(11, 9);
      dot(12, 10, "W");
    }
    return canvas;
  };
})();
return projector_8bit;
},
function(){
const intercom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", D: "#35314e", a: "#1b2b61",
    R: "#f33743", W: "#fffefb", c: "#198be8", X: "#2dd1c5",
    Z: "#098d9d", B: "#505478", z: "#9dffeb"
  };
  const shell = [
    ".CCCCCCCCC.",
    "ACDDDDDDDAA",
    "ACDDaaaDRAA",
    "ACDaWccaDAA",
    "ACDacccaDAA",
    "ACDDaaaDDAA",
    "ACAAAAAAACA",
    "ACADDDDDACA",
    "ACAAAAAAACA",
    "ACADDDDDACA",
    "ACAAAAAAACA",
    "ACADDDDDACA",
    "ACAAAAAAACA",
    "ACDDDDDDDAA",
    "ACDDDDDDDAA",
    "ACDDDDDDDAA",
    ".AAAAAAAAA."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tone = pulse(t, 8, 13, 24, 37);
    paint(shell, 3, 0);
    dot(5, 12, tone > .7 ? "X" : tone > .3 ? "Z" : "B", 7, 4);
    const down = Math.round(pulse(t, 4, 11, 14, 19));
    dot(6, 13 + down, "W", 5);
    dot(6, 14 + down, "C", 5);
    if (tone > .65) {
      dot(6, 12, "z", 5);
      dot(11, 2, "W");
    }
    return canvas;
  };
})();
return intercom_8bit;
},
function(){
const smokealarm_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", C: "#daefff", A: "#abc7ea", B: "#485184",
    D: "#302d4f", E: "#bd1734", R: "#f33743"
  };
  const alarm = [
    ".....WWWWWWW.....",
    "...WWWWWWWWWWW...",
    ".WWWWWWWWWWWWWWC.",
    "WWWWAAAAAAAAAWWWC",
    "WAABABABABABABAAC",
    "ABABABABABABABABA",
    "ABACCCCCCCCCCCABA",
    ".WWWWAAAAAAAWWWC.",
    ".WWWWABBBBBAWWWC.",
    "..WWWABBBBBAWWC..",
    "...WWWAAAAADEC...",
    "....CCCCCCCCC....",
    "......AAAAA......"
  ];
  const button = [
    ".CCC.",
    "CWWWC",
    ".AAA."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    paint(alarm, 0, 2);
    const press = pulse(t, 2, 9, 16, 23);
    paint(button, 6, 10 - Math.round(press));
    const flash = pulse(t, 7, 10, 13, 16) + pulse(t, 19, 22, 25, 28);
    if (flash > 0) {
      dot(11, 12, "R", 2);
      if (flash > .5) dot(12, 12, "W");
    }
    return canvas;
  };
})();
return smokealarm_8bit;
},
function(){
const securitycamera_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc7ea", C: "#daefff", B: "#485184", W: "#ffffff",
    D: "#302d4f", M: "#7a1536", d: "#4dcfff", a: "#15295e",
    b: "#1552af", R: "#f33743", Y: "#fff18b"
  };
  const mount = [
    ".A........",
    "ACB....AAB",
    "AAB...ACB.",
    "AAB..ACB..",
    "ACAAAAAB..",
    "AABBBBB...",
    "AAB.......",
    ".B........"
  ];
  const housing = [
    "..WWWWWWWWWWWWW",
    ".WWWWWWWWDDDDDW",
    ".CCCCCCCDBBBBDD",
    ".CCCCCCMDDdabbD",
    ".AAAAAAADDaaabD",
    "..AAAAAAADbbbD.",
    "...BBBBBBBDDD.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = .23 + .15 * Math.sin(t * Math.PI / 32);
    paint(mount, 0, 8);
    turn(housing, 7, 3, a, 8, 7);
    const lit = t >= 13 && t <= 39;
    dot(8, 7, lit ? "R" : "M");
    if (lit) dot(8, 6, "Y");
    return canvas;
  };
})();
return securitycamera_8bit;
},
function(){
const earbud_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", D: "#302d4f", B: "#485184", A: "#abc7ea",
    C: "#daefff", Y: "#fff18b", b: "#1552af", c: "#148cef"
  };
  const bud = [
    "...WWWW.........",
    ".WWWWWWWW..WWW..",
    "WWWDDWWWWBAWWWW.",
    "WWDDDCCWWBWWWCCA",
    "WCCCCCCCWBWCCDDC",
    "CCCCCCCAAACCCDDC",
    ".CCCCCCAABACCCA.",
    "..AAAAAAAC.AAA..",
    "..WWCAAA........",
    "..WWCCA.........",
    "..WWCCA.........",
    "..WWCCA.........",
    "..WWCCA.........",
    "..WWCCA.........",
    "..AAYYA.........",
    "...CCC.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const a = .105 * Math.sin(t * Math.PI / 25);
    const level = pulse(t, 5, 13, 16, 25) + pulse(t, 25, 29, 32, 37);
    const lean = Math.round(6 * a);
    bud.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i - (j > 10 ? lean : 0);
        const y = j + 1 + (i >= 10 ? lean : 0);
        dot(x, y, row[i]);
      }
    });
    dot(5, 8, level < .3 ? "b" : "c");
    if (level > .5) dot(5, 8, "W");
    return canvas;
  };
})();
return earbud_8bit;
},
function(){
const quadcopter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", C: "#daefff", A: "#abc7ea", R: "#f33743",
    B: "#485184", D: "#302d4f", L: "#b1ed58", a: "#15295e",
    c: "#148cef"
  };
  const craft = [
    "....WWWWW....",
    "...WWWWWWCW..",
    "AAAWAAAAAWWAA",
    "R...BBBBDD..L",
    "....B..BacB..",
    "...AAA.BaaB.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = Math.sin(t * Math.PI / 24);
    const lift = -Math.round(a * .8);
    function propeller(x, y, phase) {
      const angle = (t + phase) * Math.PI / 4;
      const u = Math.round(2.3 * Math.cos(angle)), v = Math.round(Math.sin(angle));
      line(x - u, y - v, x + u, y + v, "D");
      dot(x, y, "A");
      dot(x, y + 1, "B");
    }
    for (const side of [-1, 1]) {
      const x = 8 + side * 5;
      line(x, 4 + lift, 8, 8 + lift, "C");
      propeller(x, 4 + lift, side);
    }
    craft.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(2 + i, 7 + lift + j + Math.round((i - 6) * .1 * a), row[i]);
      }
    });
    for (const side of [-1, 1]) {
      propeller(8 + 6 * side, 7 + lift + Math.round(.59 * a) * side, side < 0 ? 0 : 1);
    }
    return canvas;
  };
})();
return quadcopter_8bit;
},
function(){
const satellite_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#148cef", b: "#1552af", a: "#15295e", G: "#ffbf24",
    W: "#ffffff", C: "#daefff", A: "#abc7ea", F: "#fff4d0",
    Y: "#fff18b", O: "#e67926", H: "#773520", B: "#485184",
    n: "#a6f2ff"
  };
  const panel = [
    "ccbcc",
    "bbabb",
    "ccbcc",
    "bbabb",
    "ccbcc",
    "bbabb"
  ];
  const craft = [
    ".......G",
    "..W...C.",
    ".WCW.W..",
    "..CWWW..",
    "..ACCCW.",
    "...AAA..",
    ".FYGG...",
    "GGGGGO..",
    "OHHOHO..",
    "GYGGGO..",
    "GGGGGO..",
    "GGGGGO..",
    ".BAAB...",
    "..AB....",
    ".GG.....",
    ".G......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = .126 * Math.sin(t * Math.PI / 28);
    const pos = Math.floor((t % 28) * .27);
    dot(4, 8, "B", 9);
    for (const side of [-1, 1]) {
      panel.forEach((row, j) => {
        for (let i = 0; i < 5; i++) {
          const x = side * (4 + i);
          const y = 5 + j + Math.round(a * x);
          dot(8 + x, y, i + Math.floor(j / 2) === pos ? "n" : row[i]);
        }
      });
    }
    bend(craft, 6, 0, j => (8 - j) * a);
    return canvas;
  };
})();
return satellite_8bit;
},
function(){
const audiocassette_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", D: "#35314e", F: "#ffedce", G: "#ffab27",
    O: "#ea5723", S: "#788eb7", A: "#abc4e5", j: "#512131",
    C: "#daeefe", W: "#fffefb"
  };
  const tape = [
    ".BBBBBBBBBBBBBBB.",
    "BDDDDDDDDDDDDDDDB",
    "BDFFFFFFFFFFFFFDB",
    "BDGGGGGGGGGGGGGDB",
    "BDGGGDDDDDDDGGGDB",
    "BDOOODSSSSSDOOODB",
    "BDOOODSSSSSDOOODB",
    "BDOOOOOOOOOOOOODB",
    "BDDDDDDDDDDDDDDDB",
    "BBBDDDDDDDDDDDBBB",
    "BABDDBDBBBDBDDBAB",
    ".BBBBBBBBBBBBBBB."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wind = pulse(t, 2, 34, 40, 62);
    paint(tape, 0, 2);
    for (const side of [-1, 1]) {
      const angle = Math.PI * (1.5 * wind + .035 * side);
      const cols = Math.round(1 + (wind - .5) * 2 * side);
      if (cols) dot(side < 0 ? 7 : 10 - cols, 7, "j", cols, 2);
      const x = 8 + side * 4;
      disc(x, 7, 2, "C");
      dot(x, 7, "D");
      for (let i = 0; i < 3; i++) {
        const a = angle + Math.PI * i * 2 / 3;
        dot(x + Math.round(1.5 * Math.cos(a)), 7 + Math.round(1.5 * Math.sin(a)), "B");
        dot(x - Math.round(1.5 * Math.cos(a)), 7 - Math.round(1.5 * Math.sin(a)), "W");
      }
    }
    return canvas;
  };
})();
return audiocassette_8bit;
},
function(){
const microchip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", D: "#302d4f", A: "#abc7ea", J: "#af5126",
    G: "#ffbf24", Y: "#fff18b", W: "#ffffff", X: "#1adac3"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    dot(2, 2, "B", 13, 13);
    dot(3, 3, "D", 11, 11);
    dot(4, 4, "A");
    dot(6, 6, "J", 5, 5);
    dot(6, 6, "G", 4, 4);
    dot(6, 6, "Y", 4);
    for (let i = 0; i < 7; i++) {
      const k = i * 2 + 2;
      const d = t - i * 2;
      for (const s of [-1, 1]) {
        dot(k, s > 0 ? 15 : 0, "A", 1, 2);
        dot(s > 0 ? 15 : 0, k, "A", 2, 1);
        if (d < 0 || d > 11) continue;
        const p = 8 - Math.round(Math.min(9, d) / 3);
        const color = d < 6 ? "W" : "X";
        dot(k, 8 + s * p, color);
        dot(8 + s * p, k, color);
      }
    }
    const level = pulse(t, 12, 22, 25, 33);
    if (level) {
      const r = Math.round(1.65 * level);
      dot(8 - r, 8 - r, "Y", 2 * r + 1, 2 * r + 1);
      if (level > .48) spark(7, 7);
    }
    return canvas;
  };
})();
return microchip_8bit;
},
function(){
const harddisk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", D: "#35314e", N: "#167341", G: "#ffc523",
    B: "#505478", W: "#fffefb", S: "#788eb7", C: "#daeefe"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    dot(3, 0, "A", 11, 17);
    dot(2, 1, "A", 13, 15);
    dot(3, 1, "D", 11, 15);
    dot(4, 13, "N", 5, 2);
    dot(5, 14, "G", 3);
    disc(8, 6, 5, "A");
    disc(8, 6, 1, "B");
    dot(8, 6, "W");
    const a = t * Math.PI / 15;
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const dist = x * x + y * y;
        if (dist < 4 || dist > 21) continue;
        const ray = Math.cos((Math.atan2(y, x) - a - .9) * 2);
        if (ray > .68 || ray < -.76) dot(x + 8, y + 6, ray < 0 ? "S" : ray > .95 ? "W" : "C");
      }
    }
    const seek = pulse(t, 6, 17, 22, 31) + .57 * pulse(t, 29, 36, 40, 54);
    const theta = -1.08 + .92 * seek;
    const x = 11 + Math.round(6 * Math.sin(theta)), y = 13 - Math.round(6 * Math.cos(theta));
    line(10, 13, x, y, "B", 2);
    line(11, 13, x, y, "C");
    dot(x, y, "G");
    disc(11, 13, 1, "A");
    dot(11, 13, "D");
    return canvas;
  };
})();
return harddisk_8bit;
}
]);
