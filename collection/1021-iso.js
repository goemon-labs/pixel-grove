window.pixelBatch("1021-iso",[
function(){
const warehouse_iso = (() => {
  // 倉庫　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", G: "#ffbf2f", a: "#162b61", b: "#23549e",
    c: "#318ee2", d: "#82e6ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const rise=Math.round(10*pulse(t,7,22,34,53));
    block("A","S","C",40,13,20,38,19);
    panel("S",2,25,20,13,.5);
    panel("C",22,35,39,14);
    for(let x=4;x<=20;x+=4){
      rect("B",x,27+(x-4)/2,1,25);
      rect("A",x+1,28+(x-4)/2,1,24);
    }
    panel("B",2,49,20,4,.5);
    panel("B",22,59,39,4);
    poly("C",22,36,41,15,60,16,60,19);
    panel("a",28,32,26,5);
    for(let x=0;x<6;x++) {
      panel("c",29+x*4,32-2*x,3,4);
      panel("d",29+x*4,33-2*x,2,2);
      dot("W",29+x*4,33-2*x);
    }
    // 切妻の棟と、金属の屋根板。
    poly("a",0,23,21,2,42,12,61,14,61,18,41,16,22,38,0,27);
    poly("b",0,23,21,2,41,12,21,34);
    for(let i=0;i<5;i++)line("c",1,3+4*i,24+2*i,22+4*i,4+2*i);
    line("c",2,1,23,21,2,41,12,61,14);
    line("a",2,22,35,41,14,61,16);
    // 開口部の中は暗いまま、横板だけを巻き上げる。
    panel("B",25,40,33,22);
    panel("S",26,38.5,31,3);
    panel("D",27,39,29,21);
    panel("K",27,39,29,17);
    panel("S",25,38,33,2);
    panel("W",26,38,31,1);
    for(let j=0;j<18-rise;j++)panel("CAW"[(j+rise)%3],27,40+j,29,1);
    panel("B",27,58-rise,29,2);
    panel("A",28,57.5-rise,27,1);
    for(const x of [25,56]) {
      const y=52-(x-25)/2;
      panel("G",x,y,2,9);
      for(let i=0;i<2;i++)line("B",1,x,y+i*4,x+1,y+2+i*4);
    }
    panel("S",27,60,29,2);
    panel("A",27,60,29,1);
  }
  return function(frame = 0) {
    const t = frame % 66;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/66);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return warehouse_iso;
},
function(){
const station_iso = (() => {
  // 駅　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", R: "#f43c49", T: "#ea9647", Y: "#fff28a",
    L: "#adec55", Q: "#10435b", Z: "#036c78", X: "#12b594", z: "#63ffcb",
    a: "#1d2a47", b: "#2a56ae", c: "#3075c1", d: "#62bcfc", n: "#bcf4ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("C","A","W",45,8,14,42,29);
    panel("B",3,53,14,5,.5);
    panel("S",17,60,43,5);
    for(const x of [5,10]) {
      const y=33+(x-5)/2;
      panel("a",x,y,4,8,.5);
      panel("b",x+1,y+1,3,6,.5);
      panel("d",x+1,y+1,1,6,.5);
    }
    for(const x of [19,51]){
      const y=35-(x-19)/2;
      panel("A",x,y,6,9);
      panel("c",x+1,y+1,4,7);
      panel("d",x+1,y+2,4,3);
    }
    panel("a",21,42,35,18);
    panel("D",23,42,31,14);
    panel("S",17,60,44,5);
    panel("C",18,58,42,4);
    panel("S",19,61,42,2);
    // 三つの通路のバーは左から時間差で開く。
    for(let i=3;i>=0;i--) {
      const x=25+10*i,y=51-5*i;
      block("W","A","S",x,y,4,3,7);
      panel("B",x+1,y+4,4,2);
      if(i===3)continue;
      const f=pulse(t,3+4*i,12+4*i,24+4*i,36+4*i);
      panel(f>.7?"L":"R",x+1,y+3,3,1);
      const u=x+4+Math.round(6*Math.cos(1.5*f)),v=y+4-Math.round(3*Math.cos(1.5*f)+6*Math.sin(1.5*f));
      line("T",2,x+4,y+4,u,v);
      line("Y",1,x+4,y+3,u,v-1);
    }
    block("X","Z","Q",59,20,4,44,4,"Q");
    line("z",1,16,42,59,21);
    panel("Z",19,44,44,2);
    panel("X",19,44,44,1);
    panel("S",3,57,14,2,.5);
    panel("S",17,63,44,4);
    // 屋根の上のピクトグラム。前面窓と二灯、短いレール。
    poly("Q",24,18,28,11,43,4,49,10,49,30,30,39,24,36);
    poly("Z",25,18,29,12,43,5,48,10,30,21,30,36,25,34);
    poly("W",29,20,32,14,42,9,47,12,47,29,30,36);
    panel("a",32,20,13,12);
    panel("c",33,20,11,7);
    panel("d",33,21,10,4);
    panel("n",34,21,3,2);
    rect("a",38,17,1,7);
    rect("Y",33,28,2,2);
    rect("Y",42,23,2,2);
    line("a",2,35,30,32,34);
    line("a",2,41,27,45,28);
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return station_iso;
},
function(){
const stadium_iso = (() => {
  // スタジアム　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#841d30", E: "#c53828", R: "#f36f3d",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", N: "#0d7749",
    U: "#49b335", L: "#81da46", a: "#142549", b: "#215493", c: "#2087ce",
    d: "#5dd3ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const s=-.14;
    disk("C","B",32,30,30.6,17.2,13,s);
    disk("C","A",32,30,30.6,17.2,10,s);
    for(let i=0;i<12;i++){
      const q=.16+i*.26,x=32+Math.round(29.9*Math.cos(q)),y=30+Math.round(17*Math.sin(q)+s*(x-32));
      line("S",3,x,y,x-(x>32?1:-1),y+10);
      line(i>3?"W":"C",2,x-1,y,x-1-(x>32?1:-1),y+9);
    }
    arc("B",2,32,41,30,17,.12,3.04,s);
    arc("S",3,32,35,30.2,17,0,Math.PI,s);
    arc("W",3,32,32,30,17,.06,3.1,s);
    panel("B",30,51,11,9,-.06);
    panel("a",31,52,9,7,-.06);
    rect("b",32,54,3,4);
    rect("b",36,54,3,4);
    // 競技面より奥の客席。放射状の通路で列を区切る。
    oval("W",32,30,30.5,17.2,s);
    oval("a",32,30,27.3,15.35,s);
    oval("b",32,30.5,26,14.3,s);
    oval("c",32,32,25.5,13,s);
    arc("d",1,32,32,25,13.5,3.2,6.1,s);
    for(let i=0;i<8;i++){
      const q=i*Math.PI/4;
      const x=Math.cos(q),y=Math.sin(q);
      line("A",1,32+27*x,30+15*y+27*s*x,32+20*x,33+9*y+20*s*x);
    }
    oval("M",32,33,21.8,10.4,s);
    oval("E",32,33,20.9,9.7,s);
    arc("I",1,32,33,19.4,8.45,0,6.3,s);
    oval("R",32,33,18.3,7.6,s);
    oval("N",32,33,16.9,6.4,s);
    oval("U",32,33,15.7,5.6,s);
    poly("L",20,31,43,28,45,35,21,38);
    line("F",1,21,31,43,28,44,35,22,38,21,31);
    line("F",1,32,30,33,37);
    arc("F",1,32,33,3,1.6,0,6.3,s);
    arc("c",2,32,30,25,14,.42,2.72,s);
    arc("d",1,32,30,26,15,.4,2.77,s);
    for(let i=0;i<2;i++){
      const x=13+i*37,y=14-5*i,u=t-11*i,lit=u>=4&&u<35;
      rect("B",x-1,y+1,3,9);
      rect("A",x-1,y+1,1,9);
      const slope=i?-.28:.28;
      panel("D",x-6,y-3-6*slope,13,8,slope);
      panel("S",x-5,y-2-5*slope,11,5,slope);
      for(let k=-4;k<5;k+=3)panel(lit?"Y":"C",x+k,y-2+slope*k,2,4,slope);
      if(lit)line("G",1,x-4,y+2-4*slope,x+4,y+2+4*slope);
      if(u>=5&&u<=12)spark("W",x-1,y,Math.round(3*pulse(u,5,8,9,12)));
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return stadium_iso;
},
function(){
const garage_iso = (() => {
  // 車庫　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271927", D: "#443048", B: "#595775", S: "#797fa5", A: "#9dbbdb",
    C: "#dcf1ff", W: "#fffefc", M: "#74252a", E: "#a93425", R: "#dc502c",
    P: "#ff8760", H: "#7d3b22", J: "#ae5530", O: "#ce7546", T: "#e9995b",
    I: "#f5c78b", F: "#ffeac3"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const angle=Math.PI*.46*pulse(t,7,23,34,55);
    const out=Math.sin(angle),h=Math.max(.23,Math.cos(angle));
    block("I","O","F",36,9,18,34,25);
    panel("J",2,26,18,26,.5);
    for(let i=0;i<6;i++)panel("O",2,29+4*i,18,3,.5);
    panel("I",20,35,35,26);
    poly("F",20,35,37,11,54,18,54,22);
    panel("H",30,29,14,5);
    panel("I",31,30,12,3);
    panel("O",31,30,12,1);
    panel("D",23,39,29,22);
    panel("K",24,39,27,17);
    panel("B",23,57,29,3);
    panel("W",21,38,3,23);
    panel("W",51,23,2,23);
    panel("C",20,60,35,2);
    panel("S",20,61,35,2);
    // 扉の上端を支点に一枚の板を手前に跳ね上げる。
    function pt(i,j){return [24+i+10*out*j,38-i/2+(21*h+5*out)*j];}
    function plank(c,r,b,l=0,w=27){poly(c,...pt(l,r),...pt(w,r),...pt(w,b),...pt(l,b));}
    panel("W",21,37,32,2);
    const [x,y]=pt(0,1);
    poly("H",24,38,x,y,x+27,y-13.5,x+27,y-11.5,x,y+2,24,40);
    plank("W",0,1);
    for(let i=0;i<5;i++){
      plank(out>.55?"I":"O",i*.18+.04,i*.18+.22,2,25);
      plank(out>.55?"F":"T",i*.18+.04,i*.18+.09,2,25);
      line("J",1,...pt(8+i%2*6,.18*i+.16),...pt(24,.18*i+.16));
    }
    line("S",1,x,y+1,x+27,y-12.5);
    line("C",1,x,y,x+27,y-13.5);
    line("D",2,...pt(11,.88),...pt(16,.88));
    line("A",1,...pt(12,.87),...pt(15,.87));
    // 赤茶の屋根
    poly("M",0,24,18,0,37,10,57,16,57,21,37,14,20,39,0,29);
    poly("E",0,24,18,1,37,10,19,35);
    poly("R",0,24,18,1,36,10,18,32);
    line("P",2,2,24,18,3,35,11);
    line("R",2,19,35,37,10,56,17);
    line("P",1,23,29,37,10,52,15);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return garage_iso;
},
function(){
const controltower_iso = (() => {
  // 管制塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", Y: "#fff28a", a: "#142959", b: "#1765ab", c: "#219ce4",
    d: "#52d8fa", n: "#bbfbff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const light=pulse(t,3,6,9,12)+pulse(t,13,16,19,22);
    // 支柱と張り出した展望部分。
    disk("A","B",32,55,14.4,5.35,3);
    oval("C",32,54,13.7,5);
    poly("S",15,30,49,30,42,41,42,50,45,55,34,59,23,57,19,54,22,51,22,40);
    poly("A",15,31,43,31,38,40,38,51,42,55,31,58,20,54,23,49,23,40);
    poly("W",19,33,29,36,29,50,26,54,22,53,24,48,24,41);
    line("C",3,32,39,32,52);
    arc("B",2,32,41,10,3.8,0,Math.PI);
    panel("B",35,47,5,5);
    panel("a",35,47,3,5);
    panel("C",24,51,8,2,.25);
    disk("A","B",32,31,19.3,7.4,3);
    oval("C",32,31,18.6,7.1);
    poly("a",10,17,54,17,49,32,40,37,26,38,15,34);
    for(let i=0;i<7;i++){
      const u=Math.PI*i/7,v=Math.PI*(i+1)/7;
      function wall(q,h){return [32+(22-5*h)*Math.cos(q),17+14*h+(9-2*h)*Math.sin(q)];}
      poly(i>2?"c":"b",...wall(u,0),...wall(v,0),...wall(v,1),...wall(u,1));
      poly(i>2?"d":"c",...wall(u,0),...wall(v,0),...wall(v,.62),...wall(u,.26));
      if(i===4||i===5)line("n",2,...wall(u+.17,.08),...wall(v-.04,.57));
      line("a",2,...wall(u,0),...wall(u,1));
    }
    line("a",2,10,17,15,31);
    arc("a",1,32,31,17,7,0,Math.PI);
    disk("C","S",32,16,23.6,9.7,4);
    arc("B",2,32,20,23,9.4,0,Math.PI);
    oval("A",32,15,20.1,7.8);
    oval("C",32,16,18.7,6.9);
    arc("W",1,32,15,22,8.6,2.3,4.35);
    disk("W","S",32,13,6.3,3.25,3);
    line("B",3,32,6,32,14);
    line("A",1,31,7,31,13);
    ball("MERRP",32,6,3.45,3.25);
    if(light) {
      oval("Y",32,5,2.5,1.9);
      spark(light<.6?"P":"W",32,5,Math.round(4*light));
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return controltower_iso;
},
function(){
const trafficlight_iso = (() => {
  // 信号機　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#76182c", E: "#cf0c26", R: "#ff303f",
    P: "#ff9089", H: "#713622", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#13463f", N: "#008e5b", U: "#00d770",
    L: "#61ff82", X: "#63f9b5"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function draw(t,a) {
    const active=t<35?0:t<49?1:2;
    poly("D",2,30,6,25,49,4,55,4,60,7,61,12,61,32,58,36,15,57,9,57,2,52);
    poly("B",3,31,6,27,51,5,55,5,60,8,12,34,12,55,3,51);
    poly("S",4,30,8,26,49,5,55,5,58,7,11,34);
    line("A",1,6,28,50,6);
    poly("B",10,36,13,32,57,10,60,12,60,32,56,35,15,55,10,54);
    for(let i=2;i>=0;i--) {
      const x=19+17*i,y=43-i*8.5;
      oval("K",x,y,8.6,9.3,-.23);
      oval(["V","H","M"][i],x,y,7.8,8.5,-.23);
      if(active===i) {
        ball(["NULXX","JOGYY","EERRP"][i],x,y,6.8,7.45,-.25);
        oval(i===1?"F":"W",x-2,y-3,2.4,1.55,-.36);
        dot("W",x+1,y-4);
      } else {
        oval("D",x,y,6.6,7.25,-.22);
        line("B",1,x-4,y-3,x-2,y-5,x+1,y-6);
      }
      // ひさしは上の輪郭から手前に突き出す。
      poly("D",x-12,y-4,x-11,y-10,x-6,y-15,x+1,y-16,x+6,y-12,x+9,y-8,x+8,y-4,x+4,y-8,x-3,y-6,x-8,y+1);
      poly("S",x-11,y-7,x-9,y-11,x-5,y-14,x,y-15,x+6,y-11,x+2,y-10,x-6,y-6,x-8,y-2);
      arc("B",3,x,y,8.8,10,3.39,6.06,-.26);
      line("A",1,x-10,y-8,x-5,y-13,x,y-14);
    }
  }
  return function(frame = 0) {
    const t = frame % 84;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/84);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return trafficlight_iso;
},
function(){
const streetlight_iso = (() => {
  // 街灯　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", O: "#ca7026", G: "#ffba26", Y: "#ffe959",
    F: "#fff69e"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const level=pulse(t,6,15,43,55),hot=level>.48&&t!==14;
    disk("A","B",13,56,7.4,3.65,5);
    arc("D",1,13,61,7,3,.05,3.09);
    rect("S",7,53,11,7);
    rect("A",9,52,4,9);
    rect("C",10,53,2,7);
    oval("S",13,52,6,2.65);
    disk("C","B",13,50,6.6,3,2);
    line("B",8,13,51,13,20);
    curve("B",8,13,20,13,0,28,4,39,10);
    line("S",6,12,50,12,20);
    curve("S",6,12,20,12,1,27,4,38,10);
    line("C",2,11,49,11,20);
    curve("A",3,11,20,11,3,25,4,37,10);
    curve("W",1,11,20,11,5,24,3,34,8);
    arc("B",1,13,24,4.5,2.25,0,Math.PI);
    // 灯具の上蓋と、その下に収まるレンズ。
    const ramp=hot?"OGYWW":level>.08?"OOGYY":"BSAAC";
    tube("DBBB",37,13,6,52,21,7);
    tube(ramp,38,14,5.35,52,21,6);
    if(level===1)line("F",2,38,17,52,24);
    poly("D",30,6,36,5,50,8,61,15,62,20,58,23,52,23,33,14,30,11);
    poly("S",30,7,36,5,48,8,60,15,61,19,55,21,33,11);
    poly("A",32,7,38,5,49,8,59,14,60,17,54,19);
    line("C",2,35,7,38,6,47,9,55,13);
    line("B",1,32,11,53,21,59,20);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return streetlight_iso;
},
function(){
const busstop_iso = (() => {
  // バス停　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#961834", E: "#b62334", R: "#f53d44",
    P: "#ff8379", Y: "#fff28a", a: "#113573", b: "#1362aa", c: "#248bd4",
    d: "#50c4ff", n: "#9deeff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    disk("A","B",31,58,6.4,2.9,3);
    rect("B",27,26,8,33);
    rect("S",28,28,5,31);
    rect("C",29,29,2,30);
    rim("B","D",17,39,38,29,44,32,44,49,22,59,17,57);
    panel("S",17,39,6,17,.5);
    panel("C",22,41,22,17);
    panel("R",22,41,22,4);
    panel("P",23,41,19,1);
    panel("W",23,46,20,11);
    for(let i=0;i<3;i++){
      panel("A",24,47+i*3,18,1);
      panel("S",24,47+i*3,4,1);
    }
    rect("A",30,43,1,10);
    rect("A",37,40,1,10);
    // 赤い標識の厚みと光沢
    for(let k=5;k>=0;k--)oval(k>3?"M":"E",34-k,19-Math.round(.45*k),14.7,15.3,-.29);
    oval("R",34,19,14.6,15.25,-.29);
    arc("P",2,34,19,13.1,13.8,2.95,5.25,-.29);
    if(t<24)for(let x=14;x<50;x++)for(let y=0;y<36;y++){
      const d=x-17+Math.round(y/2)-2*t,c=at(x,y);
      if(d>=0&&d<=2&&"ERMP".includes(c)&&c&&Math.hypot(x-34,y-19+.29*(x-34))<15.3)dot(d===2?"C":"W",x,y);
    }
    oval("W",34,19,11.2,12.4,-.29);
    // 方向幕、前窓、二灯とタイヤ
    panel("a",27,15,15,13);
    panel("b",29,14,11,2);
    panel("b",28,15,13,2);
    panel("d",31,14,7,1);
    panel("c",28,17,13,6);
    panel("d",28,18,12,4);
    line("n",1,29,20,32,16);
    line("n",1,36,16,39,13);
    rect("a",34,14,1,6);
    panel("Y",28,24,3,2);
    panel("Y",38,19,3,2);
    panel("a",28,27,3,4);
    panel("a",38,22,3,4);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return busstop_iso;
},
function(){
const hydrant_iso = (() => {
  // 消火栓　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#453049", B: "#4c4966", S: "#777ea1", A: "#adc0d8",
    C: "#daeaff", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", j: "#690f30", I: "#ffada0"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    tube("jMMERRP",40,28,8,53,23,8.5);
    oval("j",53,23,7.6,9.9,.37);
    ball("jMERRP",54,22,6.8,9,.36);
    arc("P",1,54,22,5.4,7.6,3.31,4.9,.36);
    disk("R","j",30,49,18.2,8.25,5);
    arc("M",3,30,51,17,8.6,.15,3.08);
    arc("P",1,30,49,17.3,7.65,1.56,3.1);
    for(const x of [18,39])rect("B",x,56,3,4);
    disk("E","M",30,18,14.15,6.2,30);
    rect("E",17,17,18,31);
    rect("R",21,19,10,29);
    rect("P",23,24,3,21);
    arc("j",2,30,48,14,5.5,.3,2.89);
    arc("P",1,30,46,13.6,6,1.82,2.8);
    tube("jMMERR",22,32,8.3,10,38,8.4);
    disk("M","j",11,37,8.5,10.2,1,.25);
    ball("MERRP",10,37,7.6,10.1,.35);
    ball("MEERRP",8,37,5.4,8.15,.35);
    line("I",2,5,34,6,31,9,31);
    oval("j",37,35,11.2,10.9,-.25);
    ball("MERRP",38,34,10.6,10.4,-.22);
    // 手前の銀色の六角ナット
    poly("D",30,34,33,28,40,27,46,31,46,38,42,43,34,43,30,39);
    poly("A",31,34,34,29,40,28,45,31,37,33,34,37);
    poly("B",31,35,35,37,37,42,33,41,31,39);
    poly("S",34,36,37,32,44,31,46,36,42,41,37,42);
    poly("C",35,35,38,32,44,32,44,34,39,36);
    disk("R","j",30,18,16.8,7.2,3);
    arc("E",2,30,20,16,6.6,.34,2.96);
    ball("MERRPI",30,15,15.4,10.6);
    arc("R",3,30,16,15.3,6.75,.65,2.88);
    arc("P",2,30,16,16,7,1.6,3.12);
    disk("P","M",30,5,5.9,3.15,4);
    panel("R",26,6,4,3,.5);
    oval("R",30,5,4.1,2.1);
    if(t>=3&&t<=32)for(let y=7;y<=50;y++)for(let x=3;x<62;x++){
      const d=x+Math.round(y/2)-13-Math.round(1.8*(t-3));
      if(d>=0&&d<=2&&at(x,y)&&"RPI".includes(at(x,y)))dot(d===2?"I":"W",x,y);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return hydrant_iso;
},
function(){
const trafficcone_iso = (() => {
  // 三角コーン　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#695566", A: "#adb4d5", C: "#eeeefe",
    W: "#fffef9", M: "#80162f", E: "#c92a18", R: "#ff541f", P: "#ff8c47",
    I: "#ffcb8a"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const base=[2,42,29,29,35,29,62,42,62,46,35,60,29,60,2,46];
    for(let k=3;k>=0;k--)poly(k===0?"P":k===1?"R":k===3?"M":"E",...base.map((v,i)=>i%2?v+k:v));
    poly("R",3,43,32,30,61,43,61,45,34,58,30,58,3,45);
    line("I",1,4,42,29,30);
    line("E",1,32,60,35,60,62,46);
    disk("E","M",32,43,19.55,10.3,2);
    // 円すいの断面ごとに光と反射帯を描き分ける。
    for(let j=0;j<=40;j++){
      const r=18.7-.36*j,v=43-j;
      const upper=j>=24&&j<31,lower=j>=10&&j<18;
      for(let x=-Math.floor(r);x<=r;x++){
        const u=x/r,z=Math.sqrt(1-u*u);
        let color=u<-.91?"E":u<-.74?"R":u<-.31?"P":u<.4?"R":u<.84?"E":"M";
        if(u>-.68&&u<-.46)color="I";
        const y=Math.round(v+.49*r*z);
        if(upper||lower) {
          color=u<-.88?"A":u<-.39?"W":u<.38?"C":u<.87?"A":"B";
          let d=100;
          if(upper&&t>=4&&t<=16)d=x+Math.round(y/2)+6-(t-4)*2;
          if(lower&&t>=18&&t<=35)d=x+Math.round(y/2)-2-(t-18)*2;
          if(d>=0&&d<=3)color=d===3?"C":"W";
        }
        rect(color,32+x,v,1,y-v+1);
      }
    }
    oval("P",32,3,4.45,2.2);
    line("I",1,29,3,31,2,34,2);
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return trafficcone_iso;
}
]);
