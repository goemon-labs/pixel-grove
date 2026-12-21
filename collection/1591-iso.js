window.pixelBatch("1591-iso",[
function(){
const layerstack_iso = (() => {
  // レイヤー　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", Z: "#008695", X: "#16d9b2",
    d: "#40cdff", z: "#87ffe6", Q: "#10446e"
  };
  const back = { x: -30, y: -15, rows: [
    ".............................KKK.............................",
    "...........................KKcccKK...........................",
    ".........................KKcccccccKK.........................",
    ".......................KKcccCCcccbccKK.......................",
    ".....................KKcccCCCCccbbbbccKK.....................",
    "...................KKcccCCCCcccbbbbbbbccKK...................",
    ".................KKcccCCCCccccbbbbbbbbbbccKK.................",
    "...............KKcccCCCCccccbbbbbbbbbbbbbbccKK...............",
    ".............KKcccCCCCcccccbbbbbbbbbbbbbccccccKK.............",
    "...........KKcccCCCCccccccbbbbbbbbbbbbbccccccbccKK...........",
    ".........KKcccCCCCcccccccbbbbbbbbbbbbbccccccbbbbccKK.........",
    ".......KKcccCCCCcccccccbbbbbbbbbbbbbbcccccbbbbbbbbccKK.......",
    ".....KKcccCCCCccccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbccKK.....",
    "...KKccccccccccccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbbbbccKK...",
    ".KKcccccccccccccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbbbbbbbccKK.",
    "KbbcccccccccccccccbbbbbbbbbbbbbbcccccbbbbbbbbbbbbbbbbbbcccbbK",
    "KaabbccccccccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbbbbbbbcccbbaaK",
    "KaaaabbcccccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbbbbbbcccbbaaaaK",
    "KabaaaabbccccccbbbbbbbbbbbbbccccccbbbbbbbbbbbbbbbcccbbaaaaaaK",
    "KaabbaaaabbcccbbbbbbbbbbbbbcccccbbbbbbbbbbbbbbbcccbbaaaaaaaaK",
    "KaaaabbaaaabbcccbbbbbbbbbccccccbbbbbbbbbbbbbbcccbbaaaaaaaaaaK",
    ".KKaaaabbaaaabbcccbbbbbbccccccbbbbbbbbbbbbbcccbbaaaaaaaaaaKK.",
    "...KKaaaabbaaaabbcccbbbccccccbbbbbbbbbbbbcccbbaaaaaaaaaaKK...",
    ".....KKaaaabbaaaabbCCccccccbbbbbbbbbbbbcccbbaaaaaaaaaaKK.....",
    ".......KKaaaabbaaaaCCCCcccbbbbbbbbbbbcccbbaaaaaaaaaaKK.......",
    ".........KKaaaabbaaaaCCCccbbbbbbbbbcccbbaaaaaaaaaaKK.........",
    "...........KKaaaabbaCaaCbcccbbbbbcccbbaaaaaaaaaaKK...........",
    ".............KKaaaabbCCaabbcccbcccbbaaaaaaaaaaKK.............",
    "...............KKaaaabbCCaabbcccbbaaaaaaaaaaKK...............",
    ".................KKaaaabbCabbbbbaaaaaaaaaaKK.................",
    "...................KKaaaababbbbbaaaaaaaaKK...................",
    ".....................KKaaaabbbbbaaaaaaKK.....................",
    ".......................KKaabbbbbaaaaKK.......................",
    ".........................KKaabbbaaKK.........................",
    "...........................KKaaaKK...........................",
    ".............................KKK............................."
  ] };
  const middle = { x: -30, y: -15, rows: [
    ".............................KKK.............................",
    "...........................KKdddKK...........................",
    ".........................KKdddddddKK.........................",
    ".......................KKdddWWdddcddKK.......................",
    ".....................KKdddWWWWddccccddKK.....................",
    "...................KKdddWWWWdddcccccccddKK...................",
    ".................KKdddWWWWddddccccccccccddKK.................",
    "...............KKdddWWWWddddccccccccccccccddKK...............",
    ".............KKdddWWWWdddddcccccccccccccddddddKK.............",
    "...........KKdddWWWWddddddcccccccccccccddddddcddKK...........",
    ".........KKdddWWWWdddddddcccccccccccccddddddccccddKK.........",
    ".......KKdddWWWWdddddddccccccccccccccdddddccccccccddKK.......",
    ".....KKdddWWWWddddddddcccccccccccccddddddcccccccccccddKK.....",
    "...KKddddddddddddddddcccccccccccccddddddccccccccccccccddKK...",
    ".KKdddddddddddddddddcccccccccccccddddddcccccccccccccccccddKK.",
    "KccdddddddddddddddccccccccccccccdddddccccccccccccccccccdddccK",
    "KbbccddddddddddddcccccccccccccddddddcccccccccccccccccdddccaaK",
    "KbbbbccdddddddddcccccccccccccddddddccccccccccccccccdddccaaaaK",
    "KbcbbbbccddddddcccccccccccccddddddcccccccccccccccdddccaaaaaaK",
    "KbbccbbbbccdddcccccccccccccdddddcccccccccccccccdddccaaaaaaaaK",
    "KaabbccbbbbccdddcccccccccddddddccccccccccccccdddccaaaaabaaaaK",
    ".KKaabbccbbbbccdddccccccddddddcccccccccccccdddccaaaaabbaaaKK.",
    "...KKaabbccbbbbccdddcccddddddccccccccccccdddccaaaaabbaaaKK...",
    ".....KKaabbccbbbbccWWddddddccccccccccccdddccaaaaabbaaaKK.....",
    ".......KKaabbccbbbbWWWWdddcccccccccccdddccaaaaabbaaaKK.......",
    ".........KKaabbccbbbbWWWddcccccccccdddccaaaaabbaaaKK.........",
    "...........KKaabbccbWbbWcdddcccccdddccaaaaabbaaaKK...........",
    ".............KKaabbccWWbbccdddcdddccaaaaabbaaaKK.............",
    "...............KKaabbccWWbbccdddccaaaaabbaaaKK...............",
    ".................KKaabbccWbcccccaaaaabbaaaKK.................",
    "...................KKaabbcbcccccaaabbaaaKK...................",
    ".....................KKaabbcccccabbaaaKK.....................",
    ".......................KKaacccccbaaaKK.......................",
    ".........................KKaacccaaKK.........................",
    "...........................KKaaaKK...........................",
    ".............................KKK............................."
  ] };
  const top = { x: -30, y: -15, rows: [
    ".............................KKK.............................",
    "...........................KKzzzKK...........................",
    ".........................KKzzzzzzzKK.........................",
    ".......................KKzzzWWzzzXzzKK.......................",
    ".....................KKzzzWWWWzzXXXXzzKK.....................",
    "...................KKzzzWWWWzzzXXXXXXXzzKK...................",
    ".................KKzzzWWWWzzzzXXXXXXXXXXzzKK.................",
    "...............KKzzzWWWWzzzzXXXXXXXXXXXXXXzzKK...............",
    ".............KKzzzWWWWzzzzzXXXXXXXXXXXXXzzzzzzKK.............",
    "...........KKzzzWWWWzzzzzzXXXXXXXXXXXXXzzzzzzXzzKK...........",
    ".........KKzzzWWWWzzzzzzzXXXXXXXXXXXXXzzzzzzXXXXzzKK.........",
    ".......KKzzzWWWWzzzzzzzXXXXXXXXXXXXXXzzzzzXXXXXXXXzzKK.......",
    ".....KKzzzWWWWzzzzzzzzXXXXXXXXXXXXXzzzzzzXXXXXXXXXXXzzKK.....",
    "...KKzzzzzzzzzzzzzzzzXXXXXXXXXXXXXzzzzzzXXXXXXXXXXXXXXzzKK...",
    ".KKzzzzzzzzzzzzzzzzzXXXXXXXXXXXXXzzzzzzXXXXXXXXXXXXXXXXXzzKK.",
    "KZZzzzzzzzzzzzzzzzXXXXXXXXXXXXXXzzzzzXXXXXXXXXXXXXXXXXXzzzZZK",
    "KZZZZzzzzzzzzzzzzXXXXXXXXXXXXXzzzzzzXXXXXXXXXXXXXXXXXzzzZZQQK",
    "KZZZZZZzzzzzzzzzXXXXXXXXXXXXXzzzzzzXXXXXXXXXXXXXXXXzzzZZQQQQK",
    "KZXZZZZZZzzzzzzXXXXXXXXXXXXXzzzzzzXXXXXXXXXXXXXXXzzzZZQQQQQQK",
    "KZZXXZZZZZZzzzXXXXXXXXXXXXXzzzzzXXXXXXXXXXXXXXXzzzZZQQQQQQQQK",
    "KQQZZXXZZZZZZzzzXXXXXXXXXzzzzzzXXXXXXXXXXXXXXzzzZZQQQQQZQQQQK",
    ".KKQQZZXXZZZZZZzzzXXXXXXzzzzzzXXXXXXXXXXXXXzzzZZQQQQQZZQQQKK.",
    "...KKQQZZXXZZZZZZzzzXXXzzzzzzXXXXXXXXXXXXzzzZZQQQQQZZQQQKK...",
    ".....KKQQZZXXZZZZZZWWzzzzzzXXXXXXXXXXXXzzzZZQQQQQZZQQQKK.....",
    ".......KKQQZZXXZZZZWWWWzzzXXXXXXXXXXXzzzZZQQQQQZZQQQKK.......",
    ".........KKQQZZXXZZZZWWWzzXXXXXXXXXzzzZZQQQQQZZQQQKK.........",
    "...........KKQQZZXXZWZZWZzzzXXXXXzzzZZQQQQQZZQQQKK...........",
    ".............KKQQZZXXWWZZZZzzzXzzzZZQQQQQZZQQQKK.............",
    "...............KKQQZZXXWWZZZZzzzZZQQQQQZZQQQKK...............",
    ".................KKQQZZXXWZZZZZZQQQQQZZQQQKK.................",
    "...................KKQQZZXZZZZZZQQQZZQQQKK...................",
    ".....................KKQQZZZZZZZQZZQQQKK.....................",
    ".......................KKQQZZZZZZQQQKK.......................",
    ".........................KKQQZZZQQKK.........................",
    "...........................KKQQQKK...........................",
    ".............................KKK............................."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const extend=pulse(t,4,18,24,40);
    const distance=11+Math.round(3*extend);
    paint(back,0,distance);
    paint(middle);
    paint(top,0,-distance);
    if(t>24&&t<40){
      const x=(t-25)*2-14;
      const y=-distance-1;
      shine(x,y,t<29||t>36?1:2);
    }
    return canvas;
  };
})();
return layerstack_iso;
},
function(){
const externallink_iso = (() => {
  // 外部リンク　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", b: "#1252ba", a: "#12286e",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const box = { x: -29, y: -17, rows: [
    ".............KK...................................",
    "..........KKKaaKK.................................",
    "........KKaaaabbbKK...............................",
    ".......KaaabbbbbbbbK..............................",
    ".....KKaabbbbbbbbbnnK.............................",
    "....KaaabbbcccbnnnndK.............................",
    "...KaabbcccbbnnWWdndK.............................",
    "...KabccbbbbWWWdddndK.............................",
    "..KaacbbbbdWddddddndK.............................",
    ".KaabcbbbdWdddddddndK.............................",
    ".KabcbbbbWddddddddccK.............................",
    ".KabcbbbdddddddcccKK..............................",
    "KaacbbbdWdddddcccK................................",
    "KabbbbbdWdddddccK.................................",
    "KabbbbbWddddddcK..................................",
    "KabbbbnWddddddcK..................................",
    "KabbbbndddddddK...................................",
    "KabbbbndddddddK.........................KKKKKK....",
    "KabcbbndddddddK......................KKKaaaaaaKK..",
    "KabcbbndndddddK.....................KaaaaaaaaaaaK.",
    "KabcbbndndddddK....................KaaaaaaaaaaaabK",
    "KabcbbndndddddK....................KaaaaaaaaaccbbK",
    "KabcbbndndddddK....................KaaaaaacccddbbK",
    "KabcbbndndddddK....................KaaaaacdddccbbK",
    "KabcbbndndddddK...................KaaaaaaccccccbbK",
    "KabcbbndndddddK..................KaaaaaaaccccccbbK",
    "KabcbbndndddddK..................KaaaaaaaccccccbbK",
    "KabcbbndndddddK................KKaaaaaaacccccccbK.",
    "KabcbbndndddddK.............KKKaaaaaaaaccccccbcbK.",
    "KabcbbndndddddK..........KKKaaaaaaaaaaaccccccbcbK.",
    "KabcbbndndddddK.......KKKaaaaaaaaaaaaacccccccccbK.",
    "KabcbbndddddddK....KKKaaaaaaaaaaaaaaccccccccbccK..",
    "KabcbbddddddddK.KKKaaaaaaaaaaaaaacccccccccccbcK...",
    "KabcbbddddddddKKaaaaaaaaaaaaaaccccccccccccbbcK....",
    "KabbbbddddddddaaaaaaaaaaaaacccccccccccccccbbbK....",
    "KabbbbddddddddaaaaaaaaaacccccccccccccccbbbKKK.....",
    "KabbbbddddddddccaaaaaccccccddcccccccbbbbbbK.......",
    "KabbbbddddddcccccaccccccdddccccccbbbbbbKKK........",
    ".KbbbbddddcccccccccccdddccccccbbbbbbKKK...........",
    ".KabbbddddccccccccdddccccccbbbbbbKKK..............",
    ".KabbbdddddcdccdddccccccbbbbbbKKK.................",
    "..KbbbbdddcdcddccccccbbbbbbKKK....................",
    "...KbbbdddccccccccbaabbbKKK.......................",
    "....KKbdddcccccbaaabbKKK..........................",
    "......KKddcaaaaabbKKK.............................",
    "........KKbbKbbKKK................................",
    "..........KK.KK..................................."
  ] };
  const partOpen = { x: -29, y: -16, rows: [
    "..........KKKKKK..................................",
    "........KKaaaabbKK................................",
    ".......KaaabbbbbbbK...............................",
    ".....KKaabbbbbbbbbnK..............................",
    "....KaaabbbcccbnnndK..............................",
    "...KaabbcccbbnnWWndK..............................",
    "...KabccbbbbWWWddndK..............................",
    "..KaacbbbbdWdddddndK..............................",
    ".KaabcbbbdWddddddndK..............................",
    ".KabcbbbbWdddddddncK..............................",
    ".KabcbbbdddddddcccK...............................",
    "KaacbbbdWdddddcccK................................",
    "KabbbbbdWdddddccK.................................",
    "KabbbbbWddddddcK..................................",
    "KabbbbnWddddddcK..................................",
    "KabbbbndddddddK...................................",
    "KabbbbndddddddK...................................",
    "KabcbbndddddddK.........................KKKKKK....",
    "KabcbbndndddddK......................KKKaaaaaaKK..",
    "KabcbbndndddddK.....................KaaaaaaaaaaaK.",
    "KabcbbndndddddK....................KaaaaaaaaaaaabK",
    "KabcbbndndddddK....................KaaaaaaaaaccbbK",
    "KabcbbndndddddK....................KaaaaaacccddbbK",
    "KabcbbndndddddK...................KaaaaaacdddccbbK",
    "KabcbbndndddddK..................KaaaaaaaccccccbbK",
    "KabcbbndndddddK..................KaaaaaaaccccccbbK",
    "KabcbbndndddddK................KKaaaaaaacccccccbK.",
    "KabcbbndndddddK.............KKKaaaaaaaaccccccbcbK.",
    "KabcbbndndddddK..........KKKaaaaaaaaaaaccccccbcbK.",
    "KabcbbndndddddK.......KKKaaaaaaaaaaaaacccccccccbK.",
    "KabcbbndddddddK....KKKaaaaaaaaaaaaaaccccccccbccK..",
    "KabcbbddddddddK.KKKaaaaaaaaaaaaaacccccccccccbcK...",
    "KabcbbddddddddKKaaaaaaaaaaaaaaccccccccccccbbcK....",
    "KabbbbddddddddaaaaaaaaaaaaacccccccccccccccbbbK....",
    "KabbbbddddddddaaaaaaaaaacccccccccccccccbbbKKK.....",
    "KabbbbddddddddccaaaaaccccccddcccccccbbbbbbK.......",
    "KabbbbddddddcccccaccccccdddccccccbbbbbbKKK........",
    ".KbbbbddddcccccccccccdddccccccbbbbbbKKK...........",
    ".KabbbddddccccccccdddccccccbbbbbbKKK..............",
    ".KabbbdddddcdccdddccccccbbbbbbKKK.................",
    "..KbbbbdddcdcddccccccbbbbbbKKK....................",
    "...KbbbdddccccccccbaabbbKKK.......................",
    "....KKbdddcccccbaaabbKKK..........................",
    "......KKddcaaaaabbKKK.............................",
    "........KKbbKbbKKK................................",
    "..........KK.KK..................................."
  ] };
  const wide = { x: -29, y: -16, rows: [
    "..........KKK.....................................",
    "........KKaaaKK...................................",
    ".......KaaabbbbKK.................................",
    ".....KKaabbbbbbbbK................................",
    "....KaaabbbcccbnnnK...............................",
    "...KaabbcccbbnnWndK...............................",
    "...KabccbbbbWWWdndK...............................",
    "..KaacbbbbdWddddndK...............................",
    ".KaabcbbbdWdddddndK...............................",
    ".KabcbbbbWddddddndK...............................",
    ".KabcbbbdddddddcccK...............................",
    "KaacbbbdWdddddcccK................................",
    "KabbbbbdWdddddccK.................................",
    "KabbbbbWddddddcK..................................",
    "KabbbbnWddddddcK..................................",
    "KabbbbndddddddK...................................",
    "KabbbbndddddddK...................................",
    "KabcbbndddddddK...................................",
    "KabcbbndndddddK.........................KKKKKK....",
    "KabcbbndndddddK......................KKKaaaaaaKK..",
    "KabcbbndndddddK.....................KaaaaaaaaaaaK.",
    "KabcbbndndddddK....................KaaaaaaaaaaaabK",
    "KabcbbndndddddK....................KaaaaaaaaaccbbK",
    "KabcbbndndddddK...................KaaaaaaacccddbbK",
    "KabcbbndndddddK..................KaaaaaaacdddccbbK",
    "KabcbbndndddddK..................KaaaaaaaccccccbbK",
    "KabcbbndndddddK................KKaaaaaaacccccccbK.",
    "KabcbbndndddddK.............KKKaaaaaaaaccccccbcbK.",
    "KabcbbndndddddK..........KKKaaaaaaaaaaaccccccbcbK.",
    "KabcbbndndddddK.......KKKaaaaaaaaaaaaacccccccccbK.",
    "KabcbbndddddddK....KKKaaaaaaaaaaaaaaccccccccbccK..",
    "KabcbbddddddddK.KKKaaaaaaaaaaaaaacccccccccccbcK...",
    "KabcbbddddddddKKaaaaaaaaaaaaaaccccccccccccbbcK....",
    "KabbbbddddddddaaaaaaaaaaaaacccccccccccccccbbbK....",
    "KabbbbddddddddaaaaaaaaaacccccccccccccccbbbKKK.....",
    "KabbbbddddddddccaaaaaccccccddcccccccbbbbbbK.......",
    "KabbbbddddddcccccaccccccdddccccccbbbbbbKKK........",
    ".KbbbbddddcccccccccccdddccccccbbbbbbKKK...........",
    ".KabbbddddccccccccdddccccccbbbbbbKKK..............",
    ".KabbbdddddcdccdddccccccbbbbbbKKK.................",
    "..KbbbbdddcdcddccccccbbbbbbKKK....................",
    "...KbbbdddccccccccbaabbbKKK.......................",
    "....KKbdddcccccbaaabbKKK..........................",
    "......KKddcaaaaabbKKK.............................",
    "........KKbbKbbKKK................................",
    "..........KK.KK..................................."
  ] };
  const arrow = { x: -12, y: -29, rows: [
    "............................KK.....",
    ".........................KKKaaKK...",
    "......................KKKaanncccKK.",
    "...................KKKaannncccccddK",
    "................KKKaannncccccWWddcK",
    ".............KKKaannncccccWWWddddcK",
    "..........KKKannnncccccWWWdddddnccK",
    ".......KKKannnccccccbWWddddddddnccK",
    ".....KKannnccccccbWWWdddddddddcnccK",
    "....KannccccccbWWWddddddddddddcnccK",
    "....KacccccbWWWddddddddddddddccnccK",
    "....KacccbWWddddddddddddddddcccnccK",
    "....KacccbdddddddddddddddddccccnccK",
    "....KacccbdddddddddddddddddccccnccK",
    "....KacccbddddddddddddddddcccccnccK",
    "....KabbcbdddddddddnnddddccccccnccK",
    "....KabbbbddddddnnnnddddcccccccnccK",
    "....KabbbbddnnnnbbndddddcccccccnccK",
    ".....KbbbbnnbbbbbndddddcccbccccnccK",
    "......KKbbbabbbbbnddddcccbbccccnccK",
    "........KaabbbbbnddddcccbbbccccnccK",
    "........KabbbbbnddddccccbbbcccccccK",
    ".......KaabbbbnddddccccbbbbcccccccK",
    "......KaabbbbndddddcccbbbbbcccccccK",
    ".....KaabbbbndddddcccbbbbbbcccccccK",
    "....KaabbbbbnWdddcccbbabbbbcccccbbK",
    "....KabbbbbnWdddccccbKabbbbccbbbbbK",
    "...KaabbbbnWdddccccbK.KbbbbbbbbbKK.",
    "..KaabbbbnWddddcccbK...KKbbbKKKK...",
    ".KaabbbbndWdddcccbbK.....KKK.......",
    ".KabbbbndWdddcccbbK................",
    "KaabbbbnWdddccccbK.................",
    "KabbbbnWdddccccbK..................",
    "KbbbbnWdddccccbK...................",
    ".KbbndddddcccbK....................",
    "..KbbddddcccbK.....................",
    "...KbbcdccccbK.....................",
    "....KbbbcccbK......................",
    ".....KbbbcbK.......................",
    "......KKbbK........................",
    "........KK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 43, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const push=pulse(t,2,15,18,31);
    const step=2+Math.round(push*4);
    const gap=Math.round(2*push);
    paint([box,partOpen,wide][gap]);
    paint(arrow,step,-step);
    return canvas;
  };
})();
return externallink_iso;
},
function(){
const database_iso = (() => {
  // データベース　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#738ec5", C: "#def3ff",
    W: "#ffffff", b: "#1252ba", a: "#12286e", c: "#108cf1",
    Z: "#008695", X: "#16d9b2", d: "#40cdff", n: "#9af4ff"
  };
  const cylinder = { x: -26, y: -20, rows: [
    "....................KKKKKKKKKKKKK....................",
    "..............KKKKKKdddddddddddddKKKKKK..............",
    "...........KKKdddddddddddddddddddddddddKKK...........",
    "........KKKdddddddddcccccccccccccdddddddddKKK........",
    "......KKdddddddcccccccccccccccccccccccdddddddKK......",
    ".....KddddddcccccccccccccccccccccccccccccddddddK.....",
    "....KddddcccccccccccccccccccccccccccccccccccddddK....",
    "...KdddcccccccccccccccccccccccccccccccccccccccdddK...",
    "..KdddcccccccccccccccccccccccccccccccccccccccccdddK..",
    ".KdddcccccccccccccccccccccccccccccccccccccccccccdddK.",
    ".KdddcccccccccccccccccccccccccccccccccccccccccccdddK.",
    "KdddcccccccccccccccccccccccccccccccccccccccccccccdddK",
    "KdddcccccccccccccccccccccccccccccccccccccccccccccdddK",
    "KdddcccccccccccccccccccccccccccccccccccccccccccccdddK",
    "KbdddcccccccccccccccccccccccccccccccccccccccccccdddbK",
    "KbdddcccccccccccccccccccccccccccccccccccccccccccdddaK",
    "KbbdddcccccccccccccccccccccccccccccccccccccccccdddbbK",
    "KbbbdddcccccccccccccccccccccccccccccccccccccccdCdbbaK",
    "KbbbbddddcccccccccccccccccccccccccccccccccccdCCdbbaaK",
    "KbbbbbddCCddcccccccccccccccccccccccccccccddCCddbbaaaK",
    "KbbbcbcbddCCdddcccccccccccccccccccccccddddCddbbbaaaaK",
    "KbbbccbbdbbdCCCCddddcccccccccccccdddddddddbbbbbaaaaaK",
    "KbbbcccdbbbbbbddCCCddddddddddddddddddddbbbbbbbbaaaaaK",
    "KbbbcccddnnbbbbbbbbbdddddddddddddbbbbbbbbbbbbbbaaaaaK",
    "KbbbcccddnnndddbbbbbcbbbbbbbbbbbcbbbbbbaaabbbbbaaaaaK",
    "KdbbcccddnnndddcccccbbbbbbbbbbbbbcbbbbaKKKabbbbaaaabK",
    "KbdbcccddnnndddcccccccccccccccccccbbbaKKKKKabbbaaabaK",
    "KbbdcccddnnndddcccccccccccccccccccbbbaKKKKKabbbaabaaK",
    ".KbbdccddnnndddcccccccccccccccccccbbbaKKKKKabbbabaaK.",
    "..KbbdcddnnndddcccccccccccccccccccbbbSaKKKaSbbbbaaK..",
    "...KbbdddnnndddcccccccccccccccccccbbbbSaaaSbbbbaaK...",
    "....KbbbdddndddcccccccccccccccccccbbbbbSSSbbbaaaK....",
    ".....KbbbbbdddccccccccccccccccccccbbbbbbbbaaaaaK.....",
    "......KKbbbbbbbccccccccccccccccccccbbbaaaaaaaKK......",
    "........KKKbbbbbbbbbcccccccccccccbbbbaaaaaKKK........",
    "...........KKKKbbbbbbbbbbbbbbbbbbbbbbaKKKK...........",
    "...............KKKKKbbbbbbbbbbbbbKKKKK...............",
    "....................KKKKKKKKKKKKK...................."
  ] };
  const lid = { x: -26, y: -21, rows: [
    ".....................KKKKKKKKKKK.....................",
    "...............KKKKKKnnnnnnnnnnnKKKKKK...............",
    "............KKKnnnnnnCCCCCCCCCCCnnnnnnKKK............",
    ".........KKKnnnCCCWWWWWWWWWWWWWCCCCCCCnnnKKK.........",
    ".......KKnnnCCCWWWWWWWWWWWWWWWCCCCWWCCCCCnnnKK.......",
    ".....KKnnCCCWWWWWWWWWWWWWWWWWCCCCWWCCCCCCCCCnnKK.....",
    "....KnnnCCWWWWWWWWWWWWWWWWWWCCCCWWCCCCCCCCCCCnnnK....",
    "...KnnCCWWWWWWWWWWWWWWWWWWCCCCWWWCCCCCCCCCCCCCCnnK...",
    "..KnnCCWWWWWWWWWWWWWWWWWWCCCCWWWCCCCCCCCCCCCCCCCnnK..",
    ".KnnnCCWWWWWWWWWWWWWWWWWCCCCWWWCCCCCCCCCCCCCCCCCnnnK.",
    ".KnnCCCCCCCCCCCWWWWWWWWCCCCWWWCCCCCCCCCCCCCCCCCCCnnK.",
    "KdnnCCCCCCCCCCWWWWWWWWCCCCWWCCCCCCCCCCCCCCCCCCCCCnndK",
    "KdnnCCCCCCCCWWWWWWWWWCCCCWWCCCCCCCCCCCCCCCCCCCCCCnndK",
    "KdnnnCCCCCCWWWWWWWWCCCCWWWCCCCCCCCCCCCCCCCCCCCCCnnndK",
    "KdnnnWCCCCWWWWWWWWCCCCWWWCCCCCCCCCCCCCCCCCCCCCCCnnndK",
    "KdnnnnWWCCCCCWWWWCCCCWWWCCCCCCCCCCCCCCCCCCCCCCCnnnndK",
    "KcdnnnnnWWWCCCCCCCCCWWWCCCCCCCCCCCCCCCCCCCCCCnnnCndcK",
    ".KcdnnnnnCCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCnnCCndcK.",
    "..KcdnnnnnnnCWWWWCCCCCCCCCCCCCCCCCCCCCCCCnnndCnndcK..",
    "...KcddnnnnnnnnCCWWWCCCCCCCCCCCCCCCCCCnnnnddnnddcK...",
    "....KcdddnnnnnnnnnnnnCCCCCCCCCCCnnnnnnddddnndddcK....",
    ".....KccddddnnnnnnnnnnnnnnnnnnnnnnddddnnnddddccK.....",
    "......KKcccddddnnnnnnnnnnnnnnnnnnnnnnnddddcccKK......",
    "........KKKcccdddddddnnnnnnnnnnndddddddcccKKK........",
    "...........KKKccccccdddddddddddddccccccKKK...........",
    "..............KKKKKcccccccccccccccKKKKK..............",
    "...................KKKKKKKKKKKKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 43, 1, 1);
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
    const t = frame % 56;
    const open=Math.round(3*pulse(t,7,17,26,40));
    for(let level=0;level<3;level++){
      const y=(1-level)*12-(level===2?open:0);
      paint(cylinder,0,y);
      if(level===2)paint(lid,0,y+1);
      const flash=pulse(t,level*7+2,level*7+7,level*7+13,level*7+20);
      disc(flash>.57?"X":flash>0?"Z":"B",14,y+7,2);
      if(flash>.64)dot(14,y+7,"W");
    }
    return canvas;
  };
})();
return database_iso;
},
function(){
const seekbar_iso = (() => {
  // 再生位置の変更　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const track = { x: -32, y: -21, rows: [
    "......................................................KKK........",
    "...................................................KKKBBBKKK.....",
    ".................................................KKBBSSSSSBBK....",
    "...............................................KKBBSAaDDDaSSBK...",
    ".............................................KKBBSAADDDDDDDSSBK..",
    "...........................................KKBBSAADDDaaaaaDDSSBK.",
    ".........................................KKBBSAADDDaaaaaaaaDaSBK.",
    ".......................................KKBBSAADDDaaaaaaaaaaaDaSK.",
    ".....................................KKBBSAADDDaaaaaaaaaaaaaDaSBK",
    "...................................KKBBSAADDDaaaaaaaaaaaaaaaDaSBK",
    ".................................KKBBSAADDDaaaaaaaaaaaaaaaaaaaSBK",
    "...............................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaSDK",
    ".............................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "...........................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaSSBDK",
    ".........................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaSSBDDK",
    ".......................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaSSBDDK.",
    ".....................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBDDDK.",
    "...................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDK.",
    ".................KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDDK..",
    "...............KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDDDK...",
    ".............KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDDDDK....",
    "...........KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDDDDDK.....",
    ".........KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDDDDDKK......",
    ".......KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBDDDDDDDDKK........",
    ".....KKBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBDDDDDDKK..........",
    "....KBBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBDDDDKK............",
    "...KBSAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK..............",
    "..KBSSDDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK................",
    ".KBSSDDaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK..................",
    ".KBSaDaaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK....................",
    ".KSaDaaaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK......................",
    "KBSaDaaaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK........................",
    "KBSaDaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK..........................",
    "KBSaaaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK............................",
    "KBSaaaaaaaaaaaaaaaaaaSSBBBBBBBBDDKK..............................",
    "KBBSaaaaaaaaaaaaaaaSSBBBBBBBBDDKK................................",
    "KBBSSaaaaaaaaaaaaSSBBBBBBBBDDKK..................................",
    "KDBBSSaaaaaaaaaSSBBBBBBBBDDKK....................................",
    ".KBBBSSaaaaaaSSBBBBBBBBDDKK......................................",
    ".KBBBBBSSSSSSBBBBBBBBDDKK........................................",
    ".KDBBBBBBBBBBBBBBBBDDKK..........................................",
    "..KDBBBBBBBBBBBBBDDKK............................................",
    "...KDBBBBBBBBBBDDKK..............................................",
    "....KDDDBBBBDDDKK................................................",
    ".....KKKDDDDKKK..................................................",
    "........KKKK....................................................."
  ] };
  const played = { x: -28, y: 6, rows: [
    "...dnnnd...",
    "..nnddddd..",
    ".ndddddddd.",
    "cdddddddddc",
    "cdddddddddc",
    "ccdddddddcc",
    "bccdddddccb",
    "bbcccccccbb",
    ".bbcccccbb.",
    "..bbbbbbb..",
    "...bbbbb..."
  ] };
  const thumb = { x: -15, y: -17, rows: [
    "..........KKKKKKKKKKK..........",
    ".......KKKWWWWWWWWWWWKKK.......",
    ".....KKWWWWWWWWWWWWWWWWWKK.....",
    "....KWWWWWWWCCCWWWWWWWWWWWK....",
    "...KWWWWWCCCWWWWWWWWWWWWWWWK...",
    "..KWWWWWCWWWWWWWWWWWWWWWWWWWK..",
    ".KWWWWCCWWWWWWWWWWWWWWWWWWWWWK.",
    "KWWWWCWWWWWWWWWWWWWWWWWWWWWWWWK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWCCWK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWCCWK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWCCWWK",
    "KWWWWWWWWWWWWWWWWWWWWWWWCCCCWWK",
    "KWWWWWWWWWWWWWWWWWWWWWWCCCCCWWK",
    "KCWWWWWWWWWWWWWWWWWWCCCCCCCWWCK",
    "KCCWWWWWWWWWWWWCCCCCCCCCCCWWCCK",
    "KACCWWWWWWWWWWWWCCCCCCCCWWWCCAK",
    "KAAWCWWWWWWWWWWWWWWWWWWWWWCCAAK",
    "KSAAWWCWWWWWWWWWWWWWWWWWCCCAADK",
    "KSSAAAWWCCWWWWWWWWWWWCCCCCAADDK",
    "KSSAAAAAWWCCCCCCCCCCCCCCAAABDDK",
    "KBSAAAAAAAAAAAAAAACCCAAAAABBDDK",
    "KBSACAAAAAAAAAAAAAAAAAAASBBBDDK",
    ".KBAACCAAAAAAAAAAAAAASSSSBBBDK.",
    ".KBSAAACCAAAAAAAAAAASSSSSBBDDK.",
    "..KSSAAAAAAAAAAAAAAASSSSSBDDK..",
    "...KSSSAAAAAAAAAAAAASSSSBDDK...",
    "....KSSSSSAAAAAAAAAASBBBBDK....",
    ".....KKSSSSSSSSSSSSSBBBBKK.....",
    ".......KKKSSSSSSSSSSBKKK.......",
    "..........KKKKKKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
    const t = frame % 58;
    const travel=pulse(t,6,23,28,50);
    const x=-6+Math.round(18*travel);
    const lift=Math.round(2*pulse(t,1,6,34,46));
    paint(track);
    paint(played);
    for(let i=-23;i<=x;i++){
      const y=11-Math.round((i+23)/2);
      line("b",i,y-5,i,y+5);
      line("c",i,y-5,i,y+3);
      line("d",i,y-5,i,y+1);
      dot(i,y-4,"n");
    }
    paint(thumb,x,11-Math.round((x+23)/2)-lift);
    return canvas;
  };
})();
return seekbar_iso;
},
function(){
const resizecursor_iso = (() => {
  // サイズ変更カーソル　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#768ec6", A: "#accafa",
    C: "#def3ff", W: "#ffffff"
  };
  const compact = { x: -28, y: -22, rows: [
    "...........................................KKKKKKKKKKKKK..",
    ".............................KKKKKKKKKKKKKKWWWWWWWWWWWCCK.",
    "............................KWWWWWWWWWWWWWWWWWWWWWWWWWCCK.",
    "............................KAWWWWWWWWWWWWWWWWWWWWWCCWCSK.",
    "............................KAAWWWWWWWWWWWWWWWWWWWCWWCCSSK",
    ".............................KAWWWWWWWWWWWWWWWWWCWWCCCCSSK",
    ".............................KBAWWWWWWWWWWWWWWWCCCCCCCCSBK",
    ".............................KBAAWWWWWWWWWWWWWCCCCCCCCASBK",
    "..............................KBAAWWWWWWWWWWCCCCCCCCCCASK.",
    "...............................KBAWWWWWWWWWCCCCCCCCCCASSK.",
    "...............................KBBAWWWWWWWCCCCCCCCCAAASSK.",
    "................................KBWWWWWWCCCCCCCCCCAAAASSK.",
    "...............................KWWWWWWWCCCCCCCCCCAAAASSBK.",
    "..............................KWWWWWWWCCCCCCCCCAAAAAASSBK.",
    "............................KKWWWWWWCCCCCCCCCCAAAAAAASSK..",
    "...........................KWWWWWWWCCCCCCCCCCAAAAAAASSBK..",
    "..........................KWWWWWWWCCCCCCCCCAAAAAAAAASSBK..",
    "........K...............KKWWWWWWCCCCCCCCCCAAAAAAAAAASSK...",
    ".......KWK.............KWWWWWWWCCCCCCCCCCAAAAAAAAAASSBK...",
    ".......KWWK...........KWWWWWWWCCCCCCCCCAAASAAAAAAAASSBK...",
    "......KWWWWK........KKWWWWWWCCCCCCCCCCAAASSSAAAAAAASSK....",
    "......KWWWWK.......KWWWWWWWCCCCCCCCCCAASSSSSAAAAAASSBK....",
    "......KWCWWWK.....KWWWWWWWCCCCCCCCCAAASSSSSBSAAAAASSBK....",
    "......KWCWWWWK..KKWWWWWWCCCCCCCCCCAAASSSSSBBSSAAAASSK.....",
    ".....KWWCWWWWWKKWWWWWWWCCCCCCCCCCAASSSSSBBBKBSSAAASBK.....",
    ".....KWCWWWWWWKWWWWWWWCCCCCCCCCAAASSSSSBBBK.KBSAASSBK.....",
    ".....KWCWWWWWWWWWWWWCCCCCCCCCCAAASSSSSBBKK..KBBSASSK......",
    "....KWWCWWWWWWWWWWWCCCCCCCCCCAASSSSSBBBK.....KBSSSSK......",
    "....KWWCWWWWWWWWWWCCCCCCCCCAAASSSSSBBBK.......KBSSBK......",
    "....KWCWWWWWWWWWCCCCCCCCCCAAASSSSSBBKK.........KBSBK......",
    "....KWCWWWWWWWWCCCCCCCCCCAASSSSSBBBK...........KBBK.......",
    "...KWWCWWWWWWWCCCCCCCCCAAASSSSSBBBK.............KBK.......",
    "...KWWCWWWWWCCCCCCCCCCAAASSSSSBBKK...............K........",
    "...KWCWWWWWCCCCCCCCCCAASSSSSBBBK..........................",
    "...KWCWWWWCCCCCCCCCAAASSSSSBBBK...........................",
    "..KWWCWWCCCCCCCCCCAAAAASSSBBKK............................",
    "..KWWCWCCCCCCCCCCAAAAAAABBBK..............................",
    "..KWCWCCCCCCCCCAAAAAAAAABBK...............................",
    ".KWWCCCCCCCCCCAAAAAAAAAAAK................................",
    ".KWCCCCCCCCCCAAAAAAAAAAAAAK...............................",
    ".KCCCCCCCCCAAAAAAAAAAAAAAAAK..............................",
    ".KCCCCCCCCAAAAAAAAAAAAAAAAAK..............................",
    "KCCAAAAAAAAAAAAAAAAAAAAAAAAAK.............................",
    "KCCCCCCAAAAAAAASSSSSSSSSSSSSK.............................",
    "KSSAAAAAAAAASSSSSSSSSSSSSSSSK.............................",
    "KSSSSSSSSSSSSSSSSSSSSSSSSSSSSK............................",
    ".KSSSSSSSSSSSSSSBBBBBBBBBBBBBK............................",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBK............................",
    ".KBBBBBBBBBBBBBBKKKKKKKKKKKKK.............................",
    "..KKKKKKKKKKKKKK.........................................."
  ] };
  const stretching = { x: -29, y: -23, rows: [
    ".............................................KKKKKKKKKKKKK..",
    "...............................KKKKKKKKKKKKKKWWWWWWWWWWWCCK.",
    "..............................KWWWWWWWWWWWWWWWWWWWWWWWWWCCK.",
    "..............................KAWWWWWWWWWWWWWWWWWWWWWCCWCSK.",
    "..............................KAAWWWWWWWWWWWWWWWWWWWCWWCCSSK",
    "...............................KAWWWWWWWWWWWWWWWWWWWWCCCCSSK",
    "...............................KBAWWWWWWWWWWWWWWWCCCCCCCCSBK",
    "...............................KBAAWWWWWWWWWWWWWCCCCCCCCASBK",
    "................................KBAAWWWWWWWWWWWCCCCCCCCCASK.",
    ".................................KBAWWWWWWWWWCCCCCCCCCCASSK.",
    ".................................KBBAWWWWWWWCCCCCCCCCCAASSK.",
    "..................................KBWWWWWWWCCCCCCCCCAAAASSK.",
    ".................................KWWWWWWWCCCCCCCCCCAAAASSBK.",
    "................................KWWWWWWWCCCCCCCCCCAAAAASSBK.",
    "..............................KKWWWWWWWCCCCCCCCCAAAAAAASSK..",
    ".............................KWWWWWWWCCCCCCCCCCAAAAAAASSBK..",
    "............................KWWWWWWWCCCCCCCCCCAAAAAAAASSBK..",
    "...........................KWWWWWWWCCCCCCCCCAAAAAAAAAASSK...",
    ".........................KKWWWWWWCCCCCCCCCCAAAAAAAAAASSBK...",
    "........K...............KWWWWWWWCCCCCCCCCCAASAAAAAAAASSBK...",
    ".......KWK.............KWWWWWWWCCCCCCCCCAAASSSAAAAAAASSK....",
    ".......KWWK...........KWWWWWWCCCCCCCCCCAASSSSSAAAAAASSBK....",
    "......KWWWWK........KKWWWWWWCCCCCCCCCCAASSSSSBSAAAAASSBK....",
    "......KWWWWK.......KWWWWWWWCCCCCCCCCAAASSSSSBBSSAAAASSK.....",
    "......KWCWWWK.....KWWWWWWCCCCCCCCCCAASSSSSBBBKBSSAAASBK.....",
    "......KWCWWWWK..KKWWWWWWCCCCCCCCCCAASSSSSBBBK.KBSAASSBK.....",
    ".....KWWCWWWWWKKWWWWWWWCCCCCCCCCAAASSSSSBBKK..KBBSASSK......",
    ".....KWCWWWWWWKWWWWWWCCCCCCCCCCAAASSSSBBBK.....KBSSSSK......",
    ".....KWCWWWWWWWWWWWWCCCCCCCCCCAASSSSSBBBK.......KBSSBK......",
    "....KWWCWWWWWWWWWWWCCCCCCCCCAAASSSSSBBKK.........KBSBK......",
    "....KWWCWWWWWWWWWCCCCCCCCCCAAASSSSSBBK...........KBBK.......",
    "....KWCWWWWWWWWWCCCCCCCCCCAAASSSSBBBK.............KBK.......",
    "....KWCWWWWWWWWCCCCCCCCCAAASSSSSBBBK...............K........",
    "...KWWCWWWWWWCCCCCCCCCCAAASSSSSBBKK.........................",
    "...KWWCWWWWWCCCCCCCCCCAAASSSSSBBK...........................",
    "...KWCWWWWWCCCCCCCCCAAASSSSSBBBK............................",
    "...KWCWWWCCCCCCCCCCAAASSSSSBBBK.............................",
    "..KWWCWWCCCCCCCCCCAAAAASSSBBKK..............................",
    "..KWWCWCCCCCCCCCAAAAAAAABBBK................................",
    "..KWCCCCCCCCCCCAAAAAAAAABBK.................................",
    ".KWWCCCCCCCCCCAAAAAAAAAAAK..................................",
    ".KWCCCCCCCCCAAAAAAAAAAAAAAK.................................",
    ".KCCCCCCCCCAAAAAAAAAAAAAAAAK................................",
    ".KCCCCCCCCAAAAAAAAAAAAAAAAAK................................",
    "KCCAAAAAAAAAAAAAAAAAAAAAAAAAK...............................",
    "KCCCCCCAAAAAAAASSSSSSSSSSSSSK...............................",
    "KSSAAAAAAAAASSSSSSSSSSSSSSSSK...............................",
    "KSSSSSSSSSSSSSSSSSSSSSSSSSSSSK..............................",
    ".KSSSSSSSSSSSSSSBBBBBBBBBBBBBK..............................",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBK..............................",
    ".KBBBBBBBBBBBBBBKKKKKKKKKKKKK...............................",
    "..KKKKKKKKKKKKKK............................................"
  ] };
  const extended = { x: -30, y: -24, rows: [
    "...............................................KKKKKKKKKKKKK..",
    ".................................KKKKKKKKKKKKKKWWWWWWWWWWWCCK.",
    "................................KWWWWWWWWWWWWWWWWWWWWWWWWWCCK.",
    "................................KAWWWWWWWWWWWWWWWWWWWWWWCWCSK.",
    "................................KAAWWWWWWWWWWWWWWWWWWWCWWCCSSK",
    ".................................KAWWWWWWWWWWWWWWWWWWWWCCCCSSK",
    ".................................KBAWWWWWWWWWWWWWWWWCCCCCCCSBK",
    ".................................KBAAWWWWWWWWWWWWWCCCCCCCCASBK",
    "..................................KBAAWWWWWWWWWWWCCCCCCCCCASK.",
    "...................................KBAWWWWWWWWWWCCCCCCCCCASSK.",
    "...................................KBBAWWWWWWWCCCCCCCCCCAASSK.",
    "....................................KBWWWWWWWCCCCCCCCCCAAASSK.",
    "...................................KWWWWWWWWCCCCCCCCCAAAASSBK.",
    "..................................KWWWWWWWCCCCCCCCCCAAAAASSBK.",
    ".................................KWWWWWWWCCCCCCCCCCAAAAAASSK..",
    "...............................KKWWWWWWWCCCCCCCCCAAAAAAASSBK..",
    "..............................KWWWWWWWCCCCCCCCCCAAAAAAAASSBK..",
    ".............................KWWWWWWWCCCCCCCCCCAAAAAAAAASSK...",
    "............................KWWWWWWWCCCCCCCCCAAAAAAAAAASSBK...",
    "..........................KKWWWWWWCCCCCCCCCCAASAAAAAAAASSBK...",
    ".........................KWWWWWWWCCCCCCCCCCAASSSAAAAAAASSK....",
    "........K...............KWWWWWWWCCCCCCCCCAASSSSSAAAAAASSBK....",
    ".......KWK.............KWWWWWWCCCCCCCCCCAASSSSSBSAAAAASSBK....",
    ".......KWWK..........KKWWWWWWCCCCCCCCCCAASSSSSBBSSAAAASSK.....",
    "......KWWWWK........KWWWWWWWCCCCCCCCCAAASSSSBBBKBSSAAASBK.....",
    "......KWWWWK.......KWWWWWWCCCCCCCCCCAASSSSSBBBK.KBSAASSBK.....",
    "......KWCWWWK.....KWWWWWWCCCCCCCCCCAASSSSSBBKK..KBBSASSK......",
    "......KWCWWWWK..KKWWWWWWCCCCCCCCCAAASSSSSBBK.....KBSSSSK......",
    ".....KWWCWWWWWKKWWWWWWCCCCCCCCCCAAASSSSBBBK.......KBSSBK......",
    ".....KWCWWWWWWKWWWWWWCCCCCCCCCCAASSSSSBBBK.........KBSBK......",
    ".....KWCWWWWWWWWWWWWCCCCCCCCCAAASSSSSBBKK..........KBBK.......",
    "....KWWCWWWWWWWWWWCCCCCCCCCCAAASSSSSBBK.............KBK.......",
    "....KWWCWWWWWWWWWCCCCCCCCCCAAASSSSBBBK...............K........",
    "....KWCWWWWWWWWWCCCCCCCCCAAASSSSSBBBK.........................",
    "....KWCWWWWWWWCCCCCCCCCCAAASSSSSBBKK..........................",
    "...KWWCWWWWWWCCCCCCCCCCAAASSSSSBBK............................",
    "...KWWCWWWWWCCCCCCCCCAAAASSSSBBBK.............................",
    "...KWCWWWWCCCCCCCCCCAAASSSSSBBBK..............................",
    "...KWCWWWCCCCCCCCCCAAASSSSSBBKK...............................",
    "..KWWCWWCCCCCCCCCAAAAAASSSBBK.................................",
    "..KWWCCCCCCCCCCCAAAAAAAABBBK..................................",
    "..KWCCCCCCCCCCCAAAAAAAAABBK...................................",
    ".KWWCCCCCCCCCAAAAAAAAAAAAK....................................",
    ".KWCCCCCCCCCAAAAAAAAAAAAAAK...................................",
    ".KCCCCCCCCCAAAAAAAAAAAAAAAAK..................................",
    ".KCCCCCCCAAAAAAAAAAAAAAAAAAK..................................",
    "KCCAAAAAAAAAAAAAAAAAAAAAAAAAK.................................",
    "KCCCCCCAAAAAAAASSSSSSSSSSSSSK.................................",
    "KSSAAAAAAAAASSSSSSSSSSSSSSSSK.................................",
    "KSSSSSSSSSSSSSSSSSSSSSSSSSSSSK................................",
    ".KSSSSSSSSSSSSSSBBBBBBBBBBBBBK................................",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBK................................",
    ".KBBBBBBBBBBBBBBKKKKKKKKKKKKK.................................",
    "..KKKKKKKKKKKKKK.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 36, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const extension=2.35*pulse(t,4,18,22,38);
    const shift=Math.round(extension);
    paint([compact,stretching,extended][shift]);
    return canvas;
  };
})();
return resizecursor_iso;
},
function(){
const micoff_iso = (() => {
  // マイクをオフ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", R: "#fa3447",
    M: "#871742", P: "#ff8a79", X: "#16d9b2", z: "#87ffe6"
  };
  const foot = { x: -14, y: 17, rows: [
    ".......KKKKKKKKKKKKK.........",
    ".....KKCCCCCCCCCCCCCKKKK.....",
    "...KKCWWWWWCAAAAAAAAAAACKK...",
    "..KCWWWWWWAAAAAAAAAAAAAAACK..",
    ".KCWWWWWWAAAAAAAAAAAAAAAAACK.",
    "KCCCWWWWWAAAAAAAAAAAAAAAAASCK",
    "KACCCCWWWAAAAAAAAAAAAAAAAASAK",
    "KASCCCCCCCAAAAAAAAAAAAAAASSAK",
    "KSASSCCCCCCCAAAAAAAAAAASSSADK",
    "KSSASSSCCCCCCCCCCCCCSSSSSADDK",
    "KBSAAASSSSSSSSSSSSSSSSSABBDDK",
    "KBBACAAAAAASSSSSSSAASSSBBBDDK",
    ".KBSSCCAAAAAAAAAAAASSSSBDDDK.",
    "..KSSSSCCCCCAAAAAAASBBBDDDK..",
    "...KKSSSSSSSSSSSSSBBBBBDKK...",
    ".....KKKKSSSSSSSSSBBKKKK.....",
    ".........KKKKKKKKKKK........."
  ] };
  const stem = { x: -5, y: 9, rows: [
    "...KKKKK...",
    ".KKCCACCKK.",
    "KCAAAAAAACK",
    "KAAAAAAAAAK",
    "KAAAAAAAAAK",
    "KAAAAAAABBK",
    "KAAAAAASBBK",
    "KAAAAAASBBK",
    "KAAAAAASBBK",
    "KAACAAASBBK",
    "KAACASASBBK",
    "KAACASASBBK",
    "KAACASASBBK",
    "KAACASASBBK",
    "KBSCASASDDK",
    "KBSSSSSBDDK",
    ".KKSSSSBKK.",
    "...KKKKK..."
  ] };
  const fork = { x: -24, y: -20, rows: [
    "............................................K....",
    "..........................................KKSKK..",
    "....................................KKKKKKCCCSSK.",
    "................................KKKKAAAAAAAAAASDK",
    "............................KKKKAAAAAAAAAAAAAABSK",
    "........................KKKKAAAAAAAAAAAAAAAAAABSK",
    "....................KKKKAAAAAAAAAAAAAABBBBBBBBBSK",
    "................KKKKAAAAAAAAAAAAAABBBBBBBBBBBBSSK",
    ".............KKKAAAAAAAAAAAAAABBBBBBBBKKKAACCSSSK",
    "...........KKAAAAAAAAAAAAABBBBBBBBKKKK..KAACCSSSK",
    ".........KKAAAAAAAAAAABBBBBBBBKKKK......KAACCSSSK",
    "....K..KKAAAAAAAAABBBBBBBBKKKK..........KAACCSSSK",
    "..KKSKKAAAAAAAABBBBBBBKKKK..............KAACCSSSK",
    ".KCCCAAAAAAAABBBBBKKKK..................KAACCSSSK",
    "KACCAAAAAAABBBBKKK......................KCACCSSSK",
    "KACBAAAAABBBBKK........................KACACCSSSK",
    "KACBAAABBBBKK..........................KAACCASSDK",
    "KACBBBBBBKK............................KAACCASSDK",
    "KACCBBBSK..............................KCACCSSSDK",
    "KACCWASSK.............................KACACCSSSK.",
    "KACCWASSK.............................KCACCASSDK.",
    "KACCWASSK............................KACACCSSSDK.",
    "KACCWASSK............................KCACCASSDDK.",
    "KACCWCSSK...........................KCCACCASSDK..",
    "KACCCWASDK.........................KACACCAASDDK..",
    "KAACCWCSSK........................KKCACCAASSDK...",
    "KDACCWCASDK......................KCCCACCASSDDK...",
    "KDAACCWCSSK.....................KCCCACCAASDDK....",
    ".KDACCCWCSSK..................KKCCCACCAASSDK.....",
    ".KDAACCWCCSSKKK...........KKKKCCCAACAAASSDDK.....",
    "..KDAACCWCCCSSSKKKKKKKKKKKSSCCCCACCAAASSDDK......",
    "..KDDAACCWWCCCCSSSSSSSSSCCCCCCCACCAASSDDDK.......",
    "...KDDAACCCWWWCCCCCCCCCCCCCCCCCCAAASSDDDK........",
    "....KDDAAACCCCWWWWWWWCCCCCCCCCAAAASSDDKK.........",
    ".....KDDAAAAACCCCCCCCCCCCCAAAAAASSDDDK...........",
    "......KDDDAAAAAAAAAAAAAAAAAAAASSDDDDK............",
    ".......KDDDDSAAAAAAAAAAAAASSSSDDDDKK.............",
    "........KKDDDDDSSSSSSSSSSSDDDDDDKK...............",
    "..........KKKDDDDDDDDDDDDDDDKKKK.................",
    ".............KKKKKKKKKKKKKKK....................."
  ] };
  const capsule = { x: -14, y: -31, rows: [
    ".........KKKKKKKKKKK.........",
    ".......KKCCCCCCCCCCCKK.......",
    ".....KKCWWWWWWWWCCCCCCKK.....",
    "....KCWWWWWWWWWWWCCCCCCAK....",
    "...KCWWWWWWWWWWWWWCCCCCCAK...",
    "..KCWWWWWWWWWWWWWWCCCCCCASK..",
    "..KCWWWWWWWWWWWWWWCCCCCCAAK..",
    ".KCWWWWWWWWWWWWWWWCCCCBBCASK.",
    ".KCWWWWWWWWWWWWWWWCCBBDDCASK.",
    "KCCCWWWWWWWWWBBBBBBBDDCCAASBK",
    "KCCCWWWWWWWWCDDDDDDDCCCCAASBK",
    "KCCCCWWWWWWWWCCCCCCCCCBBAASBK",
    "KCCCCCCCWWWCCCCCCCCCBBDDCSSBK",
    "KCCCCCCCCCCCCBBBBBBBDDCCASSBK",
    "KDCCCCWCCCCCCDDDDDDDCCAAASBDK",
    "KDACCCWCCCCCCCCCCCCCAAASABBDK",
    "KDDACCWCCCCCDDDDDDDAAASSABDDK",
    "KBDSAAWCCCCDDKKKKKDDSSSBADDDK",
    "KBDDSAWAAADDKKKKKKKDDSBBADDDK",
    "KSBDCBWSAADKKKKKKKKKDBDDADDDK",
    "KSBDCDWBSSDDKKKKKKKDDDDDADDDK",
    "KSSBCDWDDDSDDKKKKKDDSDDDADDDK",
    "KSSBCDWBBDDSDDDDDDDSDDDDADDDK",
    "KSSSCBWBBDDDSSSSSSSDDDDDADDDK",
    "KSSSCBWSSDDDDDDDDDDDDDDDADDDK",
    "KSSSSSWSSBBBBDDDDDDDDDDDDDDDK",
    "KBSSSSAAABBBBDDDDDDDDDDDDDDDK",
    "KBSSSSAAASSSSSSBBBBDDDDDDDDDK",
    "KSBSSSAAASSSSSSBBBBDDDDDDDBDK",
    "KSBASSAAASSSSSSBBBBDDDDDDBDDK",
    "KSSBASAAASSSSSSBBBBDDDDDBDDDK",
    "KSSSBAAAASSSSSSBBBBDDDDBDDDDK",
    ".KSSSBAAASSSSSSBBBBDDBBDDDDK.",
    ".KSSSSBBAAAAAAAAAABBBDDDDDDK.",
    "..KSSSAABBBBBBBBBBBDDDDDDDK..",
    "..KSSSAAASSSSSSBBBBDDDDDDDK..",
    "...KSSAAASSSSSSBBBBDDDDDDK...",
    "....KSAAASSSSSSBBBBDDDDDK....",
    ".....KKAASSSSSSBBBBDDDKK.....",
    ".......KKSSSSSSBBBBDKK.......",
    ".........KKKKKKKKKKK........."
  ] };
  const pivot = { x: -25, y: -9, rows: [
    "..KKKKK..",
    ".KAAAAAK.",
    "KAAAAAAAK",
    "KAABAAAAK",
    "KBCBBBAAK",
    "KBBBBBABK",
    "KBBBBBSDK",
    "KSSBSSBDK",
    ".KSSSSBK.",
    "..KKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const t = frame % 52;
    const mute=pulse(t,3,17,28,43);
    paint(foot);
    paint(stem);
    paint(fork);
    paint(capsule);
    paint(pivot);
    line(mute>.6?"B":"X",-1,-13,3,-13);
    line(mute>.6?"D":"z",-1,-12,3,-12);
    const end=16+Math.round(7*mute);
    for(const [radius,shade,offset] of [[5,"K",0],[4,"M",0],[3,"R",-1]]){
      const reach=Math.floor(radius*.71+.3);
      const extent=k=>Math.floor(Math.sqrt((radius+.32)**2-k*k));
      for(let x=-end-radius;x<=end+radius;x++){
        const a=Math.min(end,x+reach), b=Math.max(-end,x-reach);
        line(shade,x,offset-a-extent(a-x),x,offset-b+extent(b-x));
      }
    }
    line("P",-end-1,end-3,end-2,-end-2);
    line("W",end-8,-end+4,end-4,-end);
    return canvas;
  };
})();
return micoff_iso;
},
function(){
const contrastadjust_iso = (() => {
  // コントラスト　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#15204a", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const rim = { x: -34, y: -33, rows: [
    "...............................KKKKKKKK......................",
    "...........................KKKKbbbbbbbbKKK...................",
    "........................KKKbbbbbbcccccccccKK.................",
    ".......................KddbbbcccccccccccccccKK...............",
    ".....................KKddddcccccccccccccccccccKK.............",
    "...................KKddddcccccccccccccdddddddddcKK...........",
    "..................KddddccccccccccccdddddddddddddddKK.........",
    ".................KdddccccccccccccdddnnnnnnnndddddcccK........",
    "...............KKdddcccccccccccdddnnnnnnnnnddddddddccKK......",
    "..............KddddccccccccccddnnnnnnnddddddcdddddddcccK.....",
    ".............KddddddcccccccdddnnnnnddddaaaaaccccdddddcccK....",
    "............KdddddddddccccddnnnndddaaaaaaaaaaabcccddddccK....",
    "...........KddddddddddddcddnnndddaaaaaaaaaaaaaabbccddddccK...",
    "..........KdddddddddddcddnnnnddaaaaaaaaaaaaaaaaaabbcddddcbK..",
    "..........KddddddddddcddnnnddaaaaaaaaaaaaaaaaaaaaabbcddddbK..",
    ".........KdddnddddddcddnnnddaaaaaaaaaaaaaaaaaaaaaaabccdddbbK.",
    "........KdddnnnndddcddnnndaaaaaaaaaaaaaaaaaaaaaaaaaabccddbbK.",
    ".......KdddnnnnnnncddnnndaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdccbK.",
    ".......KddnnnnnnnncdnnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaabccccbbK",
    "......KdddnnnnnnncdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabccccbbK",
    ".....KdddddnnnnncdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabccccbK",
    ".....KdddddddnncdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabccccbK",
    "....KddddddddddcWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabccccbK",
    "....KdddddddddcdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabccccbK",
    "...KdddddddddcdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccbK",
    "...KdddddddddcWWWdaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccbK",
    "..KdddddddddcdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccbK",
    "..KddccdddddcWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccbK",
    "..KddccccddcdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccbK",
    ".KdddcccccccdWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcccbbK",
    ".KddcccccccdWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcccbK.",
    ".KbdcccccccdWWdaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcccbK.",
    ".KbbcccccccWWndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcccbK.",
    "KbbbbcccccddnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcccbbK.",
    "KbbbbbbcccdnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcccbK..",
    "KbbbbbbbbcdnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabdccbK..",
    "KbbbbbbbbcdnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbbK..",
    "KbbbbbbbcddnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbK...",
    "KbbbbbbbcdnnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcddcbK...",
    "KbbbbbbbcdnnndaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbK....",
    "KbbbbbbbadnnddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcddcbK....",
    "KbbbbbbbadnnddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbK.....",
    "KbbbbbbbadnnddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbbK.....",
    "KbbbbbbbadnnddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcddcbK......",
    "KbbbbbbbadnnddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbK.......",
    ".KbaaaaaadnddcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcdcbbK.......",
    ".KbaaaaaaddddcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcddcbK........",
    ".KbaaaaaaddddccbaaaaaaaaaaaaaaaaaaaaaaaaaaaaabcddcbK.........",
    "..KaaaaaadddddcbaaaaaaaaaaaaaaaaaaaaaaaaaaaabcddcbK..........",
    "..KDDaaaaaddddcbaaaaaaaaaaaaaaaaaaaaaaaaaaabccdcbbK..........",
    "...KDaaaaaddddccbaaaaaaaaaaaaaaaaaaaaaaaaabccccbbK...........",
    "....KDaaaadcdddccbaaaaaaaaaaaaaaaaaaaaaabcccccbbK............",
    "....KDDaaaacddddcbbaaaaaaaaaaaaaaaaaaaabcccccbbK.............",
    ".....KDaaaaccddddcbbaaaaaaaaaaaaaaaaabccccccbbK..............",
    "......KDaaaaccddddccbbaaaaaaaaaaaabbccccccbbKK...............",
    ".......KaaaaaccddddcccbbbaaaaaabbbcccccccbbK.................",
    "........KKaaacccdddddccccbbbbbcccccccccbbbK..................",
    "..........KKaacccddddcccccccccccccccccbbKK...................",
    "............KKaaccddcccccccccccccccbbbKK.....................",
    "..............KKabbbbccccccccccccbbbKK.......................",
    "................KKabbbbbbbbbbbbbbbKK.........................",
    "..................KKKabbbbbbbbKKKK...........................",
    ".....................KKKKKKKKK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 41, 1, 1);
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
    const beat=Math.sin(t*Math.PI/30);
    const split=Math.round(4*beat);
    const tone=Math.abs(beat);
    paint(rim);
    for(let x=-19;x<=19;x++){
      const u=x/19.83;
      for(let y=-22;y<=22;y++){
        const v=(y+.37*x)/20.69;
        const r=u*u+v*v;
        if(r>1)continue;
        let color=tone>.38?"W":"C";
        if(x<split&&u*u+(v+.15)**2>.79)color=tone>.58?"C":"A";
        if(x<split&&v<-.25&&u<-.2&&r<.78)color="W";
        if(x===split)color="D";
        if(x>split){
          color=tone>.58?"a":"B";
          if(v<-.4&&r<.76)color=tone>.58?"B":"S";
          if(r>.84)color="D";
        }
        dot(x,y,color);
      }
    }
    return canvas;
  };
})();
return contrastadjust_iso;
},
function(){
const scrollbar_iso = (() => {
  // 縦スクロール　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", S: "#738ec5", A: "#accafa",
    C: "#def3ff", W: "#ffffff", b: "#1252ba", a: "#12286e",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const rail = { x: -19, y: -34, rows: [
    "....................KKKKK........",
    "..................KKSSSAAKK......",
    "................KKSSSAAAAAAKK....",
    "..............KKSSSAAAAAAAAASKK..",
    "............KKSSSAAAAAAAAACAASSK.",
    "..........KKSSSAAAAAAAAAWCCCCAASK",
    "........KKSSSAAAAAAAAAWWWWCCCCASK",
    "......KKSSSAAAAAAAAAWWWWCCCCCCASK",
    "....KKSSSAAAAAAAAAWWWWCCCCCCCCASK",
    "...KSSSCCCAAAAAAWWWccCCCCCCCCCASK",
    "...KSCCCCCCCAAWWWWcddccCCCCCCCASK",
    "..KSSCCCCCCCWWWWCCdccccCCCCCCCASK",
    ".KSCCCCCCCWWWWCCCccccccccCCCCCASK",
    ".KBCCCCCCCWWCCCCadccccccaaCCCCASK",
    "KBBSSSSCCWWCCCCCcdccccaaCCCCCCASK",
    "KBSASSSCWWCCCCCCdcccaaCCCCACCCASK",
    "KBSASSSSWWCCCCCcccaaCCCCBBBAACASK",
    "KBCASSSWWWCCCCcdaaCCCCBBSSSBWCASK",
    "KBCASSSWWWCCCCaaCCCCBBSSAAASWCASK",
    "KBCASSSWWWCCCaCCCCBBSSAAAAAAWCASK",
    "KBCASSSWWWCCCCCCBBSSAACCCAAAWCASK",
    "KBCASSSWWWCCCCBBSSAACCCCCCAAWCASK",
    "KBCASSSWWWCCBBSSAACCCCCCCCAAWCASK",
    "KBCASSSWWWCCBSAACCCCCCCCCCAAWCASK",
    "KBCASSSWWWCBSSWCCCCCCCCCCCAAWCASK",
    "KBCASSSWWWBBSAWCCCCCCCCCCCAAWCASK",
    "KBCASSSWWWBSACWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBSASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBBASSSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBBABBSWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBBABBBWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBBABBBWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBBSBBBWWWBSCCWCCCCCCCCCCCAAWCASK",
    "KBBSBBBWWWBSCCWCCCCCCCCCCAAWCCASK",
    "KBBSBBBWWWBSCCWCCCCCCCCCAAWWCCASK",
    "KBBSBBBWWWBSCCWCCCCCCCCCAAWCCCASK",
    "KBBSBBBWWWBSCCWCCCCCCCAAWWCCCCASK",
    "KBBSBBBWWWBSCCWCCCCCAAWWcaCCCCASK",
    "KBBSBBBWWWBSCCWCCCAAWWdcaCCCCCASK",
    "KBBSBBBWWWBSACCCAAWWddccCCCCCCSSK",
    "KBBSBBBWWWBSSAAAWWddcccaCCCCCASBK",
    "KBBSBBBWWWWBBSWWddccccaCCCCCAABBK",
    "KBBSBBBWWWCWWWcddcccccaCCCCCASBK.",
    "KBBSBBBWWWCCCaaccddccaCCCCAASBK..",
    "KBBSBBBWWWCCCCCaacccaaCCAAAABBK..",
    "KBBSBBBWWWCCCCCCaaacaCAAAABBBK...",
    "KBBSBBBWWWCCCCCCCaaaAAAABBBBK....",
    "KBBSBBBWWWCCCCCCCCAaAABBBBKK.....",
    "KBBSBBBWWCCCCCCCAAAABBBBKK.......",
    "KBBBSBBCCCCCCCAAAABBBBKK.........",
    "KBBBSBBAACCCAAAABBBBKK...........",
    ".KBBBSBSSAAAAABBBBKK.............",
    "..KKBBSSSAAABBBBKK...............",
    "....KKBBBSSSSBKK.................",
    "......KKKKKKKK..................."
  ] };
  const grip = { x: -10, y: -11, rows: [
    ".............K.....",
    "...........KKdKK...",
    ".........KKddddbKK.",
    ".......KKdddddddbbK",
    ".....KKddddddndddbK",
    "...KKddddddnncccdbK",
    "..KddddddnnccccccbK",
    "..KddddWWccccccccbK",
    ".KdbdWWccccccbbccbK",
    "KbbdndcccccbbbbccbK",
    "KbbdWccccbbbbddcbaK",
    "KbbndccbbbbddccbbK.",
    "KbbdccbbbddccccbaK.",
    "KbbdccbddccccbbaK..",
    "KbbcccdccccbbaaK...",
    "KbbccccccbbaaKK....",
    "KbbbcccbbaaKK......",
    ".KbabbbaaKK........",
    "..KbaaaKK..........",
    "...KKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 42, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const descend=pulse(t,5,25,36,56);
    const y=Math.round(13*descend)-6;
    paint(rail);
    paint(grip,1,y+1);
    if(t<=8||t>=57){
      for(let i=-3;i<=3;i++)dot(i,17+Math.floor(-i/2),"n");
      for(let i=-1;i<=1;i++)dot(i,18+Math.floor(-i/2),"d");
    }
    if(t>=29&&t<=38){
      for(let i=-2;i<=2;i++)dot(i,-22+Math.floor(-i/2),"d");
      for(let i=-3;i<=3;i++)dot(i,-21+Math.floor(-i/2),"n");
    }
    return canvas;
  };
})();
return scrollbar_iso;
},
function(){
const marqueeselect_iso = (() => {
  // 範囲選択　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", A: "#accafa",
    C: "#def3ff", W: "#ffffff", b: "#1252ba", a: "#12286e",
    c: "#108cf1", d: "#40cdff"
  };
  const handle = { x: -11, y: -13, rows: [
    "............K.......",
    "..........KKAKK.....",
    "........KKAAACCKK...",
    "......KKAAACCCCWAKK.",
    "....KKAAACCCCWWWWAAK",
    "...KAAACCCCWWWWWWCAK",
    "..KAACCCCWWWWWWWWCAK",
    ".KAACCCWWWWWWWWWWCAK",
    ".KDCCCWWWWWWWWWWWCAK",
    "KDDCCCCWWWWWWWWWWCAK",
    "KDBBBBWWWWWWWWWWWCAK",
    "KDABBWWWWWWWWWWWWCAK",
    "KDABBWWWWWWWWWWWWCAK",
    "KDABBWWWWWWWWWWWCCAK",
    "KDABBWWWWWWWWWWWCABK",
    "KDABBWWWWWWWWWCCAAK.",
    "KDABBWWWWWWWCCCCABK.",
    "KDABBWWWWWCCCCAABK..",
    "KDABBCCCCCCCAABBK...",
    "KDBBBCCCCCAABBKK....",
    ".KBBBAAAAABBKK......",
    "..KKBBBBBBKK........",
    "....KKBBKK..........",
    "......KK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 33, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const grow=pulse(t,3,21,29,50);
    const width=41+Math.round(5*grow);
    const height=27+Math.round(7*grow);
    const total=(width+height)*2;
    const step=t/28;
    const border=[];
    for(let i=0;i<total;i++){
      if((10*i/total+step)%1>=.42)continue;
      const along=i%(width+height);
      const u=Math.min(width,along);
      const v=Math.max(0,along-width);
      const x=i<width+height?u:width-u;
      const y=(i<width+height?v:height-v)-Math.floor(x/2);
      border.push([x,y]);
    }
    for(const [w,color,dx,dy] of [[5,"K",-2,-1],[5,"K",0,0],[3,"a",-2,-1],[3,"b",-1,0],[3,"c",0,0],[1,"d",0,-1]]){
      for(const [x,y] of border)stroke(x+dx,y+dy,x+dx,y+dy,w,color);
    }
    paint(handle,width,height-Math.floor(width/2));
    return canvas;
  };
})();
return marqueeselect_iso;
},
function(){
const faceunlock_iso = (() => {
  // 顔認証　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    W: "#ffffff", b: "#1252ba", a: "#12286e", c: "#108cf1",
    V: "#124135", X: "#16d9b2", d: "#40cdff", z: "#87ffe6",
    n: "#9af4ff"
  };
  const brackets = { x: -32, y: -32, rows: [
    "................................................KKKKKK........",
    ".............................................KKKaaaaaaKK......",
    "...........................................KKaaaaaacccccKK....",
    "..........................................KaaaaaccccccccccK...",
    ".........................................KaaaacccccccccccccK..",
    ".........................................KaaaccccccddddcccccK.",
    "........................................KaaaacccdddnddddcccccK",
    "........................................KaaaccddnnndddddddcccK",
    "........................................KaaaccdnddddddddddcccK",
    ".........................................KKaccddcccccdddddcccK",
    "...........................................KKaccKKKaaccdndcccK",
    "...............KK............................KKK..KaaacdndcccK",
    "............KKKaaKK...............................KaaacdndcccK",
    ".........KKKaaaaaacK..............................KaaacdndcccK",
    "........KaaaaaacccccK.............................KaaacdndcccK",
    "......KKaaaacccccccccK............................KaaacdddccK.",
    ".....KaaaaacccccccdccK.............................KaacddcccK.",
    ".....KaaaccccccddddccK..............................KaaccccK..",
    "....KaaaacccdddnnndcK................................KKacKK...",
    "...KaaaacccddnndddcK...................................KK.....",
    "..KaaaaccddddddcccK...........................................",
    "..KaaacccddddccKKK............................................",
    ".KaaaacdddddcKK...............................................",
    ".KaaacdddddcK.................................................",
    "KaaaacdddcccK.................................................",
    "KaaacddddccK..................................................",
    "KaaacdndcccK..................................................",
    "KaaacdndcccK..................................................",
    "KaaacdndcccK..........................................KKK.....",
    "KaaacdndcccK.........................................KaaaKK...",
    "KaaacdndcccK........................................KaaaaccKK.",
    "KaaacdddcccK.......................................KaaaacccccK",
    "KaaacdddccK.......................................KaaaaccdcccK",
    ".KaacdcccK........................................KaaacdddcccK",
    "..KKaccccK........................................KaaacdddcccK",
    "....KKKKK.........................................KaaacdndcccK",
    "..................................................KaaacdndcccK",
    "..................................................KaaacdndcccK",
    "..................................................KaaacdndcccK",
    "..................................................KaaacdndcccK",
    ".................................................KaaaacdddccK.",
    "................................................KaaaacddddccK.",
    ".............................................KKKaaaaccdddcccK.",
    "...........................................KKaaaaaacccdddccK..",
    "...KKKKK..................................KaaaaacccccddddcK...",
    "..KaaaaaKK...............................KaaaacccccdddddcK....",
    "..KaaaccccK..............................KaaaccccccddddccK....",
    ".KaaaacccccK............................KaaaacccdddnddccK.....",
    "KaaaacddcccK............................KaaaccddnnnddcKK......",
    "KaaacdddcccK............................KaaaccdndddcccK.......",
    "KaaacdndcccK.............................KKaccddcccKKK........",
    "KaaacdndcccK...KK..........................KKaccKKK...........",
    "KaaacdndcccKKKKaaKK..........................KKK..............",
    "KaaacdndcccKaaaaaacK..........................................",
    "KaaacdndccccccccccccK.........................................",
    "KaaacdddcccccccccccccK........................................",
    "KaaacddddcccccccccdccK........................................",
    ".KaacddddddddddddddccK........................................",
    ".KaaaddddddddddnnndcK.........................................",
    "..KKacdddddddnndddcK..........................................",
    "....KaaddddddddcccK...........................................",
    ".....KKacccccccKKK............................................",
    ".......KKKKKKKK..............................................."
  ] };
  const eyes = { x: -16, y: -15, rows: [
    "..........................KKK...",
    ".........................KDDDK..",
    "........................KDDDDDK.",
    ".......................KDDWWDDDK",
    ".......................KDDWWDDDK",
    ".......................KDDDDDDDK",
    ".......................KDDDDDDDK",
    "...KKK.................KDDBBBBDK",
    "..KDDDK.................KDBBBDK.",
    ".KDDDDDK.................KDDDK..",
    "KDDWWDDDK.................KKK...",
    "KDDWWDDDK.......................",
    "KDDDDDDDK.......................",
    "KDDDDDDDK.......................",
    "KDDBBBBDK.......................",
    ".KDBBBDK........................",
    "..KDDDK.........................",
    "...KKK.........................."
  ] };
  const lids = { x: -16, y: -12, rows: [
    ".......................KK.....KK.",
    "......................KDDKKKKKDDK",
    "......................KDBDDDDDBBK",
    "......................KDBSSSSSBBK",
    ".......................KDBBBBBDK.",
    "........................KDDDDDK..",
    ".........................KKKKK...",
    ".KK.....KK.......................",
    "KDDKKKKKDDK......................",
    "KDBDDDDDBBK......................",
    "KDBSSSSSBBK......................",
    ".KDBBBBBDK.......................",
    "..KDDDDDK........................",
    "...KKKKK........................."
  ] };
  const nose = { x: -6, y: -8, rows: [
    "....KKK...",
    "...KDDDKK.",
    "...KDDBBBK",
    "...KDDBSBK",
    "...KDDBSBK",
    "...KDDBSBK",
    "...KDDBSBK",
    "...KDDBSBK",
    "...KDDBSBK",
    ".KKDDDBSBK",
    "KDDDDBSSBK",
    "KDDBSSBBBK",
    "KDDBBBBBBK",
    ".KDBBBBKK.",
    "..KKKKK..."
  ] };
  const smile = { x: -14, y: 2, rows: [
    ".......................KKKK..",
    "......................KDBBBK.",
    ".....................KDDSBBDK",
    ".....................KDBSBBDK",
    "....................KDDSBBBDK",
    "....................KDBSBBDDK",
    "..KKKK............KKDBSBBBDK.",
    ".KDBBBK.........KKDBBSBBBDDK.",
    "KDDSSBBKK.....KKDBBSSBBBDDK..",
    "KDDBSSBBBKKKKKDBBSSBBBBDDK...",
    "KDDDBSSSBBBBBBBSSBBBBDDDK....",
    ".KDDDBBSSSSSSSSBBBBDDDDK.....",
    "..KDDDDBBBBBBBBBBDDDDKK......",
    "...KDDDDDDDDDDDDDDDKK........",
    "....KKDDDDDDDDDDDKK..........",
    "......KKKKKKKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 40, 1, 1);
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
    const approved=t>=34&&t<=51;
    const ok={a:"V",c:"X",d:"z",n:"W"};
    each(brackets,(x,y,c)=>dot(x,y,(approved&&ok[c])||c));
    paint(nose);
    paint(smile,-1,-1);
    paint(t>=6&&t<=8?lids:eyes);
    if(t>=11&&t<=33){
      const scan=-18+Math.round(36*(t-11)/22);
      for(let x=-20;x<=20;x++){
        const y=scan+Math.floor(-x/3);
        dot(x,y-1,"b");
        dot(x,y,Math.abs(x)<=17?"W":"d");
        if(Math.abs(x)<=19)dot(x,y+1,"n");
      }
    }
    return canvas;
  };
})();
return faceunlock_iso;
}
]);
