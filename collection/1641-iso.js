window.pixelBatch("1641-iso",[
function(){
const foldingscreen_iso = (() => {
  // 屏風　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 4;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", j: "#541f25", H: "#7e3823", J: "#ab4e27", O: "#df8127",
    T: "#ec9345", G: "#ffc23f", Y: "#ffe47b", I: "#ffe6a4", F: "#fff1c0"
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
  function draw(t,a) {
    const fold=Math.round(3*pulse(t,4,21,25,44)),width=15-fold;
    const reverse=pulse(t,12,22,24,40)>.5;
    const hinge=i=>[32+(i-2)*width,11-(i-2)*2+(i%2)*(5+fold*2)];
    // 金紙は山折りと谷折りで光の当たる面が入れ替わる
    for(let i=0;i<4;i++){
      const [x,y]=hinge(i),[u,v]=hinge(i+1),s=(v-y)/width;
      const dim=reverse?!(i%2):i%2;
      const light=dim?"G":"Y",dark=dim?"O":"G",base=dim?"J":"O";
      panel("j",x-1,y-s,width+2,44,s);
      for(let j=1;j<width;j++){
        const h=y+s*j,k=i%2?width-j:j;
        rect(base,x+j,h+1,1,41);
        rect(dark,x+j,h+3,1,36);
        rect(light,x+j,h+4,1,Math.round(23-.69*k));
        dot(dim?"T":"I",x+j,h+30);
        if(j<=2||width-j<=2)rect("O",x+j,h+4,1,34);
        if(j===3)rect(dim?"Y":"F",x+j,h+7,1,10);
        if(j===4)rect(dim?"Y":"F",x+j,h+7,1,4);
      }
      line("H",2,x,y,u,v);
      line("T",1,x,y-1,u,v-1);
      line("H",1,x,y+42,u,v+42);
      rect("H",x,y,1,43);
      rect("J",x+1,y+2,1,38);
      for(const h of [3,38])rect("T",x,y+h,2,2);
    }
    const [u,v]=hinge(4);
    rect("H",u,v,1,43);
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
return foldingscreen_iso;
},
function(){
const coatrack_iso = (() => {
  // コート掛け　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    Y: "#fff393", I: "#ffd588"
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
    const swing=Math.sin(a);
    // 三脚の丸い木口と主柱
    for(const [x,y,b] of [[13,54,21],[51,54,44],[30,60,31]]){
      tube("HHJOT",32,47,5,b,49+(y-54)*.5,3.9,x,y,3.45);
      ball("HJOT",x,y,3.46,2.56,.18);
    }
    function hook(side,r,y,kind){
      const x=32+side*r,dy=kind===0?-11:kind===1?-9:-6;
      const v=y+side*swing*(kind===0?2:-1.6);
      const c=kind===0?"HHJO":"HHJOTI",w=kind===1?2.85:2.24;
      tube(c,32,y,w+1,32+side*r*.36,v+.6,w,32+side*r*.68,v+4,w-.35,
        x-side*1.8,v+3,w-.25,x,v,w-.4,x,v+dy*.72,w-.34);
      ball(c,x,v+dy*.72,w+.64,w+.7);
      if(kind>0)line("I",1,x-1,v+dy*.72-2,x-1,v+dy*.72);
    }
    for(const side of [-1,1])hook(side,21*(.59-.1*side*swing),15,0);
    tube("HHJOT",32,48,5.6,32,41,3.66,32,15,3.7);
    line("T",1,31,30,31,43);
    disk("O","H",32,27,5.55,2.3,3);
    line("I",1,28,27,33,28);
    for(const side of [-1,1]){
      hook(side,24*(.87+.12*side*swing),20,1);
      hook(side,17*(.76-.21*side*swing),32,2);
    }
    disk("T","J",32,12,5.63,2.7,3);
    ball("HJOOTI",32,8,6.3,6.38);
    line("Y",1,29,5,32,4);
    arc("I",1,32,13,4.9,1.4,.9,2.33);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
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
return coatrack_iso;
},
function(){
const umbrellastand_iso = (() => {
  // 傘立て　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#344779", S: "#5674a8", A: "#a7c7e7",
    C: "#daeefe", W: "#fffefb", Q: "#104967", a: "#161834"
  };
  const ink = new Array(size*size);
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
    const light=t*1.7-34;
    // 水受けと向こう側の枠
    disk("B","D",32,50,21.56,9.9,4);
    oval("a",32,50,19.3,7.86);
    oval("Q",32,51,15.6,6.5);
    for(let i=-1;i<=1;i++){
      line("a",3,32+i*18,10,32+i*18,47);
    }
    for(let i=-1;i<=1;i+=2){
      line("a",2,32+i*18,12,32-i*18,48);
      line("D",1,32+i*18,11,32-i*18,47);
    }
    // 円筒の表面に沿って交差する帯
    for(const side of [-1,1])for(let k=-1;k<=1;k++){
      const pts=[];
      for(let j=0;j<=36;j++){
        const v=side*(j/36-.5)*Math.PI*.6+k*Math.PI/2;
        if(Math.abs(v)>Math.PI/2+.01)continue;
        pts.push(32+19*Math.sin(v),15+j+8*Math.cos(v));
      }
      if(pts.length<4)continue;
      line("a",3,...pts);
      line("S",2,...pts);
      if(side===1)line("B",1,...pts.map((n,i)=>i%2?n:n-1));
    }
    for(const x of [12,52]){
      rect("D",x-2,12,5,40);
      rect("B",x-1,13,3,39);
      rect("S",x-1,16,1,34);
    }
    arc("D",4,32,51,21,9.75,.08,3.06);
    arc("B",2,32,50,21,9.85,.03,3.11);
    arc("S",1,32,50,20,9.75,1.68,2.85);
    disk("S","D",32,11,22.65,10.2,5);
    oval("A",32,11,21,9.04);
    oval("a",32,11,18.83,7.5);
    arc("B",2,32,12,18,6.8,3.35,5.98);
    arc("Q",1,32,17,16,5.75,3.23,6.1);
    line("B",2,32,8,32,17);
    line("S",1,31,9,31,17);
    arc("B",1,32,15,18.2,6.5,3.26,6.1);
    arc("W",1,32,11,20.55,8.63,3.46,4.97);
    arc("B",1,32,14,22,9.76,.17,2.48);
    for(let j=1;j<63;j++)for(let i=8;i<=56;i++){
      const c=at(i,j);
      if(c&&"BSA".includes(c)&&Math.abs((i-32)*.77+(j-32)*.7-light)<2)dot(c==="B"?"A":"W",i,j);
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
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
return umbrellastand_iso;
},
function(){
const chinacabinet_iso = (() => {
  // 食器棚　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", A: "#acbfdf", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    Y: "#fff393", I: "#ffd588", Q: "#104967", Z: "#235f7e", c: "#4290b4",
    d: "#79ccea", n: "#bdffff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const open=pulse(t,8,25,32,52);
    // 側板、脚、空の棚
    for(const [x,y] of [[14,48],[24,53],[49,40]])block("H","j","H",x,y,5,5,4);
    block("O","H","J",42,4,12,32,36);
    poly("J",11,23,21,28,21,56,11,51);
    line("O",1,12,41,12,50,20,54);
    panel("D",24,27,29,20);
    panel("H",25,27,27,19);
    for(let j=0;j<3;j++){
      const y=32+6*j;
      panel("J",25,y-4,27,5);
      panel("T",25,y+1,27,1);
      panel("I",25,y,27,1);
    }
    // 二枚の木戸と金の取っ手
    for(const x of [24,39]){
      const y=49-(x-24)*.5;
      panel("j",x,y,14,12);
      panel("O",x+1,y+.5,12,10);
      panel("H",x+2,y+1,10,8);
      panel("J",x+3,y+1.5,8,7);
      panel("T",x+3,y+1.5,7,1);
      const u=x===24?34:41;
      ball("OGY",u,52-(u-24)*.5,1.7,1.55);
    }
    panel("H",9,41,13,2,.5);
  
    // ガラスの映り込みも右の扉と一緒に細くなる
    function pane(right){
      const w=right?Math.round(14*(1-.78*open)):14,x=right?53-w:24;
      for(let i=0;i<w;i++){
        const k=i/(w-1),s=right?1-k:k;
        const y=27-(x+i-24)*.5+(right?s*open*4:0);
        const h=19+Math.round(right?s*open*2:0);
        rect("j",x+i,y,1,h);
        if(i===0||i===w-1)continue;
        rect("O",x+i,y+1,1,h-2);
        if(w>5&&(i===1||i===w-2))continue;
        rect("Z",x+i,y+2,1,h-4);
        rect("c",x+i,y+3,1,h-6);
        for(let j=4;j<h-4;j++){
          const d=j+k*11;
          if(j===7||j===13)dot("Z",x+i,y+j);
          else if(d<12||d>14&&d<16)dot(d<8?"W":d<10?"n":"d",x+i,y+j);
        }
        if((right?i===1:i===w-2))rect("G",x+i,y+11,1,4);
      }
    }
    panel("H",22,47,33,3);
    panel("T",22,47,33,2);
    panel("I",22,47,33,1);
    pane(false);pane(true);
    block("T","H","J",42,1,14,34,4);
    line("O",1,9,18,22,24,55,8);
    line("H",1,22,28,56,11);
    line("I",1,9,18,42,2,55,8);
    line("G",1,22,25,53,10);
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/68);
    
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
return chinacabinet_iso;
},
function(){
const futon_iso = (() => {
  // 布団　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#2f4476", S: "#4a7fc6", A: "#83bdef", C: "#c7e4fd",
    W: "#fffefb", I: "#ffdab1", F: "#fff1d9"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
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
  function draw(t,a) {
    const press=pulse(t,4,17,19,32)-.25*pulse(t,31,36,37,45);
    const squish=Math.round(2*press);
    const upper=10+2*squish,middle=19+squish,base=28;
    const end=56+Math.round(press),front=end-20;
    // 中綿の丸みを残して、角を落とした三つ折りの輪郭
    function layer(y,x0,x1,r,top){
      const a=x0-20,b=x1-20,u=y+(x1-x0)*.5,v=u+10;
      for(const [c,h,w] of [["B",3,r+1],["S",2,r+1],["A",1,r+.85],["I",0,r],["F",-1,r-.3],["W",-2,r-.6]]){
        const e=[x0,y+h,x1,u+h,b,v+h,a,y+10+h];
        poly(c,...e);
        line(c,w*2+1|0,...e,x0,y+h);
      }
      line("I",1,a-2,y+13,b-3,v+3);
      line("C",1,a-2,y+14,b-3,v+4);
      if(top){
        line("C",1,a+2,y+6,b,v-5,x1-4,u-3);
        line("A",1,a+1,y+7,b,v-4,x1-2,u-3);
        line("C",1,a,y+8,b-2,v-3);
      }
    }
    layer(base,27,end-1,4.3,false);
    layer(middle,27,end,4.55,false);
    // 左手の折り目
    arc("S",5,8,middle+16,3.8,5,1.44,4.91,.35);
    arc("A",3,8,middle+16,3.7,4.5,1.56,4.92,.35);
    arc("F",2,9,middle+15,3.7,4.2,1.5,4.7,.35);
    layer(upper,28,end-3,4.55-.86*press,true);
    // 奥から手前へつながる、右の大きな丸い返し
    const h=middle-upper;
    for(const [c,dx,dy,r,k] of [["B",0,1,5.65,5],["S",-1,0,5.4,4.8],["A",-1.7,0,5.2,4.3],["C",-2.1,-1,5,3.65],["F",-2.66,-2,4.95,2.4],["W",-3,-3,4.75,1.7]]){
      for(let j=0;j<=20;j++)oval(c,end-j+dx,middle+14+j/2+dy-h*.45,r,h*.46+k,-.24);
    }
    arc("S",2,front-2,upper+24+h*.45,4.52,h*.48+2.3,-1.4,1.53,.24);
    arc("I",2,front-3,upper+24+h*.45,3.5,h*.48+.6,-1.17,1.57,.24);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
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
return futon_iso;
},
function(){
const dryingrack_iso = (() => {
  // 物干しスタンド　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", a: "#1b2b61", b: "#1a54b2", c: "#198be8"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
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
    const left=.06+.4*pulse(t,2,15,23,39),right=.06+.4*pulse(t,9,22,30,46);
    function bar(x,y,u,v,r=3){
      line("D",r+2,x,y,u,v);
      line("S",r+1,x,y-.6,u,v-.6);
      line("C",r,x-1,y-1,u-1,v-1);
    }
    for(const j of [0,12]){
      const x=15+j,y=26+j*.5;
      for(const [u,v] of [[x,y+27],[x+20,y+17]]){
        line("a",7,u-2,v-1,u+2,v+1);
        line("b",4,u-2,v-2,u+2,v);
        line("c",1,u-2,v-3,u+2,v-1);
      }
      bar(x+20,y-10,x,y+25,2);
      line("B",1,x+20,y-8,x+1,y+23);
      bar(x,y,x+20,y+15,2);
      ball("abcW",x+10,y+8,3.7,3.8);
    }
    // 平行な銀の横桟
    for(let j=0;j<=12;j+=6)bar(15+j,26+j*.5,35+j,16+j*.5,1);
    for(let x=15;x<=35;x+=20){
      const y=26-(x-15)*.5;
      bar(x,y,x+12,y+6,2);
    }
    // 青い留め具を中心に翼が交互に持ち上がる
    for(const [x,y,sgn,angle] of [[15,26,-1,left],[35,16,1,right]]){
      const dx=Math.round(sgn*12*Math.cos(angle)),dy=-dx*.5-Math.round(14*Math.sin(angle));
      for(let j=0;j<=12;j+=6)
        bar(x+j,y+j*.5,x+j+dx,y+j*.5+dy,1);
      bar(x+dx,y+dy,x+dx+12,y+dy+6,1);
      for(const i of [0,12])ball("abcW",x+i,y+i*.5,3.33,3.25,.12);
    }
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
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
return dryingrack_iso;
},
function(){
const gardenparasol_iso = (() => {
  // ガーデンパラソル　12fps・58コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", M: "#781935", E: "#bb1531", R: "#fa3a48", P: "#ff827e",
    j: "#492134", H: "#773520", J: "#af5126", O: "#e67926", T: "#f6a454",
    G: "#ffbf24", Y: "#fff18b", F: "#fff4d0"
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
    const lift=pulse(t,2,15,18,37),up=Math.round(2*lift);
    // 支柱の奥に見える内張り
    disk("T","H",32,24,3.45,2.35,36);
    rect("J",30,25,4,35);
    rect("O",30,25,2,35);
    rect("T",30,26,1,32);
    oval("j",32,27,28.4,11.85);
    arc("D",2,32,28,26,10,.25,2.86);
    // 縫い目ごとに裾の角度を変えた天幕
    const marks=[-29,-20,-8,8,20,29];
    for(let i=0;i<5;i++){
      const red=i%2===0,flutter=Math.round(1.4*Math.sin(a-i*.85)-lift);
      const u=marks[i],v=marks[i+1];
      const edge=x=>26+10*Math.sqrt(1-(x/29)**2)-up;
      for(let j=u;j<=v;j++){
        const x=32+j,k=(j-u)/(v-u),h=Math.sqrt(Math.max(0,1-(2*k-1)**2)),y=edge(u)*(1-k)+edge(v)*k;
        rect(red?"M":"B",x,y-1,1,4+flutter+Math.round(h*4.4));
        rect(red?"E":"A",x,y-1,1,3+flutter+Math.round(h*4.4));
        rect(red?"R":"F",x,y-1,1,2+flutter+Math.round(h*3.8));
        if(k<.55&&k>.18)rect(red?"P":"W",x,y+1+flutter,1,2);
      }
      // 頂点から張り出す傘骨に合わせて、布の角度を変える
      for(let j=0;j<=55;j++){
        const k=j/55,f=k*(1.29-.29*k);
        const l=32+u*f,r=32+v*f;
        const y=x=>7+(19+10*Math.sqrt(Math.max(0,1-(x/29)**2))-up)*k;
        line(red?(i===0?"E":i===4?"M":"R"):(i<2?"W":"F"),2,l,y(u),r,y(v));
        
      }
      if(i===2)line("P",2,31,13,28,23,27,30);
      if(i===0)line("R",2,22,14,13,21,10,26);
      if(i===4)line("E",2,41,16,47,23,50,28);
      line(red?"M":"A",1,32+u,26+10*Math.sqrt(1-(u/29)**2)-up,32+v,26+10*Math.sqrt(1-(v/29)**2)-up);
    }
    disk("T","H",32,7,4.25,2.17,2);
    ball("JOGY",32,5,3.78,3.66);
  }
  return function(frame = 0) {
    const t = frame % 58;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/58);
    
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
return gardenparasol_iso;
},
function(){
const ventfan_iso = (() => {
  // 換気扇　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", Q: "#18213d"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const phase=t/56,angle=Math.PI*2*phase-Math.sin(a),s=-.27;
    // 奥の側板から白い角枠へ
    for(let i=9;i>=0;i--){
      const x=35-i,y=34-i/2;
      const p=[-21,-23,20,-23,23,-20,23,20,20,23,-20,23,-23,20,-23,-21].map((n,j,v)=>j%2?y+n+s*v[j-1]:x+n);
      poly(i>7?"B":i>2?"S":i?"A":"C",...p);
      line(i>7?"S":i>1?"C":"W",1,...p.slice(0,6));
    }
    line("W",1,13,21,13,58);
    oval("S",35,34,21.3,21.3,s);
    oval("D",35,34,20.25,20.55,s);
    oval("Q",36,35,19.46,19.52,s);
    arc("B",2,35,34,18.95,19.55,3.22,5.58,s);
    // 幅広く反った四枚の羽根
    for(let j=0;j<4;j++){
      const blade=(...v)=>turn(0,0,angle+Math.PI*j/2,...v).map((q,i,r)=>i%2?34+q+s*r[i-1]:35+q);
      const e=blade(-3,-2,-6,-8,-6,-13,-3,-17,3,-18,9,-15,12,-10,10,-8,4,-7,2,-3);
      poly("B",...e.map((n,i)=>i%2?n+1:n-1));
      poly("S",...e);
      poly("A",...blade(-5,-7,-5,-12,-3,-16,3,-17,8,-14,10,-11,5,-12,0,-11,-3,-7));
      line("C",2,...blade(-3,-13,0,-15,4,-15));
      line("W",1,...blade(-1,-15,2,-15));
    }
    oval("D",35,35,6.35,6.28,s);
    ball("BSAACW",35,34,6.35,6.23,s);
    oval("B",35,34,1.85,1.6,s);
    for(const x of [-19,19])for(const y of [-19,19]){
      const v=34+y+s*x;
      ball("BSACW",35+x,v,1.93,2.1,s);
      line("B",1,34+x,v,36+x,v-1);
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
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
return ventfan_iso;
},
function(){
const dishwasher_iso = (() => {
  // 食器洗い機　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", G: "#ffc523", L: "#b1ed58", Q: "#104967",
    Z: "#098d9d", X: "#2dd1c5", z: "#9dffeb", d: "#55cdff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const open=pulse(t,17,28,39,56),blink=t<19&&t%6<4;
    block("S","B","D",31,5,18,30,34);
    line("D",2,2,53,19,62,48,47);
    block("C","S","B",31,1,18,30,7);
    line("W",1,2,16,31,2,48,10);
    line("A",1,1,16,19,25,48,10);
    line("D",1,1,24,19,33,49,18);
    panel("S",20,26,28,5);
    ball("BSCAW",24,26,2.35,2.55,-.31);
    panel("Q",33,20,13,5);
    panel(blink?"z":t>=19&&t<56?"L":"X",34,21,6,2);
    panel(blink?"d":"Z",34,23,6,1);
    panel("C",41,17,2,3);
    panel("G",44,16,2,3);
    // 扉の奥のワイヤーかご
    panel("K",20,33,29,26);
    panel("B",21,34,26,22);
    panel("D",22,34,24,17);
    const y=43-Math.round(open);
    panel("S",22,y,24,4);
    panel("A",22,y,24,2);
    for(let i=0;i<7;i++)rect("C",24+i*3,y-i*1.5-7,1,9);
    panel("W",23,y-3,22,1);
    // 底の蝶番は動かさず、取っ手の側を右下に倒す
    const dx=11*open,dy=8*open;
    const p=(x,h)=>[19+x+dx*h/26,59-x*.5-h+dy*h/26];
    function face(c,u,v,w,h){
      poly(c,...p(u,v),...p(u+w,v),...p(u+w,v+h),...p(u,v+h));
    }
    const edge=(...q)=>p(...q).map((n,i)=>n-(i%2?1:2));
    poly("B",...edge(0,0),...p(0,0),...p(0,26),...edge(0,26));
    poly("C",...edge(0,26),...edge(30,26),...p(30,26),...p(0,26));
    face("D",0,0,30,26);face("S",1,1,28,24);
    face("A",2,3,25,22);
    face("C",2,3,2,21);
    line("C",2,...p(10,5),...p(21,17));
    line("C",1,...p(15,5),...p(23,14));
    line("B",4,...p(6,20),...p(24,20));
    line("D",2,...p(6,20),...p(24,20));
    line("W",1,...p(6,22),...p(24,22));
    line("A",2,...p(1,25),...p(29,25));
    line("C",1,...p(0,26),...p(29,26));
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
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
return dishwasher_iso;
},
function(){
const wallshelf_iso = (() => {
  // 壁掛け棚　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#1f1936", B: "#333672", S: "#656da1", A: "#afc5ec",
    W: "#fffefa", H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    I: "#ffd588", F: "#fff1c0", Q: "#104967"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const load=pulse(t,8,22,27,43),sag=Math.round(1.6*load);
    // 板を支える二つの三角金具
    for(const [x,y] of [[10,34],[39,19.5]]){
      block("B","D","B",x+3,y-3,5,6,24);
      line("S",1,x-2,y+1,x-2,y+20,x+2,y+22);
      line("B",5,x+3,y+17,x+15,y+7);
      line("D",2,x+4,y+18,x+16,y+8);
      line("S",1,x+2,y+16,x+14,y+6);
      line("B",3,x,y,x+15,y+7);
    }
    // 年輪の見える木口と、長い木目
    block("T","H","J",47,3+sag,14,46,8);
    line("I",1,1,26+sag,47,3+sag,61,10+sag);
    line("F",1,2,26+sag,16,19+sag);
    line("O",2,16,34+sag,60,12+sag);
    line("I",1,15,33+sag,61,10+sag);
    line("O",1,9,25+sag,20,20+sag,32,14+sag,41,8+sag);
    line("O",1,18,27+sag,30,21+sag,40,15+sag,53,9+sag);
    line("I",1,24,23+sag,32,19+sag,37,16+sag);
    line("I",1,34,12+sag,42,8+sag,47,7+sag);
    line("H",1,22,35+sag,41,26+sag,49,21+sag);
    line("T",1,21,33+sag,39,24+sag);
    line("J",1,2,27+sag,14,33+sag);
    arc("O",1,8,37+sag,5.4,5.9,3.35,5.95,.5);
    arc("T",1,8,37+sag,3.5,3.55,3.45,5.95,.5);
    for(const [x,y,start] of [[15,55,0],[44,40.5,13]]){
      const f=pulse(t,start+1,start+12,start+17,start+29);
      const angle=Math.PI*f,u=Math.round(1.6*Math.cos(angle)),v=Math.round(1.6*Math.sin(angle));
      oval("D",x,y,3.7,3.65,-.35);
      ball("SAWA",x,y,2.77,2.63,-.32);
      line("D",1,x-u,y-v,x+u,y+v);
      dot("W",x-1,y-1);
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
return wallshelf_iso;
}
]);
