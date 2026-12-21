window.pixelBatch("1161-iso",[
function(){
const scissors_plain_iso = (() => {
  // はさみ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#fa3038",
    E: "#cc1530", M: "#851832", P: "#ff8981"
  };
  const upper0 = { x: -16, y: -26, rows: [
    ".....KKKKKKKKKK..........................",
    "...KKRRRRRRRRREKK........................",
    "..KRRRWWWWPPPPRREK.......................",
    ".KRRRPPPPPPPPPPRREKK.....................",
    ".KRRPPPPPMMMMPPRRREEK....................",
    "KRRRPPPMMMMMMMMRRRREK....................",
    "KRRRRPMMKKKKKKMMRRRREK...................",
    "KRRRRMMK......KMMRRREK...................",
    "KRRRRMK........KMMRREEK..................",
    "KMRRRMK.........KMRREEK..................",
    "KMERRMK.........KMREEEK..................",
    "KMMERRMK........KMREEMK..................",
    ".KMEERRMK......KMREEEMK..................",
    ".KMMMEERMKKKKKKMEEEEMK...................",
    "..KMMMEEEEMMMMEEEEEMMK...................",
    "...KMMMMEEEEEEEEEMMMK....................",
    "....KMMMMMMMMMMMMMMK.....................",
    ".....KKMMMMMMMMMEMMK.....................",
    ".......KKRRRRREEMMK......................",
    "........KRRRRRREMMK......................",
    "........KRRRRRREEK.......................",
    "........KMRRRRREMK.......................",
    "........KMMRRREEMKK......................",
    ".......KBBMMMEMMMABKK....................",
    ".......KDBBMMMMMAAAABKK..................",
    "........KDBSAAAAAAAAAABKK................",
    ".........KDBSAAAAAAAAAABBK...............",
    "..........KDBSAAAAAAAAAABBK..............",
    "...........KDBSACAAAAAWAABBK.............",
    "............KBBSACCAAAAWAABBK............",
    "............KDBSACCCAAAAWAABBK...........",
    ".............KDBSACCCCAAAWWABK...........",
    "..............KDBSCCCCCCAAAWABK..........",
    "...............KDBSCCCCCCAAAWABK.........",
    "................KDBSSCCCCCCAAWABK........",
    ".................KDBBSSCCCCCAAWABK.......",
    "..................KDDBBSSCCCCAAWABK......",
    "...................KKDDBBSSCCCCWABK......",
    ".....................KKDDBBSSCCCWABK.....",
    ".......................KKDDBBSSCCWABK....",
    ".........................KKDDBBSSCWABK...",
    "...........................KKDDBBCWAAK...",
    ".............................KKDDBCWCAK..",
    "...............................KKDDBCCBK.",
    ".................................KKDDACK.",
    "...................................KKDDAK",
    ".....................................KKDK",
    ".......................................K."
  ] };
  const lower0 = { x: -25, y: -7, rows: [
    "...............................KKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "............................KKKBBBBBBBBBBBBBBBBBBBBBAAAAAK",
    ".........................KKKBBSSSSSSSSSSSSSSSSSSCCWWCCCBDK",
    "......................KKKBSSSSCCCCCCCCCCCCCCCCCCWWCAABDDK.",
    "...................KKKSSSSAACCCCCCCCCCCCCCCCAWWWAABBDDKK..",
    ".................KKBSSAAAAACCCCCCCAAAAAAAAAWWAAABBDDKK....",
    "................KBBBEAAAAAAAAAAAAAAAAAAWWWWAABBBDDKK......",
    "................KBRRREEAAAAAAAAAAAWWWWWAAAABBBDDKK........",
    "...............KRRRRRREMAAAAAAAWWWAAAAAABBBDDDKK..........",
    "..............KRRRRRRREEAAAAAAAAAAAABBBDDDDKKK............",
    ".....KKKKKKKKKKRRRRRRREMAAAAAAAABBBDDDDKKKK...............",
    "...KKRRRRRRRRRERRRRRREEMBBDDDDDDDDDKKKK...................",
    "..KRRRWWWWPPPPRRERRREEMMDDKKKKKKKKK.......................",
    ".KRRRPPPPPPPPPPRREEEMMMMKK................................",
    ".KRRPPPPPMMMMPPRRREEMMMK..................................",
    "KRRRPPPMMMMMMMMRRRREMMK...................................",
    "KRRRRPMMKKKKKKMMRRRREK....................................",
    "KRRRRMMK......KMMRRREK....................................",
    "KRRRRMK........KMMRREEK...................................",
    "KMRRRMK.........KMRREEK...................................",
    "KMERRMK.........KMREEEK...................................",
    "KMMERRMK........KMREEMK...................................",
    ".KMEERRMK......KMREEEMK...................................",
    ".KMMMEERMKKKKKKMEEEEMK....................................",
    "..KMMMEEEEMMMMEEEEEMMK....................................",
    "...KMMMMEEEEEEEEEMMMK.....................................",
    "....KMMMMMMMMMMMMMMK......................................",
    ".....KKMMMMMMMMMMMK.......................................",
    ".......KKMMMMMMMKK........................................",
    ".........KKKKKKK.........................................."
  ] };
  const upper1 = { x: -18, y: -25, rows: [
    ".....KKKKKKKKKK..............................",
    "...KKRRRRRRRRREKK............................",
    "..KRRRWWWWPPPPRREK...........................",
    ".KRRRPPPPPPPPPPRREKK.........................",
    ".KRRPPPPPMMMMPPRRREEK........................",
    "KRRRPPPMMMMMMMMRRRREK........................",
    "KRRRRPMMKKKKKKMMRRRREK.......................",
    "KRRRRMMK......KMMRRREK.......................",
    "KRRRRMK........KMMRREEK......................",
    "KMRRRMK.........KMRREEK......................",
    "KMERRMK.........KMREEEK......................",
    "KMMERRMK........KMREEMK......................",
    ".KMEERRMK......KMREEEMK......................",
    ".KMMMEERMKKKKKKMEEEEMK.......................",
    "..KMMMEEEEMMMMEEEEEMMK.......................",
    "...KMMMMEEEEEEEEEMMMK........................",
    "....KMMMMMMMMMMMMMMMK........................",
    ".....KKMMMMMMMMMEEMK.........................",
    ".......KKMMRRRRRREMK.........................",
    ".........KKRRRRRREEK.........................",
    "..........KMRRRRREEK.........................",
    "..........KMRRRRREMKK........................",
    "..........KBMRRREEMBBKK......................",
    ".........KBBMMMEMMMAAABKK....................",
    ".........KDBBMMMMMAAAAAABKK..................",
    "..........KDBSAAAAAAAAAAABBK.................",
    "...........KDDSAAAAAAAAAAAABKK...............",
    "............KKDSSACAAAAAWAAABBK..............",
    "..............KDBSACCAAAAWWAABBK.............",
    "...............KDBSCCCCAAAAWAAABKK...........",
    "................KDBSSCCCCAAAWWAABBK..........",
    ".................KDDCSCCCCCAAAWWABBK.........",
    "..................KKDBSSCCCCCAAAWABBK........",
    "....................KDDBSSCCCCCAAWABBK.......",
    ".....................KKDDBSSCCCCCAWABBK......",
    ".......................KKDDBSSCCCCAWABK......",
    ".........................KKDDBSSCCCCWABK.....",
    "...........................KKDDBSSCCCWABK....",
    ".............................KKDDDSSCCWABK...",
    "...............................KKKDDBCCWABK..",
    "..................................KKDDBCCCK..",
    "....................................KKDDBCCK.",
    "......................................KKDDBAK",
    "........................................KKDDK",
    "..........................................KK."
  ] };
  const lower1 = { x: -27, y: -6, rows: [
    "................................KKKKKKKKK....................",
    "...........................KKKKKBBBBBBBBBKKKKKKKKKKKK........",
    "......................KKKKKBBBBBSSSSSSSSSSCCCBBBBBBBBKKKKKKK.",
    "...................KKKBBBBSSSSSSCCCCCCCCCCSSSSSSSSSCCWWCCCAAK",
    "..................KBBEBSSSAAACCCCCCCCCCCCCCCCCCCCWWWWCAAAADDK",
    ".................KKRRREEAAAAAAAAAAAACCCCCCCCCWWWWAAAAABBDDKK.",
    "................KRRRRRREMAAAAAAAAAAAAAAWWWWWWAAAAABBBDDDKK...",
    "...............KRRRRRRREEAAAAAAAAWWWWWWAAAAAAABBBBDDDKKK.....",
    ".....KKKKKKKKKKKRRRRRRREMAAAAAAAAAAAAAAABBBBBBBBDDKKK........",
    "...KKRRRRRRRRRERRRRRRREEMBAAAAAAAABBBBBBBBBBDDDDKK...........",
    "..KRRRWWWWPPPPRRERRRREEMMDDBBBBBBBBBBBDDDDDDKKKK.............",
    ".KRRRPPPPPPPPPPRREMEEMMMMKKDDDDDDDDDDDKKKKKK.................",
    ".KRRPPPPPMMMMPPRRREEMMMMK..KKKKKKKKKKK.......................",
    "KRRRPPPMMMMMMMMRRRREMMMK.....................................",
    "KRRRRPMMKKKKKKMMRRRREKK......................................",
    "KRRRRMMK......KMMRRREK.......................................",
    "KRRRRMK........KMMRREEK......................................",
    "KMRRRMK.........KMRREEK......................................",
    "KMERRMK.........KMREEEK......................................",
    "KMMERRMK........KMREEMK......................................",
    ".KMEERRMK......KMREEEMK......................................",
    ".KMMMEERMKKKKKKMEEEEMK.......................................",
    "..KMMMEEEEMMMMEEEEEMMK.......................................",
    "...KMMMMEEEEEEEEEMMMK........................................",
    "....KMMMMMMMMMMMMMMK.........................................",
    ".....KKMMMMMMMMMMMK..........................................",
    ".......KKMMMMMMMKK...........................................",
    ".........KKKKKKK............................................."
  ] };
  const upper2 = { x: -19, y: -24, rows: [
    ".....KKKKKKKKKK.................................",
    "...KKRRRRRRRRREKK...............................",
    "..KRRRWWWWPPPPRREK..............................",
    ".KRRRPPPPPPPPPPRREKK............................",
    ".KRRPPPPPMMMMPPRRREEK...........................",
    "KRRRPPPMMMMMMMMRRRREK...........................",
    "KRRRRPMMKKKKKKMMRRRREK..........................",
    "KRRRRMMK......KMMRRREK..........................",
    "KRRRRMK........KMMRREEK.........................",
    "KMRRRMK.........KMRREEK.........................",
    "KMERRMK.........KMREEEK.........................",
    "KMMERRMK........KMREEMK.........................",
    ".KMEERRMK......KMREEEMK.........................",
    ".KMMMEERMKKKKKKMEEEEMK..........................",
    "..KMMMEEEEMMMMEEEEEMMK..........................",
    "...KMMMMEEEEEEEEEMMMK...........................",
    "....KMMMMMMMMMMMMMMMK...........................",
    ".....KKMMMMMMMMMREMK............................",
    ".......KKMMRRRRRREEK............................",
    ".........KKMRRRRREEKK...........................",
    "..........KMRRRRREMBBKKK........................",
    "..........KMMRRREEMABBBBKK......................",
    "..........KBMMMEMMMAAAABBBKK....................",
    "..........KDBMMMMMAAAAAAABBBKK..................",
    "...........KDBSAAAAAAAAAAAABBBK.................",
    "............KDDSSAAAAAAAAWAAABBK................",
    ".............KKDBSAACCAAAAWWAABBKK..............",
    "...............KDBSSACCCAAAAWWAABBK.............",
    "................KDDBSCCCCCAAAAWWAABKK...........",
    ".................KKDBSSCCCCCCAAAWWABBK..........",
    "...................KDBCSSCCCCCCAAAWABBK.........",
    "....................KDDBCSSSCCCCCAAWABBK........",
    ".....................KKDDBBCSSSCCCCAWWABK.......",
    ".......................KKDDDBCCSSSCCCAWABK......",
    ".........................KKKDDDBCCSSSCAWABK.....",
    "............................KKKDDDBCCSSCWWBK....",
    "...............................KKKDDBBCCCCWBK...",
    "..................................KKDDDBCCCCAK..",
    "....................................KKKDDDBCCAK.",
    ".......................................KKKDDDAAK",
    "..........................................KKKDDK",
    ".............................................KK."
  ] };
  const lower2 = { x: -28, y: -5, rows: [
    ".................................KKKKKK.......................",
    ".........................KKKKKKKKBBBBBBKKKKKK.................",
    "....................KKKKKBBBAASSSSSSSSSBBBBBBKKKKKK...........",
    "...................KBBEASSSSSSCCCCCCCCCSSSSSSSSBBBBKKKKKK.....",
    "..................KKRRREEAAAAAAAAACCCCCCCCCCCCCSSSSSCCAABKKKK.",
    ".....KKKKKKKKKK..KRRRRRREMAAAAAAAAAAAAAACCCCCCCCCCWWWWWWCCCAAK",
    "...KKRRRRRRRRREKKRRRRRRREEAAAAAAAAAAAAAAWWWWWWWWWWAAAAAAABDDDK",
    "..KRRRWWWWPPPPRRERRRRRRREMAAAAAAAAWWWWWWAAAAAAAAABBBBBDDDDKKK.",
    ".KRRRPPPPPPPPPPRRERRRRREEMBAAAAAAAAAAABBBBBBBBBBBBDDDDKKKK....",
    ".KRRPPPPPMMMMPPRRREERREEMMDBBBBBBBBBBBBBBDDDDDDDDDKKKK........",
    "KRRRPPPMMMMMMMMRRRREEEMMMMKDDDDDDDDDDDDDDKKKKKKKKK............",
    "KRRRRPMMKKKKKKMMRRRREMMMMK.KKKKKKKKKKKKKK.....................",
    "KRRRRMMK......KMMRRREMMMK.....................................",
    "KRRRRMK........KMMRREEKK......................................",
    "KMRRRMK.........KMRREEK.......................................",
    "KMERRMK.........KMREEEK.......................................",
    "KMMERRMK........KMREEMK.......................................",
    ".KMEERRMK......KMREEEMK.......................................",
    ".KMMMEERMKKKKKKMEEEEMK........................................",
    "..KMMMEEEEMMMMEEEEEMMK........................................",
    "...KMMMMEEEEEEEEEMMMK.........................................",
    "....KMMMMMMMMMMMMMMK..........................................",
    ".....KKMMMMMMMMMMMK...........................................",
    ".......KKMMMMMMMKK............................................",
    ".........KKKKKKK.............................................."
  ] };
  const upper3 = { x: -21, y: -24, rows: [
    ".....KKKKKKKKKK....................................",
    "...KKRRRRRRRRREKK..................................",
    "..KRRRWWWWPPPPRREK.................................",
    ".KRRRPPPPPPPPPPRREKK...............................",
    ".KRRPPPPPMMMMPPRRREEK..............................",
    "KRRRPPPMMMMMMMMRRRREK..............................",
    "KRRRRPMMKKKKKKMMRRRREK.............................",
    "KRRRRMMK......KMMRRREK.............................",
    "KRRRRMK........KMMRREEK............................",
    "KMRRRMK.........KMRREEK............................",
    "KMERRMK.........KMREEEK............................",
    "KMMERRMK........KMREEMK............................",
    ".KMEERRMK......KMREEEMK............................",
    ".KMMMEERMKKKKKKMEEEEMK.............................",
    "..KMMMEEEEMMMMEEEEEMMK.............................",
    "...KMMMMEEEEEEEEEMMMK..............................",
    "....KMMMMMMMMMMMMMEMK..............................",
    ".....KKMMMMMMMMMRREEK..............................",
    ".......KKMMMRRRRRRREMK.............................",
    ".........KKKRRRRRRREEK.............................",
    "...........KMRRRRRREMKKK...........................",
    "...........KMMRRRREEMBBBKKKK.......................",
    "...........KMMMMEEMMMAAAAABBKKK....................",
    "............KBMMMMMMAAAAAAAABBBKK..................",
    "............KDBBAAAAAAAAAAAAAABBBKK................",
    ".............KDDSAAAAAAAAAAWWAAABBBKK..............",
    "..............KKDSSAAACCAAAAAWWAAABBBKK............",
    "................KDDSSAACCCCAAAAWWAAABBBKK..........",
    ".................KKDDSSBCCCCCCAAAWWAAABBBK.........",
    "...................KKDBSSCCCCCCCCAAWWAAABBK........",
    ".....................KDDBSSCCCCCCCCCAWWAABBK.......",
    "......................KKDDBSSSSCCCCCCCAWWAABKK.....",
    "........................KKDDDBBSSSSCCCCCAWWABBK....",
    "..........................KKKDDDDBBSSSSCCCCWWABK...",
    ".............................KKKKDDDDDBSSSCCCWABK..",
    ".................................KKKKKDDDDDBCCCAAK.",
    "......................................KKKKKDDDDCCAK",
    "...........................................KKKKDDDK",
    "...............................................KKK."
  ] };
  const lower3 = { x: -29, y: -5, rows: [
    "..............................KKKKKKKKK........................",
    ".....................KKKKKKKKKBBBBBBBBBKKKK....................",
    "....................KBBEBSSSSSSSSSSSSSBBBBBKKKK................",
    "...................KKRRREEAAAAACCCCCCCSSSSCBBBBKKKK............",
    ".....KKKKKKKKKK..KKRRRRRREMAAAAAAACCCCCCCCSSSSCBBBBKKKK........",
    "...KKRRRRRRRRREKKRRRRRRRREEAAAAAAAAAAACCCCCCCCSSSSCCBBBKKKK....",
    "..KRRRWWWWPPPPRRERRRRRRRREMAAAAAAAAAAAAAAACCCCCCCCSSSCCCCABKKK.",
    ".KRRRPPPPPPPPPPRRERRRRRREEMAAAAAAAAWWWWWAAAAAAAAAAAWWWWWWCCCAAK",
    ".KRRPPPPPMMMMPPRRREERRREEMMBAAAAAAAAAAAAWWWWWWWWWWWAAAAAAABDDDK",
    "KRRRPPPMMMMMMMMRRRREMEEMMMMDBBBAAAAAAAAAAAAAAAAAAABBBBBDDDDKKK.",
    "KRRRRPMMKKKKKKMMRRRREMMMMMKKDDDDDBBBBBBBBBBBBBBBBBBDDDDKKKK....",
    "KRRRRMMK......KMMRRREMMMMK..KKKKKDDDDDDDDDDDDDDDDDDKKKK........",
    "KRRRRMK........KMMRREEKKK........KKKKKKKKKKKKKKKKKK............",
    "KMRRRMK.........KMRREEK........................................",
    "KMERRMK.........KMREEEK........................................",
    "KMMERRMK........KMREEMK........................................",
    ".KMEERRMK......KMREEEMK........................................",
    ".KMMMEERMKKKKKKMEEEEMK.........................................",
    "..KMMMEEEEMMMMEEEEEMMK.........................................",
    "...KMMMMEEEEEEEEEMMMK..........................................",
    "....KMMMMMMMMMMMMMMK...........................................",
    ".....KKMMMMMMMMMMMK............................................",
    ".......KKMMMMMMMKK.............................................",
    ".........KKKKKKK..............................................."
  ] };
  const upper4 = { x: -23, y: -23, rows: [
    ".....KKKKKKKKKK........................................",
    "...KKRRRRRRRRREKK......................................",
    "..KRRRWWWWPPPPRREK.....................................",
    ".KRRRPPPPPPPPPPRREKK...................................",
    ".KRRPPPPPMMMMPPRRREEK..................................",
    "KRRRPPPMMMMMMMMRRRREK..................................",
    "KRRRRPMMKKKKKKMMRRRREK.................................",
    "KRRRRMMK......KMMRRREK.................................",
    "KRRRRMK........KMMRREEK................................",
    "KMRRRMK.........KMRREEK................................",
    "KMERRMK.........KMREEEK................................",
    "KMMERRMK........KMREEMK................................",
    ".KMEERRMK......KMREEEMK................................",
    ".KMMMEERMKKKKKKMEEEEMK.................................",
    "..KMMMEEEEMMMMEEEEEMMK.................................",
    "...KMMMMEEEEEEEEEMMEMK.................................",
    "....KMMMMMMMMMMMMMREEK.................................",
    ".....KKMMMMMMMMMRRRREMK................................",
    ".......KKMMMMMRRRRRREEKK...............................",
    ".........KKKKKMRRRRREEBBKKKK...........................",
    ".............KMRRRRREMABBBBBKKKK.......................",
    ".............KMMRRREEMAAAAAAABBBKK.....................",
    "..............KMMMEMMMAAAAAAAAABBBKK...................",
    ".............KBBMMMMMAAAAAAAAWWAABBBKKK................",
    ".............KDDBBSSAAAAAAAAAAAWWWAABBBKK..............",
    "..............KKDDBBSSAACCCAAAAAAAWWWWBBBKK............",
    "................KKDDDBSSSCCCCCCAAAAAAAWWBBBKK..........",
    "..................KKKDDBBSSCCCCCCCCAAAAAWWBBBK.........",
    ".....................KKDDDBSSSSCCCCCCCCAAAWWBBKK.......",
    ".......................KKKDDBBCSSSSSCCCCCCCAWWBBKK.....",
    "..........................KKDDDDBBBBSSSSSSCCCCWWBBK....",
    "............................KKKKDDDDDDBBBBSSSCCCWCBKK..",
    "................................KKKKKKDDDDDDBBBACCCCBK.",
    "......................................KKKKKKDDDDDDBAAAK",
    "............................................KKKKKKDDDDK",
    "..................................................KKKK."
  ] };
  const lower4 = { x: -30, y: -5, rows: [
    ".......................KKKKKKKK................................",
    "......................KBBBBBBBBKKKKKKKKKK......................",
    ".....KKKKKKKKKK....KKKEEEBBSSSSSSBBBBBBBBKKK...................",
    "...KKRRRRRRRRREKKKKRRRRRREEAAAAAASSSSSSSBBBBKK.................",
    "..KRRRWWWWPPPPRRERRRRRRRRREMAAAACCCCCCCCSSSBBBKKK..............",
    ".KRRRPPPPPPPPPPRRERRRRRRRREEAAAAAAACCCCCCCCSSSBBBKKK...........",
    ".KRRPPPPPMMMMPPRRREERRRRRREMAAAAAAAAAAACCCCCCCSSSBBBKKK........",
    "KRRRPPPMMMMMMMMRRRRERRRRREEMAAAAAAAAAAAAAAACCCCCCSSSBBBKK......",
    "KRRRRPMMKKKKKKMMRRRREMEEEMMMBAAAAAAAWWWWWAAAAAAACCCCSSCCBKKK...",
    "KRRRRMMK......KMMRRREMMMMMMMDDDAAAAAAAAAAWWWWWWWWWWWWWWWWWCBKK.",
    "KRRRRMK........KMMRREEMMMMMKKKKDDDBBBBBAAAAAAAAAAAAAAAAAAACCCAK",
    "KMRRRMK.........KMRREEKKKKK....KKKDDDDDDDDBBBBBBBBBBBBBDDDDDDDK",
    "KMERRMK.........KMREEEK...........KKKKKKKKDDDDDDDDDDDDDKKKKKKK.",
    "KMMERRMK........KMREEMK...................KKKKKKKKKKKKK........",
    ".KMEERRMK......KMREEEMK........................................",
    ".KMMMEERMKKKKKKMEEEEMK.........................................",
    "..KMMMEEEEMMMMEEEEEMMK.........................................",
    "...KMMMMEEEEEEEEEMMMK..........................................",
    "....KMMMMMMMMMMMMMMK...........................................",
    ".....KKMMMMMMMMMMMK............................................",
    ".......KKMMMMMMMKK.............................................",
    ".........KKKKKKK..............................................."
  ] };
  const upper5 = { x: -24, y: -22, rows: [
    ".....KKKKKKKKKK..........................................",
    "...KKRRRRRRRRREKK........................................",
    "..KRRRWWWWPPPPRREK.......................................",
    ".KRRRPPPPPPPPPPRREKK.....................................",
    ".KRRPPPPPMMMMPPRRREEK....................................",
    "KRRRPPPMMMMMMMMRRRREK....................................",
    "KRRRRPMMKKKKKKMMRRRREK...................................",
    "KRRRRMMK......KMMRRREK...................................",
    "KRRRRMK........KMMRREEK..................................",
    "KMRRRMK.........KMRREEK..................................",
    "KMERRMK.........KMREEEK..................................",
    "KMMERRMK........KMREEMK..................................",
    ".KMEERRMK......KMREEEMK..................................",
    ".KMMMEERMKKKKKKMEEEEMK...................................",
    "..KMMMEEEEMMMMEEEEEMMK...................................",
    "...KMMMMEEEEEEEEEMMEMK...................................",
    "....KMMMMMMMMMMMMMRREEK..................................",
    ".....KKMMMMMMMMMRRRRREMK.................................",
    ".......KKMMMMMRRRRRRREEBKKKKKKKKK........................",
    ".........KKKKKMRRRRRREMAAAAAAABBBKKK.....................",
    ".............KMMRRRREEMAAAAAAAAAABBBKKK..................",
    ".............KMMMMEEMMMAAAAAAAAAAAAABBBKKK...............",
    "..............KBMMMMMMAAAAAAAAWWWAAAAAABBBKK.............",
    "..............KBBBBSSAAAAAAAAAAAAWWWWWAAAABBKK...........",
    "..............KDDBBBBSSSACCCCCCCAAAAAAWWWWAABBKK.........",
    "...............KKDDDBBBBSSCCCCCCCCCCCCCCAAWWAAABKK.......",
    ".................KKKDDDBBBSSSCCCCCCCCCCCCCCCWWWAABKK.....",
    "....................KKKDDDBBBSSSSSSSSSCCCCCCCCCWWAAAKK...",
    ".......................KKKDDDBBBBBBCCCSSSSSSSSSCCWWCAAKK.",
    "..........................KKKDDDDDDDDDDDDDDBBBBCCCCCCCAAK",
    ".............................KKKKKKKKKKKKKKDDDDDDDDDDDDDK",
    "...........................................KKKKKKKKKKKKK."
  ] };
  const lower5 = { x: -30, y: -5, rows: [
    ".......................KKKK....................................",
    ".....KKKKKKKKKK......KKEEBBKKKKKKKK............................",
    "...KKRRRRRRRRREKKKKKKRRRREESSSSSSBBKKKKKK......................",
    "..KRRRWWWWPPPPRRERRRRRRRRREMAAAAASSSSSSBBKK....................",
    ".KRRRPPPPPPPPPPRRERRRRRRRREEAAAACCCCCCCSSBBKKK.................",
    ".KRRPPPPPMMMMPPRRREERRRRRREMAAAAAACCCCCCCSSCBBKK...............",
    "KRRRPPPMMMMMMMMRRRRERRRRREEMAAAAAAAAACCCCCCSSCBBKK.............",
    "KRRRRPMMKKKKKKMMRRRRERREEMMMAAAAAAAAAAAACCCCCSSCBBKKK..........",
    "KRRRRMMK......KMMRRREEEMMMMBBBAAAAAWWWAAAAACCCCSSCCBBKK........",
    "KRRRRMK........KMMRREEMMMMMDDDBBAAAAAAWWWWWAAACCCSSCCABKKK.....",
    "KMRRRMK.........KMRREEMMMKKKKKDDDBBBAAAAAAAWWWWWWWWSSCCCABKK...",
    "KMERRMK.........KMREEEKKK.....KKKDDDDBBBBBAAAAAAAAAWWWWWWCAAKK.",
    "KMMERRMK........KMREEMK..........KKKKDDDDBBBBBBBBBBBBAAAAACCAAK",
    ".KMEERRMK......KMREEEMK..............KKKKDDDDBBBBBBBBBBDDDDDDDK",
    ".KMMMEERMKKKKKKMEEEEMK...................KKKKDDDDDDDDDDKKKKKKK.",
    "..KMMMEEEEMMMMEEEEEMMK.......................KKKKKKKKKK........",
    "...KMMMMEEEEEEEEEMMMK..........................................",
    "....KMMMMMMMMMMMMMMK...........................................",
    ".....KKMMMMMMMMMMMK............................................",
    ".......KKMMMMMMMKK.............................................",
    ".........KKKKKKK..............................................."
  ] };
  const pivot = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKCAAKK..",
    ".KCCCCAASK.",
    "KCCCCCWDSBK",
    "KCCCWWDASBK",
    "KAAWDDASSBK",
    "KAADAASSBDK",
    "KSSSSSSBBDK",
    ".KBBBBBDDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 42, 1, 1);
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
    const t = frame % 48;
    const cut=pulse(t,4,10,12,18)+pulse(t,19,24,26,34);
    const n=Math.round(5*cut);
    paint([lower0,lower1,lower2,lower3,lower4,lower5][n]);
    paint([upper0,upper1,upper2,upper3,upper4,upper5][n]);
    paint(pivot);
    return canvas;
  };
})();
return scissors_plain_iso;
},
function(){
const handsaw_iso = (() => {
  // のこぎり　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", O: "#c36b32", H: "#703422",
    T: "#e99147", I: "#ffc779", J: "#9c4926"
  };
  const blade = { x: 10, y: -2, rows: [
    ".....................................KK.........",
    "...................................KKBSK........",
    ".................................KKBWCSSK.......",
    "................................KBWWCCCSBK......",
    "..............................KKWWCCCCCCSK......",
    "............................KKBWCCCCCCCCCSK.....",
    "..........................KKBWWCCCCCCCCCCSBK....",
    ".........................KBWWCCCCCCCCCCCCCSK....",
    ".......................KKWWCCCCWCCCCWCCCCCCBK...",
    ".....................KKBWCCCCWWCCCWWCCCCCCASK...",
    "....................KBWWCCCWWWCCWWWWCCCCAAAASKK.",
    "..................KKWWCCCCWWWCWWWWWCCCCAAAAAABSK",
    "................KKBWCCCCWWWWWWWWWWCCCAAAAAAASCSK",
    "..............KKBWWCCCWWWWWWWWWWWWCCAAAAAAACCSSK",
    ".............KBWWCCCCWWWWWWWWWWWWCCAAAAAASCSSSSK",
    "...........KKBWCCCCWWWWWWWCWWWWWCAAAAAAASCBSSSSK",
    ".........KKBWWCCCWWWWWWWWCWWWWWCAAAAAAACCSSBSSSK",
    "........KBWWCCCWWWWWWWWWCWWWWWAAAAAAASCSSSSKBBSK",
    "......KKWWCCCCWWWWWWWWCCWWWWCAAAAAAASCBSSSSKKKBK",
    "....KKBWCCCCWWWWWWWWWCCCWWWAAAAAAAACCSSBSSSK..K.",
    "..KKBWWCCCWWWWWWWWWCCCCWWWAAAAAAASCSSSSKBBSK....",
    ".KBWWCCCCWWWWWWWWWCCCCWWWAAAAAAASCBSSSSKKKBK....",
    "KBWCCCCCCWWWWSBSCCCCCWWWAAAAAAACCSSBSSSK..K.....",
    "KBSACCCCCWWWWBBBCCCCCWAAAAAAAACSSSSBBBSK........",
    ".KSACCCCCWWWWSBSCCCCWAAAAAAASCBSSSSKKKBK........",
    ".KBSACCCCWWWCCCCCCCWAAAAAAACCSSBSSSK..K.........",
    "..KSACCCCWCCCCCCCAAAAAAAAACSSSSBBBSK............",
    "..KBAACCCCCCCCCCAAAAAAAASCBSSSSBKKBK............",
    "...KSACCCCCCCCAAAAAAAAACCSSBSSSK..K.............",
    "...KBAACCCCAAAAAAAAAAACSSSSBBBSK................",
    "....KAAAAAAAAAAAAAAASCBSSSSBKKBK................",
    "....KAAAAAAAAAAAAAACCSSBSSSK..K.................",
    "....KBAAAAAAAAAAAACSSSSSBBSK....................",
    ".....KAAAAAAAAAASCBSSSSBBKBK....................",
    ".....KBSSSAAAAACCSSBSSSBK.K.....................",
    "......KBSSSSSSCSSSSSBBSK........................",
    "......KBSSSSSBBSSSSBBBBK........................",
    ".......KBBBBBSSBSSSBKKK.........................",
    ".......KBBBBBBBBBBSK............................",
    "........KBBBBBBBBBBK............................",
    "........KBBBBBBBBKK.............................",
    ".........KKKKKKKK..............................."
  ] };
  const grip = { x: -2, y: 16, rows: [
    "................KKKK.............",
    "..............KKJJJJK............",
    "............KKJJTOJJJK...........",
    "...........KJJTTITOJJK...........",
    ".........KKJTTIITTTJJJK..........",
    ".......KKJTTIITTTTHHHJJK.........",
    ".....KKJTTTITTTTTHCCAHJK.........",
    "....KJJTTIITTTTTTHAAAHJJK........",
    "...KJJTIITTTTTTTTHAAAHJJK........",
    "..KJJTITTTTTTTHHTTHHHTOJJK.......",
    "..KJTITTTTTTTHHHHHHTTTTJJJK......",
    ".KJTITTTTTTHHHHHHHHHTOOOJJK......",
    "KJTITTTTTTHHHHHHHHHHOOOOOJJK.....",
    "KJITTTTTTHHHHHHHHHHHHOOOOJJJK....",
    "KJOTTTTHHHHHHHHKHHHHHOOOOOJJK....",
    "KJOOTTHHHHHHHKK.KHHHHHOOOOOJJK...",
    "KJJOOTHHHHHHK...KHHHHHOOOOOJJK...",
    "KJJOOTHHHHKK.....KHHHHHOOHHHJJK..",
    "KJJOIOHHKK.......KHHHHHOHCCAHJJK.",
    "KJJOOIOHK.........KHHHHHHAAAHJJK.",
    "KHJJOIOHHK.........KHHHHHAAAHOJJK",
    "KHJJOOIOHHK........KHHHHHHHHOJJJK",
    ".KHJJOIOOHK.........KHHHOOOOJJJHK",
    ".KHJJJOIOHHK.......KKHOOOOHJJJJHK",
    "..KHJJOIOOHHK.....KHHOOOOHJJJJHK.",
    "..KHJJJOIOOHK...KKHOOOOOHJJJJJHK.",
    "...KHJJJIOOHHKKKHHOOOTOHJJJJJHK..",
    "...KHJJJOIIOHHHHOOOOTHHJJJJHHHK..",
    "....KHJJJOOIIOOOOOTTHJJJJJHHHK...",
    "....KHJJJJJOOIIOOTHHJJJJHHHKK....",
    ".....KHJJJJJJTTTTHJJJJJHHHK......",
    ".....KHHHJJJJJJJJJJJJHHHKK.......",
    "......KHHHHJJJJJJJJJHHHK.........",
    ".......KKHHHHJJJJJHHHKK..........",
    ".........KKHHHHHHHHHK............",
    "...........KKHHHHHKK.............",
    ".............KKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const t = frame % 48;
    const cut=pulse(t,4,10,11,18)+pulse(t,19,25,26,34);
    const x=Math.round(4*cut),y=-Math.round(3*cut);
    paint(blade,x,y);
    paint(grip,x,y);
    return canvas;
  };
})();
return handsaw_iso;
},
function(){
const pliers_iso = (() => {
  // ペンチ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", R: "#fa3440", E: "#cb1930",
    M: "#8a152c", P: "#ff8c7b", H: "#733828"
  };
  const inner0 = { x: -17, y: -24, rows: [
    "............................K.....",
    "..........................KKBK....",
    ".........................KBBBCKK..",
    ".......................KKBBBCBDBK.",
    "......................KBBBCCSDBDDK",
    "....................KKBBSCCSADDBDK",
    "...................KBBSSCCSABDDDDK",
    ".................KKBSSCCCCADDBBDK.",
    "................KBSSSCCCAABDDDDDK.",
    "...............KBSSCCCCASDDBBDDK..",
    "...............KBSCCCCASSDDDDDK...",
    "..............KBSSSCCCSSDBDDDDK...",
    "..............KBSSSSCDDDDDBDDK....",
    ".............KBBSSASDDDDDDDDDK....",
    ".............KBSSSADDDDDDDDDK.....",
    ".............KBSSAAADDDDDDDK......",
    ".............KBSSAAAADDDDDDK......",
    ".............KBSAAAAAADDDDK.......",
    ".............KBBAAAAAASDBK........",
    "............KBBAAAAAAASBBK........",
    "............KBBAAAAAAASBBK........",
    "...........KBBAAAAAAASSBBK........",
    "..........KBBBAAAAAAASSBDK........",
    ".........KBBBAAAAAAAASBBDK........",
    ".........KBBBAAAAAAAASBBK.........",
    "........KBBBSSAAAAAAASBBK.........",
    "........KBBSSSAAAAAAASBBK.........",
    "........KBSSSSAAAAAAASBBK.........",
    "........KDBSSSAAAAAAASBBK.........",
    "........KDBBSSSAAAAAAASBK.........",
    ".........KBBBSSAAAAAAASBK.........",
    ".........KBBBBSAAAAAAASBK.........",
    ".........KDBBBBAMMMMMASBK.........",
    ".........KDBBBBMMMMMMMSBK.........",
    "..........KBBBHMMMMMMMHBK.........",
    "..........KDBBHMMMMMMMHBK.........",
    "..........KDDBMEREEEMMHBK.........",
    "...........KDHRRRRREEMHDK.........",
    "............KRRMMRREEMHDK.........",
    "............KRRRRMMMEMHK..........",
    "...........KRRRRRRREMMHK..........",
    "...........KRRRRRRREEMMK..........",
    ".........KKRRRRRRPEEMHMK..........",
    "........KERERRRRPREEMHK...........",
    ".......KRRERRRRRPEEMHMK...........",
    ".....KKRRERRRRRPREEMMMK...........",
    "....KERRERRRRRPREEMMMK............",
    "...KRRRERRRRRPREEMMMK.............",
    "..KRRRERRRRPPREEMMMK..............",
    ".KRRRERRRRPREEEMMMMK..............",
    ".KRRERRRRPREEMMMMMK...............",
    "KMRRRRRRPREEMMMMMK................",
    "KMRRRRRREEEMMMMMK.................",
    "KMRRRRREEMMMMMKK..................",
    "KMMEEEEEMMMMMK....................",
    "KMMMMMMMMMMMK.....................",
    ".KMMMMMMMMKK......................",
    ".KMMMMMMMK........................",
    "..KKMMMKK.........................",
    "....KKK..........................."
  ] };
  const outer0 = { x: -36, y: -12, rows: [
    "..........................................................KK...",
    ".......................................................KKKBDK..",
    ".....................................................KKBDDDBDK.",
    "..................................................KKKDDDBDDBDCK",
    "........................KKKKKK.................KKKBDDBDDDBDCCCK",
    "................KKKKKKKKBBBBBBKKKKKKKKKKKKKKKKKBDDBDDDBDDDACCBK",
    "..............KKERRMEEMMMMBBBBBBBBBBBBBBBBBBBBDDDDDBDDBDCACCBDK",
    "............KKERRRRMREEMMMMAAASSBBBBBBBBBBBBDDDDDDDBDDDCACCBDDK",
    "...........KERRRRRRRMEEMMMMHAAAAAASSSSSSSSSSSDDDDDDDDCAACCBDDK.",
    ".........KKRRRRRRRRRMEEMMMMHAAAAAAAAAAAAASSSSSDDDDDSCACCCBDDK..",
    "........KERRRRRRPPRRMEEMMMMHAAAAAAAAAAAAAAAAAADDDDCCACCSSBDK...",
    ".......KRRRRRPPPRRRRRMEMMMMHAAAAAAAAAAAAAAAAAAADDCCCCCSSBDK....",
    ".....KKRRRRRPRRRRRREEMMMMMHHAAAAAAAAAAAAAAAAAAAASSCCCSSBDDK....",
    "....KERRRRRPRRRRREEEMMMHHHHSAAAAAAAAAAAAAAAAAAAAASSCSSBDDK.....",
    "...KRRRRRPPRRRREEEMMMHHHHHBBSSSAAAAAAAAAAAAAAAASSSSSSBDDK......",
    "..KRRRRRPRRRRREEMMMMMMMMBBBBBSSSSAAAAAAAAAASSSSSSBBBBDDK.......",
    ".KRRRRRPRRRREEEMMMMMMMMMDBBBBBSSSSSAAAABBBDBBBBBBBBDDDK........",
    ".KRRRRPRRRREEEMMMMMKKKKKDDBBBBBSSSSBBBBBDDDDDBBBDDDDDK.........",
    "KMRRRRRRRREEMMMMMKK.....KDDDBBBBSBBBBBDDDDKDDDDDDDDKK..........",
    "KMRRRRRREEEMMMMMK........KDDDDBBBBBBDDDDKK.KKDDDKKK............",
    "KMRRRRREEEMMMMKK..........KKDDDDBBDDDDKK.....KKK...............",
    "KMMEEEEEMMMMMK..............KKDDDDDDKK.........................",
    "KMMMMMMMMMMMK.................KKDDKK...........................",
    ".KMMMMMMMMKK....................KK.............................",
    ".KMMMMMMMK.....................................................",
    "..KKMMMKK......................................................",
    "....KKK........................................................"
  ] };
  const inner1 = { x: -19, y: -23, rows: [
    "...............................K.....",
    ".............................KKBKK...",
    "...........................KKBBCCCK..",
    "..........................KBBCCCCBDK.",
    "........................KKBSCCCASDBDK",
    "......................KKBSSCCAASDDDBK",
    "....................KKBSSCCCACSBDDBDK",
    "...................KBSSSCCCACDDDBBDDK",
    "..................KBSSCCCAASDBDDDDDK.",
    ".................KBBSCCCACSDDDBBDDK..",
    ".................KBSSSCCCSDBDDDBDK...",
    "................KBBSSSSCDDDDBBDDK....",
    "................KBBSSASDDDDDDDDDK....",
    "...............KBBSSAADDDDDDDDDK.....",
    "...............KBBSSAAADDDDDBDK......",
    "...............KDBSAAAAADDDDDK.......",
    "...............KDBSAAAAADDDBDK.......",
    "................KBAAAAAASDBBK........",
    "...............KBAAAAAAASSBDK........",
    "..............KBBAAAAAAASBBDK........",
    ".............KBBAAAAAAASSBBK.........",
    ".............KBBAAAAAAASSBBK.........",
    "............KBBAAAAAAAASSBBK.........",
    "...........KBBBAAAAAAAASBBDK.........",
    "..........KBBBSAAAAAAAASBBDK.........",
    "..........KBBSSSAAAAAAASBBK..........",
    "..........KBSSSSAAAAAAASBBK..........",
    "..........KBBSSSAAAAAAASBBK..........",
    "..........KDBBSSAAAAAAASBBK..........",
    "..........KDBBSSAAAAAAASBBK..........",
    "...........KBBBSSAAAAAASBBK..........",
    "...........KBBBBSMMMMMASBDK..........",
    "...........KBBBBMMMMMMMSBDK..........",
    "...........KDBBHMMMMMMMHBK...........",
    "...........KDDBMMMMMMMMHBK...........",
    "............KDHMEREEEMMHBK...........",
    ".............KMRRRRREEMHDK...........",
    "............KHRRMMRREEMHDK...........",
    "............KRRRRRMMMEMHK............",
    "............KRRRRRRREMMMK............",
    "..........KKRRRRRRRREEMMK............",
    ".........KERRRRRRRPEEMMK.............",
    ".......KKRRRERRRRPEEMMMK.............",
    "......KERRRERRRRPREEMMK..............",
    "....KKRRREERRRRPREEMMMK..............",
    "...KERRRERRRRRPREEMMMK...............",
    "..KRRRRERRRRRPREEMMMK................",
    ".KRRREERRRRPPEEEMMMMK................",
    ".KRRERRRRRPREEMMMMMK.................",
    "KMRRRRRRRPEEEMMMMMK..................",
    "KMRRRRRRPEEMMMMMMK...................",
    "KMRRRRREEEMMMMMKK....................",
    "KMMEEEEEMMMMMMK......................",
    "KMMMMMMMMMMMKK.......................",
    ".KMMMMMMMMMK.........................",
    ".KMMMMMMMKK..........................",
    "..KKMMMKK............................",
    "....KKK.............................."
  ] };
  const outer1 = { x: -35, y: -13, rows: [
    "........................................................KK....",
    "......................................................KKDBK...",
    "....................................................KKDDDDBK..",
    "..................................................KKDDBDDDBCK.",
    "................................................KKDBDDDBACCCK.",
    "..............................................KKDBDDBDDACCCBBK",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBDBDACCCBBDK",
    "...............KKKMMMMMMMBBBBBBBBBBBBBBBBBBBDDDDDDBDDACCCSBDDK",
    ".............KKERRMEEMMMMMSSSSSBBBBBBBBBBBDDDDDDDDDSACCCSBDDK.",
    "...........KKERRRRMREEMMMMHAAASSSSSSSSSSSSSDDDDDDDSACCCSBDDK..",
    "..........KERRRRRRRMEEMMMMHAAAAAAAAAAAAAAAAADDDDDCACCCSBBDK...",
    ".........KRRRRRRRRRMEEMMMMHAAAAAAAAAAAAAAAAAAADDCCCCCSBBDK....",
    "........KRRRRRRRPRRMEEMMMMHAAAAAAAAAAAAAAAAAAAASSCCCSSBDDK....",
    ".......KRRRRRRPPRRRRMEMMMHHAAAAAAAAAAAAAAAAAAAAASSCSSBDDK.....",
    "......KRRRRRPPRRRREEMMHHHHAAAAAAAAAAAAAAAAAAAASSSSSSBDDK......",
    ".....KRRRRRPRRRREEEMMMHHHBBSAAAAAAAAAAAAAAASSSSSSBBBDDK.......",
    "....KRRRRRPRRREEEMMMHHBBBBBSSSSAAAAAAAAABBBBBBBBBBDDDK........",
    "...KRRRRPPRRREEMMMMMMMDBBBBBSSSSSSAAABBBBDDDBBBBDDDDK.........",
    "..KRRRRPRRRREEMMMMMMMMDDBBBBBSSSSSBBBBBDDDDDDDDDDDKK..........",
    ".KRRRRPRRRREEMMMMMKKKKKDDDBBBBSSSBBBBBDDDKKKDDDDKK............",
    ".KRRRPRRRREEMMMMKK.....KDDDDDBBSBBBBDDDKK...KKKK..............",
    "KMRRRRRRREEMMMMK........KKDDDDDDBBDDDDK.......................",
    "KMRRRRRREEMMMMK...........KKKDDDDDDDKK........................",
    "KMRRRRREEMMMMK...............KKKDDKK..........................",
    "KMMEEEEEMMMMK...................KK............................",
    "KMMMMMMMMMMK..................................................",
    ".KMMMMMMMMK...................................................",
    ".KMMMMMMMK....................................................",
    "..KKMMMKK.....................................................",
    "....KKK......................................................."
  ] };
  const inner2 = { x: -21, y: -22, rows: [
    "..................................KK....",
    "................................KKBBK...",
    "..............................KKBBSCCK..",
    "............................KKBBSCCCBDK.",
    "..........................KKBBSCCCASDBDK",
    "........................KKBSSCCCAABDDDBK",
    "......................KKBSSCCCAASDDBDDDK",
    ".....................KBSSCCCAASSBDDDBDDK",
    "....................KBBSCCCACSDDDBDDDKK.",
    "....................KBSSSCCCSDDDDDBDDK..",
    "...................KBBSSSCDDDDBDDDDDK...",
    "..................KBBSSASDDDDDDBBDDK....",
    "..................KBBSAAADDDDDDDDDK.....",
    "..................KBSSAAAADDDDDDDK......",
    "..................KBSAAAAAADDDDDK.......",
    "..................KBSAAAAAADDDDDK.......",
    ".................KBBAAAAAAASDBDK........",
    "................KBBAAAAAAASSBBK.........",
    "...............KBBBAAAAAAASBBDK.........",
    "...............KBBAAAAAAAASBBDK.........",
    "..............KBBBAAAAAAAASBBK..........",
    ".............KBBBAAAAAAAASSBBK..........",
    "............KBBBSAAAAAAAASBBDK..........",
    "............KBSSSAAAAAAAASBBDK..........",
    "............KSSSSAAAAAAAASBBK...........",
    "............KBSSSSAAAAAAASBBK...........",
    "............KBSSSSAAAAAAASBBK...........",
    "............KDBSSSAAAAAAASBDK...........",
    "............KDBBSSAAAAAAABBDK...........",
    ".............KBBBSAAAAAAABBK............",
    ".............KBBBSMMMMMAABBK............",
    ".............KBBBMMMMMMMABBK............",
    ".............KDBHMMMMMMMHBDK............",
    ".............KDBMMMMMMMMHBDK............",
    "..............KHMEREEEMMHBK.............",
    "..............KMRRMRREEMHDK.............",
    ".............KHRRRRMREEMHDK.............",
    ".............KRRRRRRMMEMHK..............",
    "...........KKRRRRRRRREMMMK..............",
    ".........KKERRRRRRRRREEMMK..............",
    "........KERRRERRRRPREEMMK...............",
    "......KKRRRRERRRRPREEMMMK...............",
    "....KKERRREERRRRRPEEMMMK................",
    "...KERRRRERRRRRRPEEMMMMK................",
    "..KRRRRRERRRRRPPEEMMMMK.................",
    ".KRRRREERRRRRPEEEMMMMK..................",
    ".KRRRERRRRRPPEEMMMMMK...................",
    "KMRRRRRRRPPEEMMMMMMK....................",
    "KMRRRRRRPEEEMMMMMMK.....................",
    "KMRRRRREEEMMMMMMKK......................",
    "KMMEEEEEMMMMMMKK........................",
    "KMMMMMMMMMMMMK..........................",
    ".KMMMMMMMMMKK...........................",
    ".KMMMMMMMKK.............................",
    "..KKMMMKK...............................",
    "....KKK................................."
  ] };
  const outer2 = { x: -35, y: -15, rows: [
    ".........................................................K...",
    ".......................................................KKDK..",
    ".....................................................KKDBDDK.",
    "...................................................KKBDDDBDK.",
    ".................................................KKDDDBDDDCBK",
    "...............................................KKDDBDDBDACCBK",
    ".............................................KKDDDDDBDDACCBDK",
    ".......................................KKKKKKDDDBDDDBDACCSBDK",
    "......................KKKKKKKKKKKKKKKKKBBBBDDDDDDBDDSACCSBDK.",
    "..................KKKKBBBBBBBBBBBBBBBBBBBBDDDDDDDDDSACCSBDDK.",
    "...............KKKMMMMMMMBBBBBBBBBBBBBBBBSSDDDDDDSSACCCSDDK..",
    "..............KMERMEEMMMMMAAAASSSSSSSSSSSSSSDDDDDSACCCSBDK...",
    "............KKERRRMREEMMMMHAAAAAAAAAAAAAAAAAADDDDCCCCSBDK....",
    "...........KERRRRRRMEEMMMMHAAAAAAAAAAAAAAAAAAADDCCCCSBDDK....",
    "..........KRRRRRRRRMEEMMMMHAAAAAAAAAAAAAAAAAAAAASCCSSDDK.....",
    ".........KRRRRRRPRRRMEMMMMHAAAAAAAAAAAAAAAAAAASSSSSSBDK......",
    "........KRRRRRPPRRRRMEMMMHHAAAAAAAAAAAAAAAAASSSSSSBBDK.......",
    ".......KRRRRPPRRRRREEMHHHHSAAAAAAAAAAAAAAASSSSSBBBDDDK.......",
    "......KRRRRPRRRRREEEMMHHHBBSSSSAAAAAAAAABBBBBBBBDDDDK........",
    ".....KRRRRPRRRREEEMMMHBBBBBBSSSSSSSAAABBBBDDDDDDDDKK.........",
    "....KRRRRPRRRREEMMMMMMDBBBBBBSSSSSBBBBBBDDDDDDDDKK...........",
    "...KRRRRPRRRREEMMMMMMMDDBBBBBBSSSBBBBBDDDDKKKKKK.............",
    "..KRRRRPRRRREEMMMMMKKKKDDDDBBBBSBBBBDDDDKK...................",
    ".KRRRRPRRRREEMMMMKK....KDDDDDDDBBBDDDDKK.....................",
    ".KRRRRRRRREEMMMMK.......KKKDDDDDDDDDKK.......................",
    "KMRRRRRRREEMMMMK...........KKKKDDDKK.........................",
    "KMRRRRRREEMMMMK................KKK...........................",
    "KMRRRRREEMMMMK...............................................",
    "KMMEEEEEMMMMK................................................",
    "KMMMMMMMMMMK.................................................",
    ".KMMMMMMMMK..................................................",
    ".KMMMMMMMK...................................................",
    "..KKMMMKK....................................................",
    "....KKK......................................................"
  ] };
  const inner3 = { x: -22, y: -21, rows: [
    "....................................KK.....",
    "..................................KKBBK....",
    "...............................KKKBBCCCKK..",
    "............................KKKBBSCCCCBDBK.",
    "..........................KKBBSSCCCCASDBDDK",
    "........................KKBSSSCCCCAABDDDBDK",
    ".......................KBSSSCCCCAASDDBDDDDK",
    "......................KBBSCCCCAASSBDDDBDDK.",
    "......................KBSSCCCACSDDDBBDDDK..",
    ".....................KBBSSSCCCSDBDDDDDDK...",
    "....................KBBSSASCDDDDDBDDDDK....",
    "....................KBBSAAADDDDDDDDDDK.....",
    "....................KBSSAADDDDDDDDDDK......",
    "....................KBSAAAADDDDDDDDK.......",
    "....................KBAAAAAADDDDDDK........",
    "...................KBBAAAAAADDDBDK.........",
    "..................KBBAAAAAAASDBDK..........",
    ".................KBBAAAAAAASSBBDK..........",
    "................KBBAAAAAAAASBBBK...........",
    "...............KBBBAAAAAAAASBBBK...........",
    "..............KBBBAAAAAAAAASBBDK...........",
    ".............KBBBSAAAAAAAASBBBDK...........",
    ".............KBSSSAAAAAAAASBBBK............",
    ".............KSSSSAAAAAAAASBBDK............",
    ".............KBSSSAAAAAAAASBBDK............",
    ".............KBSSSAAAAAAAASBBK.............",
    ".............KBBSSAAAAAAAASBDK.............",
    ".............KBBBSSAAAAAASBBDK.............",
    ".............KBBBSSAAAAAASBBK..............",
    ".............KBBBBMMMMMAASBBK..............",
    ".............KBBBMMMMMMMASBDK..............",
    ".............KDBHMMMMMMMHBBDK..............",
    ".............KDBMMMMMMMMHBBK...............",
    "..............KHMEREEEMMHBDK...............",
    "..............KMRRMRREEMHBDK...............",
    ".............KHRRRRMREEMHDK................",
    ".............KRRRRRRMMEMHDK................",
    "...........KKRRRRRRRREMMMK.................",
    ".........KKERRRRRRRRREEMMK.................",
    ".......KKERRRERRRRPREEMMK..................",
    ".....KKERRREERRRRPREEMMMK..................",
    "...KKERRREERRRRRPREEMMMK...................",
    "..KERRREERRRRRRPREEMMMMK...................",
    ".KRRREERRRRRRPPREEMMMMK....................",
    ".KRRERRRRRRPPREEEMMMMK.....................",
    "KMRRRRRRRPPREEEMMMMMK......................",
    "KMRRRRRRPREEEMMMMMMK.......................",
    "KMRRRRRREEEMMMMMMMK........................",
    "KMMEEEEEEMMMMMMMKK.........................",
    "KMMMMMMMMMMMMMKK...........................",
    ".KMMMMMMMMMMKK.............................",
    ".KMMMMMMMMKK...............................",
    "..KKMMMMKK.................................",
    "....KKKK..................................."
  ] };
  const outer3 = { x: -34, y: -16, rows: [
    ".......................................................K....",
    ".....................................................KKDK...",
    "...................................................KKDBDDK..",
    "..................................................KBDDDBCBK.",
    "................................................KKDDBDDCCBK.",
    "...............................................KBBDDDBACCBBK",
    ".............................................KKDDDBDDACCBBDK",
    "...........................................KKDDBDDBDACCCBBDK",
    "......................................KKKKKBDDDDBDDSACCBBDK.",
    "...........................KKKKKKKKKKKBBBBDDDDDDDSSACCSBDDK.",
    ".....................KKKKKKBBBBBBBBBBBBBBDDDDDDDSSACCCBDDK..",
    ".................KKKKBBBBBBBBBBBBBBBBSSSSSDDDDDDSACCCBBDK...",
    "..............KKKMMMMMMMBSSSSSSSSSSSSSAAAAADDDDDCCCCSBDK....",
    ".............KMERMEEMMMMMAAAAAAAAAAAAAAAAAAADDDCCCCSBDDK....",
    "...........KKERRRMREEMMMMHAAAAAAAAAAAAAAAAAAAASSCCCSDDK.....",
    "..........KERRRRRRMEEMMMMHAAAAAAAAAAAAAAAAAAAAASSCSBDK......",
    ".........KRRRRRRRRMEEMMMMHAAAAAAAAAAAAAAAAAAASSSSBBDK.......",
    "........KRRRRRRPRRRMEMMMMHAAAAAAAAAAAAAAAAASSSBBBBDDK.......",
    ".......KRRRRRPPRRRRMEMMMHHAAAAAAAAAAAAAAABBBBBBBDDDK........",
    "......KRRRRPPRRRRREEMHHHHBSSAAAAAAAAAAABBDDBBBDDDDK.........",
    "......KRRRPRRRRREEEMMHHHBBBSSSSSSAAAABBBDDDDDDDDKK..........",
    ".....KRRRRPRRREEEMMMHMBBBBBBSSSSSSBBBBDDDKKDDDKK............",
    "....KRRRRPRRREEMMMMMMMDDBBBBBBSSSBBBBDDDK..KKK..............",
    "...KRRRRPRRREEMMMMMMMKDDDDDBBBBSBBBBDDKK....................",
    "...KRRRPRRRREEMMMMKKK.KKDDDDDDDBBBDDDK......................",
    "..KRRRRPRRREEMMMKK......KKKDDDDDDDDDK.......................",
    ".KRRRRPRRREEMMMK...........KKKKDDDKK........................",
    ".KRRRRRRREEMMMK................KKK..........................",
    "KMRRRRRREEEMMMK.............................................",
    "KMRRRRREEEMMMK..............................................",
    "KMRRRRREEMMMK...............................................",
    "KMMEEEEEMMMK................................................",
    "KMMMMMMMMMMK................................................",
    ".KMMMMMMMMK.................................................",
    ".KMMMMMMMK..................................................",
    "..KKMMMKK...................................................",
    "....KKK....................................................."
  ] };
  const inner4 = { x: -24, y: -21, rows: [
    ".......................................KK.....",
    ".....................................KKBBK....",
    "..................................KKKBBBBBK...",
    "...............................KKKBBBBBCCCCK..",
    ".............................KKBBBBBCCCCCCBBK.",
    "...........................KKBBBBSCCCCAADDDBDK",
    "..........................KBBBSCCCCCAASBDDDBDK",
    ".........................KBBSCCCCCAACDDDBBDDDK",
    "........................KBBSSCCCAACSDBDDDDDDK.",
    ".......................KBBBSSSCCCSDDDDBDBDDK..",
    "......................KBBBSSSSCDDDDBDDDBDDK...",
    "......................KBBBSSASDDDDDDBDDDDK....",
    "......................KBBSSAADDDDDDDDDDDK.....",
    "......................KBBSAAAADDDDDDDDKK......",
    "......................KBBAAAAADDDDBDDK........",
    ".....................KBBAAAAAASDDBDDK.........",
    "...................KKBBAAAAAAASDBBDK..........",
    "..................KBBBAAAAAAASSBBDK...........",
    ".................KBBBAAAAAAAASSBBDK...........",
    "................KBBBAAAAAAAAASBBDK............",
    "...............KBBBBAAAAAAAAASBBDK............",
    "...............KBBSSAAAAAAAASSBDK.............",
    "...............KSSSSAAAAAAAASBBDK.............",
    "...............KBSSSAAAAAAAASBDK..............",
    "...............KBSSSAAAAAAAASBDK..............",
    "...............KBBSSAAAAAAAABBK...............",
    "...............KBBSSAAAAAAASBBK...............",
    "...............KBBBSAAAAAAASBDK...............",
    "...............KBBBSAAAAAAASBDK...............",
    "...............KBBBBMMMMMAABBK................",
    "...............KDBBMMMMMMMSBBK................",
    "...............KDBMMMMMMMMHBBK................",
    "................KHMMMMMMMMHBDK................",
    "................KMEREEEMMMHBDK................",
    "..............KKERRMRREEMMHBK.................",
    ".............KERRRRRMREEMHHDK.................",
    "...........KKRRRRRRRRMEEMHMDK.................",
    ".........KKERRRRRRRRRRMEMHMK..................",
    ".......KKERRRERRRRRRRREMMMK...................",
    ".....KKERRREERRRRRRPREEMMMK...................",
    "...KKERRRRERRRRRRPPEEEMMMK....................",
    "..KERRRREERRRRRRPEEEMMMMK.....................",
    ".KRRRREERRRRRRPPEEMMMMMMK.....................",
    ".KRRRERRRRRRPPEEEMMMMMMK......................",
    "KMRRRRRRRRPPEEEMMMMMMKK.......................",
    "KMRRRRRRPPEEEMMMMMMKK.........................",
    "KMRRRRRREEEMMMMMMMK...........................",
    "KMMEEEEEEMMMMMMMKK............................",
    "KMMMMMMMMMMMMMKK..............................",
    ".KMMMMMMMMMMKK................................",
    ".KMMMMMMMMKK..................................",
    "..KKMMMMKK....................................",
    "....KKKK......................................"
  ] };
  const outer4 = { x: -33, y: -17, rows: [
    ".....................................................K....",
    "...................................................KKDK...",
    "..................................................KDBDDK..",
    ".................................................KBDDBBCK.",
    "...............................................KKDDBDSCBK.",
    "..............................................KBDDDBACSBBK",
    "............................................KKDDBDDACCBBDK",
    "...........................................KDBDDDBSACSBBDK",
    "..........................................KDDDBDDSACCBBDK.",
    ".......................................KKKDDDDBDSACCSBDDK.",
    "..................................KKKKKBDDDDDDDSCACCBBDK..",
    "..........................KKKKKKKKBBBBBDDDDDDDDCACCSBDK...",
    ".................KKKKKKKKKBBBBBBBBBSSSSSDDDDDDCCCCCBBDK...",
    "...............KKMMMMMMBBBBBSSSSSSSSSAAAADDDDCCCCCSBDK....",
    ".............KKMMMMMMMMMAAAAAAAAAAAAAAAAAAADDSCCCCBDDK....",
    "............KMEMEEEMMMMMHAAAAAAAAAAAAAAAAAAAASSSCSBDK.....",
    "..........KKERRRMREEMMMMHAAAAAAAAAAAAAAAAAAASSSSSBDK......",
    ".........KERRRRRRMEEMMMMHAAAAAAAAAAAAAAAAASSSSSBBDDK......",
    "........KRRRRRRRRMEEMMMMHAAAAAAAAAAAAAAASSSSSBBDDDK.......",
    ".......KRRRRRRPRRRMEMMMHHAAAAAAAAAAAAAABBBBBBDDDDK........",
    "......KRRRRRRPRRRREMMHHHAAAAAAAAAAAAABBBDDDDDDDKK.........",
    "......KRRRRRPRRRREEMHHHBBSSSSSSAAAABBBBDDDDDDKK...........",
    ".....KRRRRRPRRREEEMMHBBBBBBSSSSSSBBBBDDDKKKKK.............",
    "....KRRRRRPRREEEMMMMMBBBBBBBSSSSBBBBDDDK..................",
    "....KRRRRPRREEMMMMMMMDDBBBBBBBSBBBBDDKK...................",
    "...KRRRRPRRREEMMMMMKKDDDDDDDBBBBBDDDK.....................",
    "..KRRRRPRRREEMMMMKK..KKDDDDDDDDDDDDK......................",
    "..KRRRPRRREEMMMKK......KKKKKDDDDDKK.......................",
    ".KRRRPRRRREEMMK.............KKKKK.........................",
    ".KRRRRRRREEMMMK...........................................",
    "KMRRRRRREEMMMK............................................",
    "KMRRRRRREEMMK.............................................",
    "KMRRRRREEMMMK.............................................",
    "KMMEEEEEMMMK..............................................",
    "KMMMMMMMMMK...............................................",
    ".KMMMMMMMMK...............................................",
    ".KMMMMMMMK................................................",
    "..KKMMMKK.................................................",
    "....KKK..................................................."
  ] };
  const hinge = { x: -9, y: -8, rows: [
    ".......KKKKK.......",
    ".....KKAAASSKK.....",
    "...KKACCCCAASSKK...",
    "..KAACAAAAAASSSBK..",
    "..KACAADCCADSSSBK..",
    ".KACAADCCCCADSSBBK.",
    ".KAAADCCCCAASDSBBK.",
    "KSAAADACCAASBDSBBDK",
    "KSSAADAAAASSBDBBBDK",
    "KSSSSDDSSSSBDDBBDDK",
    ".KSSSDDDBBBDDDBDDK.",
    ".KBSSSDDDDDDDBBDDK.",
    "..KBBBBDDDDDBDDDK..",
    "..KDBBBBBBBBDDDDK..",
    "...KKDDBDDDDDDKK...",
    ".....KKDDDDDKK.....",
    ".......KKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 44, y + 34, 1, 1);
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
    const t = frame % 48;
    const press=pulse(t,5,16,22,34);
    const grip=Math.round(4*press);
    paint([inner0,inner1,inner2,inner3,inner4][grip]);
    paint([outer0,outer1,outer2,outer3,outer4][grip]);
    paint(hinge);
    return canvas;
  };
})();
return pliers_iso;
},
function(){
const bolt_iso = (() => {
  // ボルト　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };
  const shaft = { x: 12, y: 2, rows: [
    "................................KKKK...........",
    "...............................KACSSKK.........",
    "..............................KACAASSSKK.......",
    "............................KKACAAAAASSSK......",
    "...........................KACCAAAAAAAASSK.....",
    "..........................KACAAAAAAAAAASSSK....",
    ".........................KACAAAAAAAAAAAASSSK...",
    "........................KACAAAAAAAAAAAAASSSSK..",
    "......................KKACAAAAAAAAAAAAAAASSSK..",
    ".....................KAACAAAAAAAAAAAAAAAASSSSK.",
    "....................KAACAAAAAAAAAAAAAAAASSSSSK.",
    "...................KACCAAAAAAAAAAAAAAAASSSSBSSK",
    "..................KACAAAAAAAAAAAAAAAAASSSSBBSSK",
    "................KKACAAAAAAAAAAAAAAAASSSSSBBBBSK",
    "...............KAACAAAAAAAAAAAAAAAASSSSBBBBBBSK",
    "..............KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBK",
    ".............KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBK",
    "............KACCAAAAAAAAAAAAAAAASSSSBBBBBBBBBK.",
    "..........KKACAAAAAAAAAAAAAAAASSSSSBBBBBBBBBK..",
    ".........KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBBK...",
    "........KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBKK....",
    ".......KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBK......",
    "......KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBK.......",
    "....KKAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBK........",
    "...KAACCAAAAAAAAAAAAAAASSSSSBBBBBBBBBK.........",
    "..KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBBK..........",
    ".KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBBK...........",
    "KAACAAAAAAAAAAAAAAAASSSSBBBBBBBBBKK............",
    ".KAAAAAAAAAAAAAAAAASSSSBBBBBBBBBK..............",
    "..KAAAAAAAAAAAAAASSSSSBBBBBBBBBK...............",
    "..KAAAAAAAAAAAAASSSSSBBBBBBBBBK................",
    "...KAAAAAAAAAAASSSSBBBBBBBBBBK.................",
    "....KAAAAAAAAASSSSBBBBBBBBBBK..................",
    ".....KAAAAAAASSSSBBBBBBBBBBK...................",
    ".....KAAAAASSSSSBBBBBBBBBKK....................",
    "......KAAASSSSSBBBBBBBBBK......................",
    ".......KASSSSBBBBBBBBBBK.......................",
    "........KKSSBBBBBBBBBBK........................",
    "..........KBBBBBBBBBBK.........................",
    ".........KBBBBBBBBBBK..........................",
    "..........KBBBBBBBBK...........................",
    "...........KBBBBBKK............................",
    "............KBBBK..............................",
    ".............KBK...............................",
    "..............K................................"
  ] };
  const thread0 = { x: 20, y: 3, rows: [
    "........................WSSS.........",
    ".......................WWWWSS........",
    "......................SSWWWWSS.......",
    "....................SS..SSWWWSS......",
    "...................WWSSS.SSWWWS......",
    "..................SWWWWSS.SSWWWS.....",
    "..................SSSWWWSS.SSWWSS....",
    "................SS..SSWWWSS.SWWCS....",
    "..............CWWSSS.SSWWWS.SSCCCS...",
    ".............SSWWWWSS.SSWWSS.SSCCSB..",
    "..............SSSWWWSS.SWWWSS.SCCAB..",
    "...........WSS..SSWWWS..SWCCS.SBAABB.",
    "..........WWWWSS.SSWWWS.SSCCSS.BAAAB.",
    "........SSSWWWWSS.SSWWSS.SSCCB.BBAAB.",
    ".......SS..SSWWWSS.SWWWSS.SCAAB.BAAB.",
    "......CWSS..SSWWWS.SSCCCS.SBAAB.BAAAB",
    ".....WWWWWSS.SSWWWS.SSCCSB.BAABB.BASB",
    ".....SSWWWWSS.SWWWSS.SCCAB.BBAAB.BSS.",
    "..SSS..SSWWWS..SWWCS.SSAABB.BAAB.BS..",
    ".CWWSS..SSWWWS.SSCCCS.BAAAB.BAAB.....",
    "SSWWWWSS.SSWWSS.SSCCSB.BAAB.BASB.....",
    ".SSWWWWSS.SWWWSS.SCCAB.BAAAB.BS......",
    "...SSWWWS..SWCCS.SBAAB.BBAAB.B.......",
    "....SSWWWS.SSCCSS.BAAAB.BAAB.........",
    ".....SWWWSS.SCCCB.BBAAB.BASB.........",
    "......SWWWSS.SCABB.BAAB.BSS..........",
    "......SSWCCS.SBAAB.BAABBB............",
    ".......SSCCSS.BAABB.BASB.............",
    "........SCCCB.BBAAB.BSS..............",
    "........SSAABB.BAAB.BS...............",
    ".........BAAAB.BAAB.B................",
    "..........BAAB.BASB..................",
    "..........BAABB.BSB..................",
    "..........BBAAB.B....................",
    "...........BAAB......................",
    "...........BASB......................",
    "...........BSS.......................",
    "...........BS........................",
    "...........B........................."
  ] };
  const thread1 = { x: 21, y: 3, rows: [
    ".......................WWWW..........",
    "......................SSWWWWS........",
    ".....................S..SSWWWSS......",
    "...................CWSSS.SSWWWS......",
    "..................WWWWWSS.SSWWWS.....",
    "..................SSSWWWSS.SSWWSS....",
    "................SS..SSWWWSS.SWWCSS...",
    "...............WWSSS.SSWWWS.SSCCCS...",
    ".............SSWWWWSS.SSWWWS.SSCCSB..",
    "..............SSSWWWSS.SSWWSS.SCCAB..",
    "...........SSS..SSWWWS..SWCCS.SBAABB.",
    "..........WWWWSS.SSWWWS.SSCCSS.BAAAB.",
    ".........SSWWWWSS.SSWWSS.SSCCB.BBAAB.",
    ".......SS.SSSWWWSS.SWWWSS.SCAAB.BAABB",
    "......CWSS..SSWWWS..SWCCS.SBAAB.BBAAB",
    ".....CWWWWSS.SSWWWS.SSCCSS.BAABB.BASB",
    "....SSSWWWWSS.SSWWSS.SCCCB.BBAAB.BSS.",
    "...SS..SSWWWS..SWWCS..SAABB.BAAB.BS..",
    ".CWWSS..SSWWWS.SSCCCS.BBAAB.BAAB.B...",
    "SSWWWWSS.SSWWSS.SSCCSB.BAAB.BBSB.....",
    ".SSWWWWSS.SWWWSS.SCCAB.BAAAB.BS......",
    "...SSWWWS..SWCCS.SSAABBBBAAB.B.......",
    "....SSWWWS.SSCCSS.BAAAB.BAAB.........",
    ".....SSWWSS.SSCCB.BBAAB.BASB.........",
    "......SWWWSS.SCAAB.BAABBBSS..........",
    "......SSWCCS.SBAAB.BBAABBS...........",
    ".......SSCCSS.BAABB.BASB.............",
    "........SCCCB.BBAAB.BSS..............",
    "........SSCABB.BAAB.BS...............",
    ".........BAAAB.BAAB.B................",
    "..........BAAB.BBAB..................",
    "..........BAAAB.BSB..................",
    "..........BBAAB.BS...................",
    "...........BAAB......................",
    "...........BASB......................",
    "...........BSS.......................",
    "...........BS........................",
    "...........B........................."
  ] };
  const thread2 = { x: 22, y: 3, rows: [
    "......................SSWW..........",
    ".....................S..SSWW........",
    "....................WSSS.SSWWW......",
    "..................CWWWWSS.SSWWW.....",
    "..................SSSWWWSS.SSWWS....",
    "................SS..SSWWWSS.SWWCS...",
    "...............WWSSS.SSWWWS..SCCCS..",
    "..............SWWWWSS.SSWWWS.SSCCS..",
    "..............SSSWWWSS.SSWWSS.SCCAB.",
    "...........SSS..SSWWWSS.SWCCS.SSAAB.",
    "..........WWWWSS.SSWWWS.SSCCCS.BAAAB",
    ".........SSWWWWSS.SSWWSS.SSCCBBBBAAB",
    "..........SSSWWWSS.SWWWSS.SCAAB.BAAB",
    "......CWSS..SSWWWS..SWCCS.SBAAB.BBAA",
    ".....CWWWWSS.SSWWWS.SSCCSS.BAAAB.BAS",
    "....SSSWWWWSS.SSWWSS.SCCCB.BBAAB.BSS",
    "...SS..SSWWWS..SWWCSS.SCABB.BAAB.BS.",
    "..WWSS..SSWWWS.SSCCCS.BBAAB.BAAB.B..",
    "SWWWWWSS.SSWWSS.SSCCSB.BAABBBBAB....",
    ".SSWWWWSS.SWWWSS.SCCAB.BAAAB.BS.....",
    "...SSWWWS..SWWCS.SSAABB.BAAB.B......",
    "....SSWWWS.SSCCSS.BAAAB.BAAB........",
    ".....SSWWSS.SSCCB.BBAAB.BASB........",
    "......SWWWSS.SCAAB.BAABBBSS.........",
    "......SSWCCS.SBAAB.BBAABBS..........",
    ".......SSCCSS.BAABB.BASBB...........",
    "........SCCCB.BBAAB.BSS.............",
    "........SSCABB.BAAB.BS..............",
    ".........BBAAB.BAAB.B...............",
    "..........BAABBBBAB.................",
    "..........BAAAB.BSB.................",
    "..........BBAAB.BS..................",
    "...........BAAB.B...................",
    "...........BASB.....................",
    "...........BSS......................",
    "...........BS.......................",
    "...........B........................"
  ] };
  const thread3 = { x: 24, y: 3, rows: [
    "....................S..S..........",
    "...................WSSS.SS........",
    "..................WWWWSS.SSW......",
    "................SSSWWWWSS.SSW.....",
    "...............SS..SSWWWSS.SWW....",
    "..............WWSSS.SSWWWS..SCC...",
    ".............SWWWWSS.SSWWWS.SSCC..",
    ".............SSSWWWSS.SSWWSS.SCC..",
    "..........SSS..SSWWWSS.SWWCS.SSAA.",
    ".........CWWWSS.SSWWWS.SSCCCS.BAA.",
    "........SSWWWWSS.SSWWSS.SSCCBB.BAA",
    ".........SSSWWWSS.SWWWSS.SCAAB.BAA",
    "......WSS..SSWWWS..SWCCS.SBAAB.BBA",
    "....CWWWWSS.SSWWWS.SSCCSS.BAAAB.BA",
    "...SSSWWWWSS.SSWWSS.SCCCB.BBAAB.BS",
    "..SS..SSWWWSS.SWWCSS.SCABB.BAAB.BS",
    ".WWSS..SSWWWS.SSCCCS.BBAAB.BAABBB.",
    "WWWWWSS.SSWWSS.SSCCSB.BAABBBBAS...",
    "SSWWWWSS.SWWWSS.SCCAB.BBAAB.BSB...",
    "..SSWWWS..SWWCS.SSAABB.BAAB.B.....",
    "...SSWWWS.SSCCCS.BAAAB.BAAB.......",
    "....SSWWSS.SSCCSB.BAAB.BASB.......",
    ".....SWWWSS.SCCAB.BAABBBBS........",
    "......SWCCS.SBAAB.BBAAB.S.........",
    "......SSCCSS.BAAAB.BAABB..........",
    ".......SCCCB.BBAAB.BSSB...........",
    "........SCABB.BAAB.BS.............",
    "........SBAAB.BAABBB..............",
    ".........BAABBBBAS................",
    ".........BAAAB.BSB................",
    "..........BAAB.BS.................",
    "..........BAAB.B..................",
    "..........BASB....................",
    "..........BBS.....................",
    "...........B......................"
  ] };
  const head0 = { x: -2, y: 15, rows: [
    "................KKK..........................",
    "...............KBBBKKKK......................",
    "..............KWCCCBBBBKKKK..................",
    ".............KWCCCCCCCCBBBBKKKK..............",
    "...........KKWCCCCCCCCCCCCCBBBBKKK...........",
    "..........KWWCCCCCCCCCCCCCCCCCCBBSK..........",
    ".........KWCCCCCCCCCCCCCCCCCCCCCSBBK.........",
    "........KWCCCCCCCCCCCCCCCCCCCCCSBBBK.........",
    ".......KBBBCCCCCCCCCCCCCCCCCCCSBBBBBK........",
    "......KWWWWBBBBCCCCCCCCCCCCCSSBBBBBBK........",
    "......KWWWWWWWWBBBBCCCCCCCCSBBBBBBBBBK.......",
    ".....KWWCCCWWWWWWWWBBBBCCCSBBBBBBBBBBBK......",
    ".....KWWCCCCCCCWWWWWWWWBBBBBBBBBBBBBBBK......",
    "....KWWCCCCCCCCCCCCWWWWWWWBBBBBBBBBBBBBK.....",
    "....KWWCCCCCCCCCCCCCCCCWWSBBBBBBBBBBBBBK.....",
    "...KWWCCCCCCCCCCCCCCCCCAAASBBBBBBBBBBBBBK....",
    "...KWWCCCCCCCCCCCCCCCCAAAASBBBBBBBBBBBBBK....",
    "..KWWCCCCCCCCCCCCCCCCAAAAAASBBBBBBBBBBBBBK...",
    "..KWWCCCCCCCCCCCCCCCAAAAAAASSBBBBBBBBBBBBBK..",
    ".KWWCCCCCCCCCCCCCCCAAAAAAAAASBBBBBBBBBBBBBK..",
    ".KWWCCCCCCCCCCCCCCAAAAAAAAAAASBBBBBBBBBBBBBK.",
    "KAACCCCCCCCCCCCCCAAAAAAAAAAAASBBBBBBBBBBBBBK.",
    ".KAACCCCCCCCCCCCAAAAAAAAAAAAAASBBBBBBBBBBBBSK",
    ".KAACCCCCCCCCCCAAAAAAAAAAAAAAASBBBBBBBBBBBSK.",
    "..KAACCCCCCCCCAAAAAAAAAAAAAAAAASBBBBBBBBBSBK.",
    "..KAACCCCCCCCAAAAAAAAAAAAAAAAASSSBBBBBBBSBK..",
    "...KAACCCCCCAAAAAAAAAAAAAAAAASSSSBBBBBSSBBK..",
    "....KAACCCCAAAAAAAAAAAAAAAAASSSSSSBBBSBBBK...",
    "....KAACCCAAAAAAAAAAAAAAAAASSSSSSSBBSBBBBK...",
    ".....KAACAAAAAAAAAAAAAAAAASSSSSSSSSBBBBBK....",
    ".....KAAAAAAAAAAAAAAAAAAASSSSSSSSBBBBBBBK....",
    "......KAAAAAAAAAAAAAAAAASSSSSSSSSBBBBBBK.....",
    "......KAAAAAAAAAAAAAAAASSSSSSSSSBBBBBBBK.....",
    ".......KAAAAAAAAAAAAAASSSSSSSSSSBBBBBBK......",
    "........KAAAAAAAAAAAASSSSSSSSSSBBBBBBBK......",
    "........KAAAAAAAAAAASSSSSSSSSSSBBBBBSK.......",
    ".........KAAAAAAAAASSSSSSSSSSSBBBBBSK........",
    ".........KAABBAAAASSSSSSSSSSSSBBBBSK.........",
    "..........KBBBBBBBSSSSSSSSSSSBBBBSK..........",
    "...........KKKBBBBBBBBSSSSSSSBBSSK...........",
    "..............KKKKBBBBBBBBSSBBSKK............",
    "..................KKKKBBBBBBBBK..............",
    "......................KKKKBBBK...............",
    "..........................KKK................"
  ] };
  const head1 = { x: -1, y: 16, rows: [
    ".............KKKK..........................",
    "............KBBBBKKKKKKKK..................",
    "...........KWCCCCBBBBBBBBKKKKK.............",
    "..........KWCCCCCCCCCCCCCBBBBSK............",
    "........KKWCCCCCCCCCCCCCCCCCSSBK...........",
    ".......KWWCCCCCCCCCCCCCCCCSSSSSBK..........",
    "......KWCCCCCCCCCCCCCCCCCSSSSSSBK..........",
    ".....KWCCCCCCCCCCCCCCCCCSSSSSSSSBK.........",
    "....KBBBBBBBBCCCCCCCCCSSSSSSSSSSSBK........",
    "....KWWWWWWWWBBBBBBBBBSSSSSSSSSSSSBK.......",
    "...KWWWWWWWWWWWWWWWWWWBSSSSSSSSSSSSBK......",
    "...KWWWCCCCCCCWWWWWWWWSBSSSSSSSSSSSBK......",
    "...KWWCCCCCCCCCCCCCCCCCBSSSSSSSSSSSSBK.....",
    "...KWWCCCCCCCCCCCCCCCCCSBSSSSSSSSSSSSBK....",
    "..KWWWCCCCCCCCCCCCCCCCAASBSSSSSSSSSSSSBK...",
    "..KWWCCCCCCCCCCCCCCCCAAAASBSSSSSSSSSSSSBK..",
    "..KWWCCCCCCCCCCCCCCCAAAAAABSSSSSSSSSSSSBK..",
    "..KWWCCCCCCCCCCCCCCAAAAAAASBSSSSSSSSSSSSBK.",
    ".KWWWCCCCCCCCCCCCCAAAAAAAAASBSSSSSSSSSSSSSK",
    ".KWWCCCCCCCCCCCCCAAAAAAAAAAASBSSSSSSSSSSSBK",
    ".KWWCCCCCCCCCCCCAAAAAAAAAAAASBSSSSSSSSSSBK.",
    ".KWWCCCCCCCCCCCAAAAAAAAAAAAAASBSSSSSSSSBBK.",
    "KWWCCCCCCCCCCCAAAAAAAAAAAAAAAASBSSSSSSBBBK.",
    "KAACCCCCCCCCCAAAAAAAAAAAAAAAAASSBSSSBBBBBK.",
    ".KAACCCCCCCCAAAAAAAAAAAAAAAAASSSBSSBBBBBK..",
    "..KACCCCCCCAAAAAAAAAAAAAAAAASSSSSBBBBBBBK..",
    "..KAACCCCCAAAAAAAAAAAAAAAAASSSSSBBBBBBBBK..",
    "...KAACCCAAAAAAAAAAAAAAAAASSSSSBBBBBBBBBK..",
    "....KAACAAAAAAAAAAAAAAAAASSSSSSBBBBBBBBK...",
    ".....KAAAAAAAAAAAAAAAAAASSSSSSSBBBBBBBBK...",
    ".....KAAAAAAAAAAAAAAAAASSSSSSSBBBBBBBBBK...",
    "......KAAAAAAAAAAAAAAASSSSSSSSBBBBBBBBBK...",
    ".......KAAAAAAAAAAAAASSSSSSSSSBBBBBBBBK....",
    "........KAAAAAAAAAAASSSSSSSSSSBBBBBBBSK....",
    "........KAAAAAAAAAASSSSSSSSSSBBBBBBBSK.....",
    ".........KAAAAAAAASSSSSSSSSSSBBBBBBSK......",
    "..........KAAAAAASSSSSSSSSSSSBBBBBSK.......",
    "...........KAAAASSSSSSSSSSSSBBBBSSK........",
    "...........KABBBBBBBSSSSSSSSBBBSKK.........",
    "............KBBBBBBBBBBBBBBBBBSK...........",
    ".............KKKKKKKKBBBBBBBBBK............",
    ".....................KKKKKKKKK............."
  ] };
  const head2 = { x: 0, y: 16, rows: [
    "......................KKKK...............",
    "..............KKKKKKKKBBBSK..............",
    "..........KKKKBBBBBBBBWWSSBK.............",
    ".........KBBBBWWWWWWWWWSSSSBK............",
    "........KWWWWWWWWWWWWWSSSSSSBK...........",
    ".......KWWWWWWWWWWWWSSSSSSSSSBK..........",
    ".....KKWWWWWWWWWWWWSSSSSSSSSSSBK.........",
    "....KWWWWWWWWWWWWWSSSSSSSSSSSSSBK........",
    "...KWWWWWWWWWWBBBBSSSSSSSSSSSSSSBK.......",
    "..KWWWBBBBBBBBWWWWBSSSSSSSSSSSSSSBK......",
    ".KBBBBWWWWWWWWWWWWABSSSSSSSSSSSSSSBK.....",
    ".KWWWWWWWWWWWWCCCCCABSSSSSSSSSSSSSSBK....",
    ".KWWWWWWCCCCCCCCCCCCABSSSSSSSSSSSSSSBK...",
    ".KWWCCCCCCCCCCCCCCCCCABSSSSSSSSSSSSSSBK..",
    ".KWWCCCCCCCCCCCCCCCCCAABSSSSSSSSSSSSSSBK.",
    ".KWWCCCCCCCCCCCCCCCCAAAABSSSSSSSSSSSSSSSK",
    ".KWWCCCCCCCCCCCCCCCAAAAAABSSSSSSSSSSSSSBK",
    ".KWWCCCCCCCCCCCCCCAAAAAAAABSSSSSSSSSSSBBK",
    ".KWWCCCCCCCCCCCCCAAAAAAAAAABSSSSSSSSSBBBK",
    "KWWWCCCCCCCCCCCCAAAAAAAAAAAABSSSSSSSBBBBK",
    "KWWCCCCCCCCCCCCAAAAAAAAAAAAAABSSSSBBBBBBK",
    "KWWCCCCCCCCCCCAAAAAAAAAAAAAAAABSSBBBBBBBK",
    "KWWCCCCCCCCCCAAAAAAAAAAAAAAAAAABBBBBBBBBK",
    "KWWCCCCCCCCCAAAAAAAAAAAAAAAAASBBBBBBBBBBK",
    "KWWCCCCCCCCAAAAAAAAAAAAAAAAASSBBBBBBBBBK.",
    "KWWCCCCCCCAAAAAAAAAAAAAAAAASSSBBBBBBBBBK.",
    "KSSCCCCCCAAAAAAAAAAAAAAAAASSSSBBBBBBBBBK.",
    ".KSSCCCCAAAAAAAAAAAAAAAAASSSSSBBBBBBBBBK.",
    "..KSSCCAAAAAAAAAAAAAAAAASSSSSSBBBBBBBBBK.",
    "...KSSAAAAAAAAAAAAAAAAASSSSSSSBBBBBBBBBK.",
    "....KSSAAAAAAAAAAAAAAASSSSSSSBBBBBBBBBBK.",
    ".....KSSAAAAAAAAAAAAASSSSSSSSBBBBBBBBBSK.",
    "......KSSAAAAAAAAAAASSSSSSSSSBBBBBBBBSK..",
    ".......KSSAAAAAAAAASSSSSSSSSSBBBBBBBSK...",
    "........KSSAAAAAAASSSSSSSSSSSBBBBBBSK....",
    ".........KSSAAAAASSSSSSSSSSSSBBBBSSK.....",
    "..........KSSAAASSSSSSSSSSSSSBBBSKK......",
    "...........KSSASSSSSSSSSSBBBBBBSK........",
    "............KSSSSSSBBBBBBBBBBBBK.........",
    ".............KSBBBBBBBBBBBBKKKK..........",
    "..............KBBBBKKKKKKKK..............",
    "...............KKKK......................"
  ] };
  const head3 = { x: 0, y: 15, rows: [
    ".....................KK..................",
    "...................KKBSK.................",
    "................KKKBBSSBKK...............",
    ".............KKKBBBWSSSSBBK..............",
    "...........KKBBBWWWSSSSSSSBK.............",
    ".........KKBBWWWWSSSSSSSSSSBKK...........",
    "........KBBWWWWWSSSSSSSSSSSSBBK..........",
    ".......KWWWWWWWSSSSSSSSSSSSSSSBK.........",
    "......KWWWWWWBBSSSSSSSSSSSSSSSSBKK.......",
    "....KKWWWWWBBWWBSSSSSSSSSSSSSSSSBBK......",
    "...KWWWWBBBWWWWWBBSSSSSSSSSSSSSSSSBK.....",
    "..KWWBBBWWWWWWCCCABSSSSSSSSSSSSSSSSBKK...",
    ".KWBBWWWWWWCCCCCCCABSSSSSSSSSSSSSSSSBBK..",
    "KBBWWWWWCCCCCCCCCCCCBBSSSSSSSSSSSSSSSSSK.",
    "KWWWWCCCCCCCCCCCCCCCCABSSSSSSSSSSSSSSSBK.",
    "KWWCCCCCCCCCCCCCCCCCCAABSSSSSSSSSSSSSBBK.",
    "KWWCCCCCCCCCCCCCCCCCAAAABBSSSSSSSSSSBBBK.",
    "KWWCCCCCCCCCCCCCCCCAAAAAAABSSSSSSSSBBBBK.",
    "KWWCCCCCCCCCCCCCCCAAAAAAAAABSSSSSBBBBBBK.",
    "KWWCCCCCCCCCCCCCCAAAAAAAAAAABBSSBBBBBBBK.",
    "KWWCCCCCCCCCCCCCAAAAAAAAAAAAAABBBBBBBBBK.",
    "KWWCCCCCCCCCCCCAAAAAAAAAAAAAAABBBBBBBBBK.",
    ".KWWCCCCCCCCCCAAAAAAAAAAAAAAABBBBBBBBBBBK",
    ".KWWCCCCCCCCCAAAAAAAAAAAAAAAABBBBBBBBBBBK",
    ".KWWCCCCCCCCAAAAAAAAAAAAAAAAABBBBBBBBBBBK",
    ".KWWCCCCCCCAAAAAAAAAAAAAAAAASBBBBBBBBBBBK",
    ".KWWCCCCCCAAAAAAAAAAAAAAAAASSBBBBBBBBBBBK",
    ".KWWCCCCCAAAAAAAAAAAAAAAAASSSBBBBBBBBBBBK",
    ".KWWCCCCAAAAAAAAAAAAAAAAASSSSBBBBBBBBBBBK",
    ".KWWCCCAAAAAAAAAAAAAAAAASSSSSSBBBBBBBBBBK",
    ".KSSSCAAAAAAAAAAAAAAAAASSSSSSSBBBBBBBBBSK",
    "..KSSSAAAAAAAAAAAAAAAASSSSSSSSBBBBBBBBSK.",
    "...KSSSAAAAAAAAAAAAAASSSSSSSSSBBBBBBBSK..",
    "....KKSSSAAAAAAAAAAASSSSSSSSSSBBBBBBSK...",
    "......KSSSAAAAAAAAASSSSSSSSSSSBBBBSSK....",
    ".......KSSSAAAAAAASSSSSSSSSSSSBBBSKK.....",
    "........KKSSAAAAASSSSSSSSSSSSSBBSK.......",
    "..........KSSAAASSSSSSSSSSSSBBBBK........",
    "...........KSSSSSSSSSSSSSBBBBBKK.........",
    "............KKSSSSSSSSBBBBBBKK...........",
    "..............KSSSSBBBBBBKKK.............",
    "...............KSSBBBBKKK................",
    "................KKBBKK...................",
    "..................KK....................."
  ] };
  const head4 = { x: -1, y: 15, rows: [
    ".....................K.....................",
    "...................KKSKK...................",
    ".................KKSSABBKK.................",
    "................KBSAAAAABBKK...............",
    "..............KKSSAAAAAAAABBK..............",
    "............KKBSAAAAAAAAAAAABKK............",
    "..........KKBSSAAAAAAAAAAAAAABBKK..........",
    ".........KBBBAAAAAAAAAAAAAAAAAABBKK........",
    "........KBBBWBBAAAAAAAAAAAAAAAAAABBKK......",
    ".......KWBWWWWABBAAAAAAAAAAAAAAAAAABBK.....",
    "......KWBWWWWWAAABAAAAAAAAAAAAAAAAAAASK....",
    "....KKBBWWWWWCCCAABBAAAAAAAAAAAAAAAASBK....",
    "...KWBWWWWWCCCCCCCAABBAAAAAAAAAAAAASBBK....",
    "..KWBWWWWCCCCCCCCCCCAABBAAAAAAAAAASBBBBK...",
    ".KBBWWWWCCCCCCCCCCCCCAAABAAAAAAASSBBBBBK...",
    "KBWWWWCCCCCCCCCCCCCCCCAAABBAAAASBBBBBBBK...",
    "KWWWCCCCCCCCCCCCCCCCCAAAAAABBASBBBBBBBBK...",
    "KWWCCCCCCCCCCCCCCCCCAAAAAAAAABBBBBBBBBBBK..",
    ".KWWCCCCCCCCCCCCCCCAAAAAAAAAABBBBBBBBBBBK..",
    ".KWWCCCCCCCCCCCCCCAAAAAAAAAABBBBBBBBBBBBK..",
    ".KWWCCCCCCCCCCCCCAAAAAAAAAAAABBBBBBBBBBBK..",
    ".KWWCCCCCCCCCCCCAAAAAAAAAAAAABBBBBBBBBBBK..",
    "..KWWCCCCCCCCCCAAAAAAAAAAAAAABBBBBBBBBBBBK.",
    "..KWWCCCCCCCCCAAAAAAAAAAAAAAABBBBBBBBBBBBK.",
    "..KWWCCCCCCCCAAAAAAAAAAAAAAAAABBBBBBBBBBBK.",
    "..KWWCCCCCCCAAAAAAAAAAAAAAAAASBBBBBBBBBBBK.",
    "..KWWWCCCCCAAAAAAAAAAAAAAAAASSBBBBBBBBBBBBK",
    "...KWWCCCCAAAAAAAAAAAAAAAAASSSBBBBBBBBBBBBK",
    "...KWWCCCAAAAAAAAAAAAAAAAASSSSSBBBBBBBBBBSK",
    "...KWWCCAAAAAAAAAAAAAAAAASSSSSSBBBBBBBBBSK.",
    "...KWWWAAAAAAAAAAAAAAAAASSSSSSSBBBBBBBBSK..",
    "....KWWAAAAAAAAAAAAAAAASSSSSSSSBBBBBBBSK...",
    "....KWWAAAAAAAAAAAAAAASSSSSSSSSSBBBBSSK....",
    "....KSSSAAAAAAAAAAAAASSSSSSSSSSSBBBSKK.....",
    ".....KSSSSAAAAAAAAAASSSSSSSSSSSSBBSK.......",
    "......KKSSSSAAAAAAASSSSSSSSSSSSBBBK........",
    "........KKSSSSAAAASSSSSSSSSSSBBBBK.........",
    "..........KSSSSAASSSSSSSSSSBBBBKK..........",
    "...........KKSSSSSSSSSSSSSBBBBK............",
    ".............KKSSSSSSSSSBBBBBK.............",
    "...............KKSSSSSBBBBBKK..............",
    ".................KSSSBBBBBK................",
    "..................KKSSBBBK.................",
    "....................KKBKK..................",
    "......................K...................."
  ] };
  const head5 = { x: -2, y: 15, rows: [
    "...................KK........................",
    "..................KBBKK......................",
    ".................KWAABBKK....................",
    "................KWAAAAABBKK..................",
    "..............KKWAAAAAAAABBKKK...............",
    ".............KWWAAAAAAAAAAABBBKK.............",
    "............KWAAAAAAAAAAAAAAAABBKK...........",
    "...........KWAAAAAAAAAAAAAAAAAAABBKK.........",
    "..........KBBAAAAAAAAAAAAAAAAAAAAABSK........",
    ".........KBWWBBAAAAAAAAAAAAAAAAAAASBK........",
    "........KBWWWCWBBAAAAAAAAAAAAAAAASBBBK.......",
    ".......KBWWWCCCCWBBAAAAAAAAAAAAASBBBBK.......",
    "......KBWWWCCCCCCCWBBBAAAAAAAASSBBBBBBK......",
    ".....KBWWWCCCCCCCCCCCWBBAAAAASBBBBBBBBK......",
    "....KBWWWCCCCCCCCCCCCCCWBBAASBBBBBBBBBBK.....",
    "...KBWWWCCCCCCCCCCCCCCCAAWBBBBBBBBBBBBBK.....",
    "..KBWWWCCCCCCCCCCCCCCCAAAAABBBBBBBBBBBBBK....",
    ".KBWWWCCCCCCCCCCCCCCCAAAAAASBBBBBBBBBBBBK....",
    "KBWWWCCCCCCCCCCCCCCCAAAAAAAABBBBBBBBBBBBBK...",
    "KAAWCCCCCCCCCCCCCCCAAAAAAAAASBBBBBBBBBBBBK...",
    ".KACCCCCCCCCCCCCCCAAAAAAAAAAABBBBBBBBBBBBBK..",
    ".KAACCCCCCCCCCCCCAAAAAAAAAAAASBBBBBBBBBBBBK..",
    "..KACCCCCCCCCCCCAAAAAAAAAAAAAABBBBBBBBBBBBBK.",
    "..KAACCCCCCCCCCAAAAAAAAAAAAAAASBBBBBBBBBBBBK.",
    "...KACCCCCCCCCAAAAAAAAAAAAAAAAABBBBBBBBBBBBBK",
    "...KAACCCCCCCAAAAAAAAAAAAAAAAASSBBBBBBBBBBBBK",
    "....KACCCCCCAAAAAAAAAAAAAAAAASSSBBBBBBBBBBBK.",
    "....KAACCCCAAAAAAAAAAAAAAAAASSSSSBBBBBBBBBK..",
    ".....KACCCAAAAAAAAAAAAAAAAASSSSSSBBBBBBBBK...",
    ".....KAACAAAAAAAAAAAAAAAAASSSSSSSSBBBBSBK....",
    "......KAAAAAAAAAAAAAAAAAASSSSSSSSSBBBSBK.....",
    "......KAAAAAAAAAAAAAAAAASSSSSSSSSSSBSBBK.....",
    ".......KAAAAAAAAAAAAAAASSSSSSSSSSBBBBBK......",
    ".......KAAAAAAAAAAAAAASSSSSSSSSSBBBBBK.......",
    "........KAAAAAAAAAAAASSSSSSSSSSBBBBBK........",
    "........KBBBAAAAAAAASSSSSSSSSSBBBBBK.........",
    ".........KKBBBAAAAASSSSSSSSSSBBBBSK..........",
    "...........KKBBBAASSSSSSSSSSBBBBSK...........",
    ".............KKBBBBSSSSSSSSBBBSSK............",
    "...............KKBBBBSSSSSBBBSKK.............",
    ".................KKKBBBSSBBBSK...............",
    "....................KKBBBBBSK................",
    "......................KKBBKK.................",
    "........................KK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const t = frame % 72;
    const turn=Math.floor(t/2);
    paint(shaft);
    paint([thread0,thread1,thread2,thread3][Math.floor(turn/9)]);
    paint([head0,head1,head2,head3,head4,head5][turn%6]);
    return canvas;
  };
})();
return bolt_iso;
},
function(){
const paintroller_iso = (() => {
  // ペイントローラー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#83add9", C: "#c5edff", W: "#fffef9", b: "#1957b7",
    a: "#183783", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };
  const rod = { x: 20, y: 12, rows: [
    "..................KKKKK.............",
    ".................KSSSSSKKKKKK.......",
    "................KBAAASSSSSSSSKKKK...",
    "................KBSSSAAAAAASSSSSSK..",
    "................KBBBBSSSSSSAAAASSSK.",
    ".................KBBBBBBBBBSSSSASSBK",
    "..................KKKBBBBBBBBBBWSSBK",
    ".....................KKKKKKBBBBWSSBK",
    "...........................KKKBWSSBK",
    ".............................KBWSSBK",
    ".............................KBWSSBK",
    ".............................KBWSSBK",
    ".............................KBWSSBK",
    ".............................KBWSSBK",
    ".............................KBWSSBK",
    ".............................KBASSBK",
    ".............................KBASSBK",
    ".........................KKKKSSASSBK",
    ".................KKKKKKKKSSSSAASSSBK",
    ".........KKKKKKKKSSSSSSSSAAAAASSSBBK",
    ".....KKKKSSSSWWWSAAAAAAAAASSSSSBBBK.",
    "...KKSSWWWWWWAAAAAAASSSSSSSBBBBBBK..",
    "..KSWWWAAAAAAASSSSSBBBBBBBBBBBBKK...",
    ".KCAAAAASSSBBBBBBBBBBBBBBBBKKKK.....",
    "KBCSSSSBBBBBBBBBBBBKKKKKKKK.........",
    "KBCSSBBBBBBKKKKKKKK.................",
    "KBCSSBBKKKK.........................",
    "KBSSSBK.............................",
    "KBBBBBK.............................",
    ".KBBBK..............................",
    "..KKK..............................."
  ] };
  const roller = { x: -2, y: -2, rows: [
    "........KKKK........................................",
    "......KKAAAAKKKK....................................",
    ".....KAAAAAAAAAAKKKK................................",
    "....KCCCAAAAAAAAAAAAKKKK............................",
    "...KWWWCCCCCAAAAAAAAAAAAKKKK........................",
    "..KWWWWWWWWCCCCCAAAAAAAAAAAAKKKK....................",
    ".KWWWWWWWWWWWWWCCCCCAAAAAAAAAAAAKKKK................",
    ".KWWWWWWWWWWWWWWWWWCCCCCAAAAAAAAAAAAKKKK............",
    "KCCCWWWWWWWWWWWWWWWWWWWCCCCCAAAAAAAAAAAAKKKKKK......",
    "KCCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCAAAAAAAACCCCCAKK....",
    "KCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCAACCAAAAAAAAK...",
    "KCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCAAAASSSAAABK..",
    "KnnCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWAAAASSSSSSAAK..",
    "KnnnnnnCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWAAASSSDDDSAABK.",
    "KnnnnnnnnnnCCCCCCCCCCCCCCCCCWWWWWWWWAAASSSDDSCCSAAK.",
    "KnnnnnnnnnnnnnnCCCCCCCCCCCCCCCCCWWWWAASSSDSSCCCCAAK.",
    "KAAnnnnnnnnnnnnnnnnCCCCCCCCCCCCCCCCAAASSDDSCCCCCAABK",
    "KAAAAAAnnnnnnnnnnnnnnnnCCCCCCCCCCCCAASSSDSSCCAAAAAB.",
    ".KAAAAAAAAAnnnnnnnnnnnnnnnnCCCCCCCCAASSDDSSCBAAABAB.",
    "..KAAAAAAAAAAAAnnnnnnnnnnnnnnnnCCCCAASSDDSSCBBBBBA..",
    "...KSAAAAAAAAAAAAAAnnnnnnnnnnnnnnnBAASSDDSSSBBBBBA..",
    "....KKSSSAAAAAAAAAAAAAAnnnnnnnnnnnBAASSDDDSSSBBBABK.",
    "......KKSSSSSAAAAAAAAAAAAAAnnnnnnnBAASSDDDDSSDDAABK.",
    "........KKKKSSSSSAAAAAAAAAAAAAAnnnnBASSSDDDDDDSABCK.",
    "............KKKKSSSSSAAAAAAAAAAAAAABASSSDDDDDSAABK..",
    "................KKKKSSSSSAAAAAAAAAABBASSSDDDSAABnK..",
    "....................KKKKSSSSSAAAAAAABASSSSSSAABBK...",
    "........................KKKKSSSSSAAABBBASSSABBBK....",
    "............................KKKKSSSSSBBBBBBBBAK.....",
    "................................KKKKSSSBBBBBAK......",
    "....................................KKKKSSSKK.......",
    "........................................KKK........."
  ] };
  const grip = { x: 14, y: 32, rows: [
    ".....KKKKKKKKK.....",
    "...KKdddddddddKK...",
    ".KKdddddddddddddKK.",
    "KddddWWWWdddddddddK",
    "KddWWdddddddddddddK",
    "KdddddddddddddddddK",
    "KccdddddddddddddaaK",
    "KcccddddddddddbbaaK",
    "KbbadddddddcccbbaaK",
    "KbbbaadddddcccaaaaK",
    ".KcbbcaaaaaaaaaaaK.",
    ".KccdcccccbbbabbaK.",
    ".KccdnndcccccbbbaK.",
    ".KccdnndcccccbbbaK.",
    ".KccdnndcccccbbbaK.",
    ".KccdnndcccccbbbaK.",
    ".KccdnndcccccaabaK.",
    ".KccdnndcDDDcbaaaK.",
    ".KccddddDKKKDbbaaK.",
    ".KacddddDK.KDbbbaK.",
    ".KacccccDK.KDbbbaK.",
    ".KabccccDK.KDbbbaK.",
    ".KbaccccDKKKDbbaaK.",
    "..KaaccccDDDbbaaK..",
    "...KaabcccbbbaaK...",
    "....KKaaaaaaaKK....",
    "......KKKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const t = frame % 48;
    const phase=t*Math.PI/24;
    const dy=Math.round(2.3*Math.sin(phase));
    paint(rod,0,dy);
    paint(roller,0,dy);
    for(let i=0;i<2;i++){
      const y=2+((i*7+14+Math.round(5*Math.sin(phase)))%14);
      const c=y<=8?"C":"A";
      for(let x=4+i;x<=30+i;x++){
        const v=y+Math.round((x-6)/4)+dy;
        dot(x,v,c);
        if(x>=10+i&&x<=13+i)dot(x,v+1,c);
      }
    }
    const x=40+Math.round(3*Math.cos(phase));
    const y=16+dy+Math.round(6*Math.sin(phase));
    dot(x,y,"W");
    paint(grip,0,dy);
    return canvas;
  };
})();
return paintroller_iso;
},
function(){
const soccerball_iso = (() => {
  // サッカーボール　96コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d162b", D: "#3b354a", B: "#565572", S: "#8386a4",
    A: "#a7b2cc", C: "#dde5f5", W: "#fffefb", a: "#261f36"
  };
  const leather = { x: -1, y: -1, rows: [
    "........................KKKKKKKKKKKKK........................",
    ".....................KKKWWWWWWWWWWCCCKKK.....................",
    "..................KKKWWWWWWWWWWWWWWWWWCCKKK..................",
    "................KKWWWWWWWWWWWWWWWWWWWWWWCCCKK................",
    "..............KKWWWWWWWWWWWWWWWWWWWWWWWWWWCCCKK..............",
    ".............KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK.............",
    "............KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK............",
    "...........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK...........",
    ".........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCKK.........",
    "........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK........",
    "........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK........",
    ".......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCK.......",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCK......",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK.....",
    "....KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK...",
    "..KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAK..",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAK..",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAK..",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAK.",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAASK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAASK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAASK",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASK",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASK",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASK",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSK",
    ".KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASK.",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASK.",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAASSK.",
    "..KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASK..",
    "..KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASSK..",
    "..KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAASBK..",
    "...KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAASSK...",
    "...KCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAASSBK...",
    "....KCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAAASSK....",
    "....KACCCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCAAAAASSBK....",
    ".....KACCCCCCCCCCWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCAAAAASSBK.....",
    "......KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSK......",
    ".......KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSK.......",
    "........KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSK........",
    "........KAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSBK........",
    ".........KKAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSSKK.........",
    "...........KAAACCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSSK...........",
    "............KAAAACCCCCCCCCCCCCCCCCCAAAAAAAASSSSBK............",
    ".............KSAAAAAAACCCCCCCCAAAAAAAAAAASSSSSBK.............",
    "..............KKSAAAAAAAAAAAAAAAAAAAAAASSSSSBKK..............",
    "................KKSSAAAAAAAAAAAAAAAASSSSSSBKK................",
    "..................KKKSSSAAAAAAASSSSSSSSBKKK..................",
    ".....................KKKSSSSSSSSSSSSBKKK.....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 96;
    const angle=t*Math.PI/48;
    const cs=Math.cos(angle),sn=Math.sin(angle);
    const lift=Math.round(3*Math.max(0,1-((t%48-14)/9)**2));
    const panels=[];
    const z=1/Math.sqrt(5);
    const ring=[];
    for(let i=0;i<10;i++){
      const arc=(i*.2+.5)*Math.PI;
      ring.push([2*z*Math.cos(arc),2*z*Math.sin(arc),i%2?-z:z]);
    }
    const poles=[[0,0,1],[0,0,-1]];
    const pent=3/(2+z),hex=1/(1+2*z);
    for(const axis of poles.concat(ring))panels.push(axis.map(n=>n*pent));
    for(let i=0;i<10;i++){
      const p=ring[i],q=ring[(i+2)%10];
      for(const third of [poles[i%2],ring[(i+1)%10]]){
        panels.push(p.map((n,j)=>(n+q[j]+third[j])*hex));
      }
    }
    each(leather,(x,y,c)=>{
      if(c==="K"){dot(x,y-lift,c);return;}
      const u=(x-29)/29.73,v=(y-29)/29.73;
      const depth=Math.sqrt(Math.max(0,1-u*u-v*v));
      const horizontal=.9763*u+.2164*v,tangent=.9763*v-.2164*u;
      const a=horizontal*cs-depth*sn;
      const b=depth*cs+horizontal*sn;
      const h=.9397*tangent-.342*b,w=.9397*b+.342*tangent;
      let best=-2,second=-2,panel=0;
      for(let j=0;j<panels.length;j++){
        const n=panels[j];
        const d=n[0]*a+n[1]*h+n[2]*w;
        if(d>best){second=best;best=d;panel=j;}
        else if(d>second)second=d;
      }
      const gap=best-second;
      const shade=c==="W"?"D":c==="C"?"a":"K";
      const edge=gap<.024+.025*(1-depth);
      let color=panel<12?shade:edge?"B":c;
      if(panel<12&&edge&&c!=="K")color="K";
      if(panel<12&&c==="W"&&gap>.09&&(x-17)**2+(y-14)**2<68)color="B";
      dot(x,y-lift,color);
    });
    return canvas;
  };
})();
return soccerball_iso;
},
function(){
const baseball_iso = (() => {
  // 野球ボール　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#22192c", B: "#6b5a73", S: "#9c909e", A: "#cdc5c6",
    C: "#f1e8dc", W: "#fffcf0", R: "#fc444b", E: "#d12434",
    M: "#94273a"
  };
  const leather = { x: -31, y: -31, rows: [
    "..........................KKKKKKKKKKK..........................",
    "......................KKKKCWWWWWWWCCCKKKK......................",
    "....................KKWWWWWWWWWWWWWWWWCCCKK....................",
    ".................KKKWWWWWWWWWWWWWWWWWWWWCCCKKK.................",
    "................KWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK................",
    "..............KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCKK..............",
    ".............KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK.............",
    "............KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK............",
    "..........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCKK..........",
    ".........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK.........",
    "........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK........",
    "........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCK........",
    ".......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK.......",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK......",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAK.....",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAK..",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAK..",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAK.",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAASK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASSK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASBK",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAASK.",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASSK.",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAASSK.",
    ".KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAASBK.",
    "..KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAASSK..",
    "..KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAAASSK..",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAASSK...",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAAASSK...",
    "...KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAAASSBK...",
    "....KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAAAASSBK....",
    ".....KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAAAAASSK.....",
    ".....KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAAAAASSBK.....",
    "......KCCCCCCWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAAAAASSBK......",
    ".......KCCCCCCCCWWWWWWWWWWWWWWCCCCCCCCCCCCCCCAAAAAAASSSK.......",
    "........KCCCCCCCCCCCCWWWCCCCCCCCCCCCCCCCCCCCAAAAAAASSSK........",
    "........KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSBK........",
    ".........KAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSBK.........",
    "..........KKACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSKK..........",
    "............KAACCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSBK............",
    ".............KAAAACCCCCCCCCCCCCCCCAAAAAAAAAAASSSBK.............",
    "..............KKAAAAAAACCCCCAAAAAAAAAAAAAAASSSBKK..............",
    "................KSAAAAAAAAAAAAAAAAAAAAAAASSSSBK................",
    ".................KKKAAAAAAAAAAAAAAAAAASSSSBKKK.................",
    "....................KKSAAAAAAAAAAASSSSSSBKK....................",
    "......................KKKKSSSSSSSSSSBKKKK......................",
    "..........................KKKKKKKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 60;
    const progress=Math.max(0,Math.min(1,(t-4)/42));
    const angle=Math.PI*(1-Math.cos(progress*Math.PI))+.18;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    paint(leather);
    const point=(x,y)=>[Math.round(x*cos-y*sin),Math.round(x*sin+y*cos)];
    for(const side of [-1,1]){
      const seam=y=>side*(10+.019*y*y);
      for(let y=-20;y<20;y+=3){
        const v=Math.min(20,y+3);
        line("M",...point(seam(y),y),...point(seam(v),v));
        line("E",...point(seam(y)-side,y),...point(seam(v)-side,v));
      }
      for(let y=-20;y<=20;y+=5){
        const x=seam(y),tilt=side*y*.038;
        const scale=Math.abs(y)===20?.68:1;
        const stitch=(u,v)=>point(x+(u+v*tilt)*scale,y+(v-u*tilt)*scale);
        const p=stitch(-3,1),q=stitch(2.3,-1.6);
        line("M",...p,...q,2);
        line("E",...p,...q);
        line("R",...p,...stitch(0,0));
      }
    }
    return canvas;
  };
})();
return baseball_iso;
},
function(){
const baseballbat_iso = (() => {
  // 野球バット　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c36b32", H: "#703422", T: "#efa85a",
    F: "#ffe6a9", I: "#ffd790", J: "#9c4926"
  };
  const bat = { x: -1, y: 4, rows: [
    "............................................HTJJ..........",
    "...........................................TTIIIII........",
    "..........................................HTTIIIIIII......",
    ".........................................HHTTIIIFIIII.....",
    "........................................HHOTTIIIIFIIII....",
    ".......................................HHOOTTFIIIIFIIIJ...",
    ".....................................HHHOOTJFTIIIIIIIIIJ..",
    "....................................HHHOOTFFTTTIIIIIIIIJ..",
    "...................................HHHOOTFTIJTTIIIIIIIIIJ.",
    "..................................HHHOOTFTIIIJTTIIIIIIIIJ.",
    ".................................HHOOOTFTIIIIOTTTIIITTTIJJ",
    "................................HHOOOTFIIIIIOTJTTTTIIIIIJJ",
    "...............................HHOOOFFIIIIIOTTTJJTTTTTTTJJ",
    "..............................HHOOOFTIIIIIOTTTTTJJTOOTTTJJ",
    ".............................HHOOTFTIIIIIOTTTTTTTOOJJTJJJJ",
    "............................HHOOTFTIIIIIOTTTTTTOOOOJJJJJJJ",
    "............................HHOOFTIIIIIOTTTTTOOOOOOJJJJJH.",
    "...........................HHOFFTIIIIOOTTTTTOOOOOOJJJHHH..",
    "..........................HHOFTTIIIIOTTTTTTOOOOOOJJJHH....",
    "..........................HOFTTIIIIOTTTTTTOOOOOOJJJHH.....",
    ".........................HHOTTIIIIOTTTTTOOOOOOOJJJHH......",
    "........................HHOOTIIIIOTTTTTOTOOOOOJJJHH.......",
    "........................HOOTTIIIOTTTTTOTOOOOJJJHHH........",
    ".......................HOOTTIIITOTTTTOOOOOOJJJHHH.........",
    "......................HHOTTIIITOTTTTOOOOOJJJJHHH..........",
    "......................HOTTIIITOTTTOOOOOJJJJJHHH...........",
    ".....................HOOTIIITOTTTOOOOOJOJJJHH.............",
    "....................HOOTIIITTTTTOOOOOOJJJHHH..............",
    "....................HOTIIITTTTOOOOOOOJJHHHH...............",
    "...................HOTIIITTTTOOOOOOJJJHHH.................",
    "..................HOTIIITTTTTOOOOJJJHHH...................",
    "..................OTTIITTTTTOOOOJJHHH.....................",
    ".................HOTIITTTTOOOOJJJHH.......................",
    "................HHTIITTTTOOOOJJHH.........................",
    "...............HHJHITTTTOOOJJHH...........................",
    "...............HJOTHTTOOOOJHH.............................",
    "..............HJJTOHJOOOJJH...............................",
    ".............HJJTOOJHJJJHH................................",
    "...........HHJOTOJJJJHHH..................................",
    "..........HHJOTOJJJHHH....................................",
    ".........HHJTTOJJJHH......................................",
    ".OIIIO..HHJTOOJJJH........................................",
    "OIIIIIIOJJTOOJJJH.........................................",
    "OJJIIIIIOTOOJJJH..........................................",
    "OJJJJIIIIOOJJJH...........................................",
    "TJJJJJIIIOHJHH............................................",
    "OTJJJJJIIIOHH.............................................",
    ".JTJJJJJIIOH..............................................",
    ".OTJJJJJJIOH..............................................",
    "..OTJJJJJJOH..............................................",
    "...OTJJJJJOH..............................................",
    "....HJJJJJHH..............................................",
    "......JJJJHH..............................................",
    "........JJ................................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 48;
    const swing=pulse(t,7,19,21,35);
    for(const edge of [true,false])each(bat,(x,y,c)=>{
      const rotate=Math.round(Math.max(x-7,0)*.135*swing);
      if(edge)disc("K",x,y+rotate,1);
      else dot(x,y+rotate,c);
    });
    return canvas;
  };
})();
return baseballbat_iso;
},
function(){
const fieldglove_iso = (() => {
  // 野球グローブ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#391725", O: "#ca6328", H: "#642627",
    T: "#f59641", I: "#ffe19c", J: "#914020"
  };
  const palm = { x: 4, y: 17, rows: [
    ".................KKKKKKKKKK................",
    "...............KKOOOOOOOOOOKKK.............",
    ".............KKOOOOOOOOOOOOOOOKK...........",
    "...........KKOOOOOOOOOOJJJJJOOOOK..........",
    "..........KOOOOOOOOJJJJHHHHHHHHJOK.........",
    ".........KOOOOOOOJJJJHHHHHHHHHHHHJK........",
    "........KOOOOOOJJJJHHHHHHHHHHHHHHHHK.......",
    ".......KOOOOOOJJJJHHHHHHHHHHHHHHHHHJK......",
    "......KOOOOOOJJJJHHHHHHHHHHHHHHHHHHHJK.....",
    ".....KOOOOOOJJJJHHHHHHHHHHHHHHHHHHHHHJK....",
    "....KHOOOOOOJJJHHHHHHHHHHHHHHHHHHHHHHJHK...",
    "...KHOOOOOOJJJJHHHHHHHHHHHHHHHHHHHHHHJJK...",
    "...KJOOOOOOJJJHHHHHHHHHHHHHHHHHHJJHHHJJHK..",
    "..KHOOOOOOJJJJHHHHHHHHHHHHHHHHJJJJHHHJJJK..",
    "..KJOOOOOOJJJJHHHHHHHHHHHHHHJJJJJJHHHJJJHK.",
    ".KHJOOOOOOJJJJHHHHHHHHHHHHJJJJJJJJJHJJJJJK.",
    ".KHJOOOOOOJJJJHHHHHHHHHHJJJJJJJJJJJHJJJJJK.",
    ".KJJOOOOOOJJJJHHHHHHHHHJJJJJJJJJJJJJJJJJJK.",
    ".KJJOOOOOOJJJJJHHHHHHJJJJJJJJJJJJJJJJJOJJHK",
    "KHJJOOOOOOJJJJJJHHHJJJJJJJJJJJJJJJJJJJOJJHK",
    "KHJJOOOOOOOJJJJJHHJJJJJJJJJJOOJJJJJJJOOJJHK",
    "KHJJOOOOOOOJJJJJJJJJJJJJOOOOJJJJJJJJJOOJJHK",
    "KHJJOOOOOOOOJJJJJJJJJJOOJJJJJJJJJJJJOOJJJHK",
    "KHJJJOOOOOOOOJJJJJJJJOJJJJJJJJJJJJJOOOJJJHK",
    "KHJJJOOOOOOOOJJJJJJJOJJJJJJJJJJJJJOOOJJJHK.",
    ".KJJJJOOOOOOJJJJJJJOJJJJJJJJJJTJOOOOOJJJHK.",
    ".KHJJJOOOOOOJJJJJJOJJJJJJJJJTTJJOOOOJJJJHK.",
    ".KHJJJJOOOOJJJJJJOJJJJJJJJTTJJJOOOOJJJJHHK.",
    ".KHHJJJJOOOJJJJJJJJJJJJJTTJJJJOOOOHHJJJHK..",
    "..KHJJJJJOJHJJJJJJJJJJTTJJJJJOOOHHHHJJHHK..",
    "..KHHJJJJJHHHJTTHTTTTTJJJJJJOOOHHHHJJHHK...",
    "...KHJJJJJJHHHJHHHJJJJJJJHHOOOHHHHHJJHHK...",
    "...KHHJHHHOHHHOOHHHHHHOOOHHHOOOHHHHJHHK....",
    "....KHHJHHHOHHHOHHHOHHHOOOHHHOOHHHJHHK.....",
    ".....KHHJHHHHHHTTHHHOHHHTTHHHOOHHHHHK......",
    "......KHHJHHOHOOOHHHTHHHOOOHHHHHHHHK.......",
    ".......KHHHHHOOOOOHOOOHHHOHHHHHHHHK........",
    "........KKHHHHHHHOOOOOHHHHHHHHHHKK.........",
    "..........KHHHHHHHHHHHHHHHHHHHHK...........",
    "...........KKKHHHHHHHHHHHHHHKKK............",
    "..............KHHHHHHHHHHKKK...............",
    "...............KKKKKKKKKK.................."
  ] };
  const web = { x: 27, y: 4, rows: [
    "....KKKK..................",
    "..KKHHHHKKKKK.............",
    ".KHHOTTHHHHHHKK...........",
    "KHHOOOOTTOOHHDHKK.........",
    "KHHHOOOOOTTOODHHHKK.......",
    "KHHHHHOOOOOODOOOHHDKK.....",
    ".KHHHHHHHOOOHTHTOODHHKK...",
    "..KHHHHHHHHHHTOOODTOOHHK..",
    "..KHJTOHHHHHHTOOOOOOTOOHK.",
    ".KHHOTTOJDHHTOHHHOOOOOOHK.",
    "KHHOOOOTTDJHTOHHHHHHOOHHK.",
    "KHHHOOOOOTTHTOJHHHHHHHHHHK",
    "KHHHHHOOODDTTOTDJTHHHHHHHK",
    ".KHHHHHHHOHDDTTTTTOOJDHHHK",
    ".KHJHHHHHHHTODDDTTTTJHHHHK",
    ".KHJTOOHHHHTOHOODDOOTTHHHK",
    ".KHHOTTJDHHTOHHHHOOOOOOHK.",
    "KHHOOOOTTHTOHHHHHHHHOOHHK.",
    "KHHHOOOOOHTOJDJHHHHHHHHK..",
    "KHHHHHOOOHTOTTTTOOHHHHHK..",
    "KHHHHHHHHHTOOOOTTOJHHHK...",
    "KHJTHHHHHTOHOOOOOTTTHHK...",
    ".KTOOJJHHTOHHHOOOOOOTTK...",
    "KJTOOJDJHHHHHHHHHOOOOOOK..",
    "KJTOOJDJJOJJHHHHHHHHOOHK..",
    "KJJOJJDDJJJDHHHHHHHHHHHK..",
    ".KJJJHDDHJHHHHHHHHHHHHK...",
    "..KJKKHHHHHHHHHHHKKKKK....",
    "...K..KHHHHHHHKKK.........",
    ".......KHHKKKK............",
    "........KK................"
  ] };
  const fingers = { x: -3, y: -3, rows: [
    "...............................KKK.......",
    ".............................KKHHHKK.....",
    ".....................KKK....KHHJJJHHK....",
    "...................KKHHHKK.KHJOOOJJJHK...",
    "..................KHHJJJHHKHOOOTTTOJJHK..",
    ".................KHJOOOJJJHHOTTTIITTJHHK.",
    "................KHOOOTTTOJHOTTIITTITJJHK.",
    "............KKKKHHOTTTIITTHOTTTTTTTITJHK.",
    "..........KKHHHKHOTTIITTITHOTTTTTTTTTJHK.",
    ".........KHHJJJHHOTTTTTTTHHOTTTTTTTTTJHK.",
    "........KHOOOOOJHOTTTTTTTHOOOTTTTTTTTJHK.",
    ".......KHOOOTTTOHOTTTTTTTHOOOTTTITTTTHHHK",
    "......KHOOTTTIITHOOTTTTTTHOOOOOHHITHHHHHK",
    "......KHOTTIITTIHHOTTTITTHOOOOOTHIHHHHHHK",
    "......KHOTTTTTTTHHOOOHHITHOOOTTHHHIHHHHK.",
    ".....KHHOTTTTTTTHHOOOTHIHHOOHHHHHHIHJHK..",
    "....KKHHOTTTTTTTTHOTTHHHIHOOHHHHHHHHJHK..",
    "...KHHJHOOTTTTTTTHHHHHHHHHOOHHHHOOHHHHK..",
    "..KHJOOHHOTTTITTTHHHHHHHHOOOOOOOOOJHJHK..",
    ".KHOOOTHHOOOHHITHHHHHHOOHOOOOOOOOOJJJHK..",
    "KHHOTTTIHOOOTHIHHHHOOOOOHOOOOOOOOOJJHHK..",
    "KHOTTIITHHTTHHHIHHHOOOOOHOOOOOOOOOJJHHK..",
    "KHOTTTTTHHHHHHHIHOHOOOOOHOOOOOOOOJJJHHK..",
    "KHOTTTTTHHHHHHHHHJHOOOOOHOOOOOOOOJJJHK...",
    "KHHTTTTTHHHHHOOHHHHOOOOOHHOOOOOOJJJHHK...",
    "KHHOTTTTTHHOOOOOHOHHOOOOHHOOOOOOJJJHHK...",
    "KHHHTTTITTHOOOOOOOHHOOOOHHHJOOOJJJHHHK...",
    ".KHHOOHHITHHOOOOOOHHOOOOOHHHHJJJHHHHK....",
    ".KHHHOTHIHHHOOOOOOOHOOOOOOHHHHHHHHHK.....",
    "..KHTTHHHIHHOOOOOOOHHOOOOOOHHHHHHHK......",
    ".KHHHHHHHIHHHOOOOOOHHOOOOOOJJJHHKK.......",
    ".KHHHHHHHHHHHOOOOOOHHHJOOOJJJHHHK........",
    ".KHHHHHOOHHHHOOOOOOOHHHHJJJHHHHK.........",
    "..KHHHHOOOHOHHOOOOOOOHHHHHHHHHHK.........",
    "...KKHHDOOOOHHOOOOOOOJHHHHHHHHK..........",
    "....KHHHDOOOOHHOOOOOOJJJHHJHHK...........",
    "....KHHHHDOOOHHHOOOOJJJHHHHHHK...........",
    "....KHHHHDOOOOHHHHJJJHHHHHHHK............",
    ".....KHHOHDOOOOHHHHHHHHHJHHK.............",
    ".....KHHHOODDOOOHHHHHHHJHHHK.............",
    ".....KHHHHOJODDJJJHHHJJHHHK..............",
    ".....KHHHHOHHJJDDHHHJJJHHHK..............",
    "......KHHHHOHHHHHDDJJJHHHK...............",
    ".......KHHHHOOHHHHJJJHHHK................",
    "........KHHHJJOOJJJJJHHHK................",
    ".........KHHHJJJOOJJHHHK.................",
    "..........KKHHJJJHHHHHHK.................",
    "............KHHHHHHHHHK..................",
    ".............KHHHHHHHHK..................",
    "..............KKKHHHHK...................",
    ".................KKKK...................."
  ] };
  const thumb = { x: 27, y: 15, rows: [
    ".........................J.......",
    "......................OOOOOJJ....",
    ".....................OOOTTTTJJ...",
    "....................OOTTIIITTJJ..",
    "...................OOOTITTTTTTJJ.",
    "..................OOOTITTTTTTTJJH",
    ".................HOOTTTTTTTTTTJJH",
    ".................OOTTITTTTTTTTJJJ",
    "................HOTTTITTTTITTOJJH",
    "................OHHHITTTTTITTJJJH",
    "...............OOHHHIHHHHITJOJJJH",
    "..............HOTHHIHHHHHIHHHJJHH",
    "..............OTTTTIHHHHHIHHHHHH.",
    ".............HTTTTTTTTTHIHHHHHHH.",
    "............TTTTTTTTTTOOIOJHHHH..",
    "...........TTTTTTTTTTOOOJOJJJHH..",
    "..........TTTTTTTTTTODOJOJJJHH...",
    "........TTTTTTTTTTTODDOJOJJJH....",
    ".......TTTTTTTTTTTOOODDOOJJHH....",
    "......TTTTTTITTTTOOOOJDDDOJH.....",
    "....TTTTTTTITTTTODOOOJJDDDDH.....",
    "...TTTTTTIITTTOODDOOJJJJJDH......",
    "..TTTTTTITTTTOOOODDOOJJJHH.......",
    ".TTTTTTITTTTOOOOOJDDDOJHH........",
    ".TTTTTTTTTOOODOOJOJDDDDH.........",
    "HTTTTTTTTOOODDOJJJJJJDH..........",
    "JOTTTTTTOOOOODDOOJJJHH...........",
    "JOOTTTOOOOOOJODDDOHHH............",
    "JOOOOOOOOOOJOJJDDDDH.............",
    "HJOOOOOOOOOOJJJJHD...............",
    "HJJOOOOOOOJJJJJHH................",
    "HHJJOOOOOJJJJJHH.................",
    ".HHJJJJJJJJJHHH..................",
    "..HHJJJJJJJHHH...................",
    "...HHHHJHHHH.....................",
    "....HHHHHHH......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const t = frame % 48;
    const squeeze=pulse(t,6,16,21,34);
    paint(palm);
    bend(web,(j,y)=>squeeze*(y-30)*.17);
    bend(fingers,(j,y)=>squeeze*(39-y)*.14);
    each(thumb,(x,y,c)=>disc("K",x+Math.round(squeeze*(y-44)*.32),y,1));
    bend(thumb,(j,y)=>squeeze*(y-44)*.32);
    return canvas;
  };
})();
return fieldglove_iso;
},
function(){
const tennisracket_iso = (() => {
  // テニスラケット　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", b: "#1957b7",
    a: "#183783", c: "#128fea", d: "#48d4fc"
  };
  const handle = { x: -3, y: 12, rows: [
    "........................KKK........................",
    ".......................KbbbK.......................",
    "......................KacbbaK......................",
    "......................KbcbbaK......................",
    ".....................KacbbbaK......................",
    ".....................KbcbbaaK......................",
    "....................KacbbbaK.......................",
    "....................KbdbbaaK.......................",
    "...................KacdbbaK........................",
    "...................KbdbbaaK........................",
    "..................KacdbbaK.........................",
    "..................KbdbbaaK.........................",
    ".................KacdbbaK..........................",
    ".................KbdbbaaK..........................",
    "................KacdbbaK...........................",
    "................KadbbaaK...........................",
    "................KbdbbaK............................",
    "...............KacdbbaK......................KKKK..",
    "...............KadbbaaK....................KKbbbbK.",
    "...............KadbbaK...................KKbbccbbaK",
    "...............KbdbbaK.................KKbbccbbbbaK",
    ".............KKadbbbaK...............KKbbccbbbbaaaK",
    "............KcccdbbaaK.............KKbbccbbbbaaaaK.",
    "...........KBCcccBBaK....KKKKKKKKKKbcccbbbbaaaaKK..",
    "...........KBcCcccBBKKKKKbbbbccccccccbbbbaaaaKK....",
    "...........KBBcCcccBBbcccccccccccccbbbbaaaaKK......",
    "............KBBcCccBBccccbbbbbbbbbbbbaaaaKK........",
    "...........KASBBCcccBDbbbbbaaaaaaaaaaaaKK..........",
    "..........KASCSBcCcccDaaaaaaaaaaaaaaaKK............",
    ".........KASSSSBBcCccBaaaaaKKKKKKKKKK..............",
    "........KASBBBBBBBcccBKKKKK........................",
    ".......KASSSSSSBBBBBBBK............................",
    "...K..KASSSSSSBBDDBBBK.............................",
    ".KKSKKASBBBBBBBDDKKKK..............................",
    "KBCSSBSSSSSSBBDDK..................................",
    "KAACSSBSSSSBBDDK...................................",
    "KBAACBBBBBBBDDK....................................",
    "KBBAACSSBBBDDK.....................................",
    "KBBBACASSBDDK......................................",
    "KDBBAACSSBDK.......................................",
    ".KDBBAACSSBK.......................................",
    ".KDDBBAAASSK.......................................",
    "..KDBBBASSBK.......................................",
    "...KKBBBSBBK.......................................",
    ".....KBBBBBK.......................................",
    "......KKKKK........................................"
  ] };
  const head = { x: 17, y: -5, rows: [
    ".......................KKKKKKKKK...........",
    "....................KKKcccccccccKKK........",
    "..................KKcccccccccccccccK.......",
    "................KKccccccccccccccccccKK.....",
    "..............KKccccccccbbbbbbbcccccccK....",
    ".............KccccccCbbbbbbbbbbbbbcccccK...",
    "...........KKcccccCCbbbaaaaaaaaabbbccccK...",
    "..........KcccccCCbbaaaaaaaaaaaaaabbbcccK..",
    ".........KccccCCbbaaaaaaaaaaaaaaaaabbcccK..",
    "........KccccCbbaaaaaaaKKKKKKKKKKaaabbcccK.",
    ".......KccccCWbaaaaaaKK..........KaaabcccK.",
    "......KccccCWbaaaaaKK.............KKaabccK.",
    "......KccCCWaaaaaKK................KaabccbK",
    ".....KccCWWaaaaKK...................KabccbK",
    "....KccCWbaaaaK.....................KabccbK",
    "....KcCWbaaaaK......................KabccbK",
    "...KccCbbaaaK........................KbccbK",
    "..KbcCbbaaaK........................KabccbK",
    "..KccCbaaaK.........................KabccaK",
    "..KcCbbaaK..........................KaccbaK",
    ".KccCbaaaK..........................KaccbaK",
    ".KcCcbaaK..........................KabcbaaK",
    ".KcCbaaK...........................KaccbaK.",
    "KbCcbaaK..........................KabcbbaK.",
    "KbCcbaK..........................KaaccbaaK.",
    "KbccbaK..........................KaccbaaK..",
    "KbccbaK.........................KaccbbaaK..",
    "KbccbaK........................KaaccbaaK...",
    "KbccbK........................KaaccbaaaK...",
    "KaccbaK......................KaaccbbaaK....",
    "KabccaK.....................KaaccbbaaK.....",
    "KabccaK...................KKacccbbaaaK.....",
    "KaabccaK................KKaaccbbaaaaK......",
    ".KabccbKK.............KKddaccbbaaaaK.......",
    ".KaabcccaK.........KKKddaccbbbaaaaK........",
    ".KaaabbccaKKKKKKKKKdddaccbbbaaaaaK.........",
    "..KaaabbcddddddddddacccbbbbaaaaaK..........",
    "..KaaaabbbbcccccccccbbbbaaaaaaKK...........",
    "...KaaaaabbbbbbbbbbbbbaaaaaaaK.............",
    "....KaaaaaaaaaaaaaaaaaaaaaaKK..............",
    ".....KKaaaaaaaaaaaaaaaaaaKK................",
    ".......KKaaaaaaaaaaaaaKKK..................",
    ".........KKKaaaaaaKKKK.....................",
    "............KKKKKK........................."
  ] };
  const strings = { x: 21, y: 0, rows: [
    ".....................W..A..........",
    "..................AWW....A.W.......",
    "..................WA.....AW........",
    ".............A...W..A....WA........",
    "..............A.W....A..W..A...WW..",
    "...............A.....AWW....A.W....",
    ".........A...WW.A....WA......A.....",
    "..........A.W....A..W..A....WA.....",
    "..........AW.....A.W....A..W..A...W",
    ".....A....WA......A......AW....A.W.",
    ".....A..WW..A...WW.A....WA......A..",
    "......AW.....A.W....A..W..A....W.A.",
    "......WA......A......AW....A..W..A.",
    ".....W..A....W.A.....A......AW....A",
    "..A.W....A.WW..A...WW.A....W.A.....",
    "..WW.....AW.....A.W....A..W..A.....",
    ".W..A....WA......W......AW....A..W.",
    ".....A..W..A....W.A.....WA.....WW..",
    ".....A.W....A.WW...A..WW.A....W.A..",
    "A....WW......W......AW....A..W.....",
    ".A..W..A....WA......W......AW......",
    ".A.W....A..W..A....W.A.....WA......",
    "..W......AW....A.WW...A..WW..A.....",
    ".W.A....WW......W......AW....A.....",
    "W...A..W..A....W.A.....WA..........",
    ".....AW....A..W..A....W..A.........",
    ".....W......AW....A.WW...A.........",
    "....W.A....WWA.....W...............",
    "..WW...A..W..A....W.A..............",
    "........AW....A..W...A.............",
    "........WA.....AW..................",
    ".......W.A....WWA..................",
    "..........A..W....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const t = frame % 48;
    const turn=Math.sin(t*Math.PI/24);
    const vibration=Math.round(1.8*Math.sin(t*Math.PI/3)*pulse(t,4,8,12,22));
    const skew=(j,y)=>Math.max(0,33-y)*turn*.086;
    paint(handle);
    bend(strings,(j,y)=>skew(j,y)+vibration*Math.max(0,1-((y-17)/8)**2));
    bend(head,skew);
    return canvas;
  };
})();
return tennisracket_iso;
}
]);
