window.pixelBatch("2151-8bit",[
function(){
const shisoleaf_8bit = (() => {
  // シソ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#154a2b", n: "#1f7a38", u: "#48b030", l: "#9ed94b", y: "#d4f886"
  };

  // 先が右上に向くぎざぎざの大葉と扇状の葉脈
  const leaf = [
    "..............vv..",
    "...........vv.nnv.",
    ".........vvunnnunv",
    ".......vvnuunnnlv.",
    "......vnnunullnnv.",
    "....vvnunnuulnnvv.",
    "...vnnuluulllnnv..",
    "..vnululuullnnvv..",
    ".vnuuluuulllnnv...",
    ".vvnuuullulnnnv...",
    ".vnuuulylunnunv...",
    ".vvnulllnununvv...",
    "..vnuulyllnnnv....",
    "..vnulllnnnnvv....",
    "...vnllnnvvv......",
    "...vulnnv.........",
    "..vulvv...........",
    ".vnvv............."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let j = 0; j < leaf.length; j++) {
      const row = leaf[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const lift = i / (row.length - 1);
        const wave = Math.sin(phase) + 0.55 * Math.sin(i * 0.65 - phase * 2);
        const dy = Math.max(-1, Math.min(1, -Math.round(lift * wave * 0.9)));
        dot(2 + i, 2 + j + dy, ch);
      }
    }
    return canvas;
  };
})();
return shisoleaf_8bit;
},
function(){
const chives_8bit = (() => {
  // ニラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#124135", n: "#167341", u: "#43b746", l: "#9ee552",
    f: "#f5ebd0", w: "#fffef6", i: "#c9a675", j: "#8a4f2d"
  };

  // 奥・中・手前の弓なりのニラと白緑の根元
  const rear = [
    "..n.......uuu...",
    ".nvn....uuulnn..",
    ".nun...uuuvvv...",
    ".nun..uuvv......",
    ".nvnn.uuv.......",
    ".nvnn.uv........",
    "..nvnnnv........",
    "..nvnnv.........",
    "...nvnn.........",
    "...nvv..........",
    "....vv.........."
  ];

  const mid = [
    "....u...........",
    "...nun..........",
    "..nuuv..........",
    "..nunn....nnn...",
    "..nunv..nnllnn..",
    "..nunn.nnlnnnv..",
    "...nunnlnnv..v..",
    "...nunnlnv......",
    "....nunnv.......",
    "....nnnv........",
    ".....nv........."
  ];

  const front = [
    "......nn...uuu..",
    ".....nln..uuuln.",
    "....nlln.uuluuv.",
    "....nlnn.uulvv..",
    "...nnlnn.uuv....",
    "...nllnnuuv.....",
    "..nnlnnulu......",
    "..nllnllui......",
    "..nlwllwf.......",
    ".iifwffwi.......",
    ".iifwfffi.......",
    "..jjjjii........"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function bend(rows, x0, y0, phase, amp) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = y0 + j;
      const flex = Math.max(0, 17 - y) / 14;
      const dx = Math.round(flex * amp * Math.sin(phase));
      for (let i = 0; i < row.length; i++) dot(x0 + i + dx, y, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    bend(rear, 3, 2, a, 1.3);
    bend(mid, 3, 4, a - 1.3, 1.3);
    bend(front, 2, 8, a - 2.5, 1.2);
    return canvas;
  };
})();
return chives_8bit;
},
function(){
const radishsprouts_8bit = (() => {
  // かいわれ大根　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#124135", n: "#167341", u: "#43b746", l: "#b1ed58",
    w: "#fffef6", f: "#f2e4c4", s: "#a8988e", h: "#854c2e"
  };

  const stems = [
    { bx: 8,  tx: 5,  ty: 6,  p: 0,    leaf: "nu" },
    { bx: 9,  tx: 8,  ty: 4,  p: 0.8,  leaf: "lu" },
    { bx: 11, tx: 11, ty: 3,  p: 1.6,  leaf: "un" },
    { bx: 12, tx: 14, ty: 4,  p: 2.4,  leaf: "lu" },
    { bx: 13, tx: 16, ty: 7,  p: 3.2,  leaf: "un" },
    { bx: 10, tx: 10, ty: 8,  p: 4.0,  leaf: "ln" },
    { bx: 12, tx: 13, ty: 9,  p: 4.8,  leaf: "ul" }
  ];

  const roots = [
    "..ffffffff..",
    ".hffwwffsfh.",
    ".hhfsffsfhh.",
    "..h.hh.h.h.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
  }

  function drawSprout(sp, wave) {
    const dx = Math.round(wave * 1.1);
    const topX = sp.tx + dx;
    const h = 15 - sp.ty;
    for (let k = 0; k <= h; k++) {
      const u = k / h;
      const sx = Math.round(sp.bx + (topX - sp.bx) * u);
      const sy = 15 - k;
      dot(sx, sy, k < 2 ? "f" : "w");
      if (sx + 1 < 21) dot(sx + 1, sy, "s");
    }
    // ハート形の小さな双葉（波に合わせて向きがわずかに傾く）
    const c1 = sp.leaf[0], c2 = sp.leaf[1];
    const tilt = wave > 0.45 ? 1 : wave < -0.45 ? -1 : 0;
    dot(topX - 2, sp.ty - 1 + (tilt > 0 ? 1 : 0), c1);
    dot(topX - 1, sp.ty - 1, "l");
    dot(topX + 1, sp.ty - 1, c2);
    dot(topX + 2, sp.ty - 1 + (tilt < 0 ? 1 : 0), c1);
    dot(topX - 1, sp.ty, "n");
    dot(topX, sp.ty, "v");
    dot(topX + 1, sp.ty, "n");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    // 奥の茎から順に描く
    for (let i = 0; i < stems.length; i++) {
      const sp = stems[i];
      drawSprout(sp, Math.sin(a - 0.78 * i));
    }
    paint(roots, 5, 16);
    return canvas;
  };
})();
return radishsprouts_8bit;
},
function(){
const staranise_8bit = (() => {
  // 八角　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4e1f1f", h: "#7d321c", j: "#ab4c1e", o: "#d9711a",
    t: "#f59330", i: "#ffcf78", w: "#fff8d6"
  };

  // 八つの舟形のさやが星形につながる八角
  const pods = [
    "........tt.........",
    "........toj........",
    "..dd....jod....dd..",
    ".doid...johd..diod.",
    "..tjod..jhhd.dojt..",
    "..djohd.jhd.dhojd..",
    "...dhhdjhhhdjhhd...",
    "....dhddohddhhd....",
    "ttjhhddhooddhhjjott",
    "toohhhhdoodhhhhootj",
    "jddhhdddhhdddhhddhj",
    "...dhhddhhddhhdd...",
    "..dhojdjhhdjohjd...",
    ".doit..jhhd..tiod..",
    ".dijd..jood..dojd..",
    "..dd...johd...dd...",
    ".......jod.........",
    ".......hhd........."
  ];

  // 種の位置（中心(11,11)から8方向）
  const seeds = [
    [16, 11], [15, 15], [11, 16], [7, 15],
    [6, 11], [7, 7], [11, 6], [15, 7]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    for (let j = 0; j < pods.length; j++) {
      const row = pods[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 2 + j, row[i]);
    }
    const idx = Math.floor(t / 5) % 8;
    const peak = t % 5 === 2;
    const [sx, sy] = seeds[idx];
    dot(sx, sy, peak ? "w" : "i");
    if (peak) {
      dot(sx - 1, sy, "t");
      dot(sx + 1, sy, "o");
      dot(sx, sy - 1, "t");
      dot(sx, sy + 1, "o");
    } else {
      dot(sx + 1, sy, "o");
      dot(sx, sy + 1, "o");
    }
    return canvas;
  };
})();
return staranise_8bit;
},
function(){
const hazelnut_8bit = (() => {
  // ヘーゼルナッツ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#632519", h: "#8e3920", j: "#b2501e", o: "#d9711a",
    t: "#f59330", i: "#e8bd74", f: "#fff2c8"
  };

  // 先のとがった丸い殻と明るくざらついた丸いへそ
  const nut = [
    ".......o.......",
    "......ojh......",
    ".....oojhh.....",
    "...ooojojhhd...",
    "..oottojoojhd..",
    ".oottytoojohhd.",
    ".otttoojotojhd.",
    "otoottojtoohjhd",
    "ootooojtooojhdd",
    "oootototooohjdd",
    "ojotifffffitjdd",
    "hjtifffifffijdd",
    ".hifffijiffijd.",
    ".htiifiiiifihd.",
    "..htiiiiiiihd..",
    "...hhtiiithd...",
    ".....hhhhd....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const roll = pulse(t, 2, 15, 17, 30) - 0.32 * pulse(t, 29, 33, 34, 41);
    const angle = 0.24 * roll;
    const c = Math.cos(angle), s = Math.sin(angle);
    const dx = Math.round(roll);
    const dy = roll > 0.65 ? -1 : 0;
    const cx = 7, cy = 8;
    const w = nut[0].length, h = nut.length;
    for (let py = -10; py <= 10; py++) {
      for (let px = -9; px <= 9; px++) {
        const i = Math.round(c * px + s * py + cx);
        const j = Math.round(c * py - s * px + cy);
        if (i < 0 || i >= w || j < 0 || j >= h) continue;
        const ch = nut[j][i];
        if (ch !== ".") dot(10 + px + dx, 10 + py + dy, ch);
      }
    }
    return canvas;
  };
})();
return hazelnut_8bit;
},
function(){
const guava_8bit = (() => {
  // グアバ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#1c5432", n: "#43822f", u: "#8db925", h: "#823820",
    f: "#fff0c8", p: "#ff9ca8", r: "#d73c63", o: "#f26b4e",
    w: "#fffefa"
  };

  // 緑の皮・小さな花落ち・桃色の果肉と黄白色の種
  const fruit = [
    ".....hh.hh.....",
    "......hhh......",
    "....uuuuhvv....",
    "..uuufffffuvv..",
    ".uufppppppffvv.",
    ".ufppppprrpfuv.",
    "ufppwpprorrpfvv",
    "ufpppprfrprpfnv",
    "ufppprpforrpfnv",
    "ufpporpfprrpfnv",
    "nfppprporrrpfnv",
    ".nfppprfrrrfnv.",
    ".nvffpprrrffvv.",
    "..vvfuffffunv..",
    "...vvnnnnnvv...",
    ".....vvvvv....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    for (let j = 0; j < fruit.length; j++) {
      const row = fruit[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    const gloss = pulse(t, 4, 19, 21, 36);
    if (gloss > 0) {
      const s = Math.round(gloss * 3);
      if (s >= 1) {
        dot(8 - s, 9 - s, "w");
        dot(11 + s, 11 + s, "w");
      }
      if (s >= 2) {
        dot(9 - s, 8 - s, "f");
        dot(10 + s, 12 + s, "p");
      }
    }
    return canvas;
  };
})();
return guava_8bit;
},
function(){
const datefruit_8bit = (() => {
  // デーツ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#471c22", h: "#7b2f26", j: "#a4441c", o: "#d96d24",
    t: "#f59330", i: "#ffcf78", f: "#fff2c8"
  };

  // 縦長であめ色のナツメヤシの実（小さながくと縦じわ）
  const date = [
    ".....tt.tt...",
    "....tttitt...",
    "...hhjjttjh..",
    "..hooojjhhhd.",
    ".hooiiojjhhd.",
    ".hooiohtjhdd.",
    "hoottihtjhhdd",
    "hottjhtjjhhdd",
    "hotjjhtjjhhdd",
    "hojjojtjjhhdd",
    "hojoojtjjhhdd",
    "hdhoojojjhhdd",
    "hdhhjoojjhhdd",
    ".hdhjoojjhdd.",
    ".hdhjjjjhhdd.",
    "..hddhhhhdd..",
    "...ddddddd..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    for (let j = 0; j < date.length; j++) {
      const row = date[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 2 + j, row[i]);
    }
    // 蜜のようなつやがひだに沿ってゆっくり下がる
    if (t < 28) {
      const sy = 5 + Math.floor(t * 10 / 28);
      const sx = sy < 10 ? 9 : 8;
      dot(sx, sy, t > 7 && t < 18 ? "f" : "i");
      if (sy + 1 < 16) dot(sx, sy + 1, "t");
      if (sy - 1 > 4) dot(sx + 1, sy - 1, "o");
    }
    return canvas;
  };
})();
return datefruit_8bit;
},
function(){
const ginkgonut_8bit = (() => {
  // ぎんなん　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#165c34", n: "#4b942c", u: "#96b52e", l: "#d3e547",
    w: "#fffdf0", f: "#f5e2ba", t: "#d6ad74", j: "#9c6e44", h: "#6b4328"
  };

  // 黄緑のつやのある実と、片側で割れる乳白色の薄い殻
  const nut = [
    "...uuulnn..",
    "..ullwllun.",
    ".ullwllluun",
    ".ullllllunn",
    "uullllllunn",
    "uulllluuunn",
    "nuuuuuuunnn",
    ".nnnuuunnn.",
    "..nnvvvnn..",
    "...vvvvv..."
  ];

  const leftShell = [
    ".....j..",
    "...jft..",
    "..jfft..",
    ".jfwftt.",
    "jfwffttj",
    "jtwffttj",
    "jttffttj",
    "jttffttj",
    ".jttttt.",
    ".jhtttj.",
    "..jhhj..",
    "...jj..."
  ];

  const rightShell = [
    "....j...",
    "...tffj.",
    "..tfwfj.",
    "..tfwfj.",
    ".jfwftj.",
    ".jffftj.",
    ".jffttj.",
    ".jttttj.",
    ".jttthj.",
    "..jhhj..",
    "...jj..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const split = pulse(t, 3, 16, 21, 38);
    const open = split > 0.45 ? 1 : 0;
    paint(nut, 5, 3);
    if (split > 0.7) {
      dot(9, 4, "w");
      dot(10, 5, "w");
    }
    paint(leftShell, 3 - open, 7);
    paint(rightShell, 10 + open, 7);
    return canvas;
  };
})();
return ginkgonut_8bit;
},
function(){
const misopaste_8bit = (() => {
  // みそ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#472025", h: "#7e3823", j: "#9e411e", o: "#c75f1e",
    t: "#ec942d", i: "#ffd588", s: "#6e7aa3", b: "#a4b0cf"
  };

  // 低く丸い木の仕込み桶と山形に詰まった赤茶のみそ（粗い粒とくぼみ）
  const tub = [
    "......oojoo......",
    "....oootoiooo....",
    "...oottjiohhjo...",
    "..ootjjoohhhjjo..",
    ".otiojhjooohjito.",
    ".oijjhjjooojjjto.",
    "otijjhjtooojjjtto",
    "hhttiiijjjjjitthh",
    "hhhhotthhhhhoohhh",
    ".hhsoottoooooshh.",
    ".dsbdootttoodbsd.",
    ".ddssdooooossddd.",
    "..ddddsssssdddd..",
    "..hhottdddootth..",
    "...hhhjjjjjhhh...",
    ".....hhhhhhh....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    for (let j = 0; j < tub.length; j++) {
      const row = tub[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 2 + j, row[i]);
    }
    const sheen = pulse(t, 1, 16, 19, 38);
    if (sheen > 0) {
      const sx = 6 + Math.round(sheen * 7);
      dot(sx, 7, "i");
      dot(sx + 1, 7, "t");
      dot(sx - 1, 7, "o");
      if (sheen > 0.4) dot(14 - sx, 8, "t");
    }
    return canvas;
  };
})();
return misopaste_8bit;
},
function(){
const pickledradish_8bit = (() => {
  // たくあん　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#b2501e", o: "#ed9908", g: "#ffcc19", y: "#ffe647",
    i: "#fff589", f: "#fff2c8"
  };

  // 鮮やかな黄色の半月形のたくあん（繊維と縁のしわ）
  const slice = [
    ".ggifffiiiiiiiiig.",
    "ggyyyyyyyyyyyyyygg",
    "ggyyffyygyygyyyygo",
    "gogyyggygyyygyggoo",
    "ojogggyygyyggygooj",
    ".ojoggggyyygggooj.",
    ".ojjooggggggoojjo.",
    "..ojjoooggooojjo..",
    "...jjjoooooojjj...",
    ".....jjjjjjjj....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const spring = pulse(t, 4, 13, 15, 21) - 0.55 * pulse(t, 21, 24, 25, 32);
    const w = slice[0].length;
    for (let j = 0; j < slice.length; j++) {
      const row = slice[j];
      for (let i = 0; i < w; i++) {
        const dx = i - (w - 1) / 2;
        const dy = Math.round((1 - (dx * dx) / 68) * spring * 1.4);
        dot(1 + i, 6 + j + dy, row[i]);
      }
    }
    return canvas;
  };
})();
return pickledradish_8bit;
}
]);
