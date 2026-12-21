window.pixelBatch("1451-iso",[
function(){
const ladder_iso = (() => {
  // はしご　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147",
    I: "#ffc779"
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
    const flex=Math.sin(a);
    const shift=y=>Math.round(flex*(44-y)*.05);
    // 二本の角材、天端と木口
    for(const [x,y] of [[43,1],[16,14]]){
      for(let j=44;j>=0;j--){
        const X=x+shift(j);
        line("J",2,X-4,y+j+2,X,y+j+4);
        line("O",2,X,y+j+4,X+5,y+j+1.5);
        line("T",1,X+1,y+j+3,X+4,y+j+2);
        line("H",1,X+5,y+j+2,X+5,y+j+3);
      }
      const X=x+shift(0);
      block("I","J","T",X, y,5,4,2,"O");
      line("I",1,X-2,y+2,X+1,y+.5);
      line("I",1,X,y+1,X+3,y+2);
    }
    for(let i=0;i<5;i++){
      const j=5+8*i,y=16+j,x=19+shift(j);
      // 横木と両端の鋲
      panel("H",x+2,y-1,23,4);
      panel("O",x+2,y-1,23,2);
      line("I",1,x+2,y-1,x+23,y-11.5);
      const r=Math.round(2*pulse(t,2+6*i,6+6*i,8+6*i,13+6*i));
      for(const [u,v] of [[x-1,y+1],[x+26,y-12]]){
        oval("H",u,v,2.66,2.85,-.25);
        ball("DBAC",u,v,2.1,2.15,-.25);
        if(r)spark("W",u,v,r);
      }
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
return ladder_iso;
},
function(){
const hammock_iso = (() => {
  // ハンモック　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#75503c", S: "#eca24e", C: "#dbf1ff", W: "#fffef9",
    H: "#703422", J: "#9c4926", T: "#e99147", I: "#ffc779", F: "#ffe6a9",
    Q: "#16487c", Z: "#008ba8", X: "#16dabd", z: "#95ffef"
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
  function draw(t,a) {
    const swing=Math.round(3*Math.sin(a));
    // 固定輪から横棒に伸びるロープ
    for(const [x,y,u,v] of [[5,29,18,29],[58,2,48,12]]){
      for(let i=-1;i<=1;i++){
        line("B",3,x,y,u+5*i,v+8*i);
        line("I",1,x,y,u+5*i,v+8*i);
      }
      oval("H",x,y,4.05,4.65,-.2);
      oval("F",x,y,3.25,3.7,-.2);
      oval("",x,y,2.35,2.55,-.2);
    }
    // 縞の布をたるませ、中央だけを前後に振る
    for(let j=-10;j<=10;j++){
      const pts=[];
      for(let i=0;i<=36;i++){
        const f=i/36,slack=Math.sin(Math.PI*f);
        pts.push(18+30*f+j*.58+slack*swing*.63,29-17*f+j*.86+slack*(20+swing+.2*j));
      }
      const c=j< -8?"Q":j< -6?"X":j< -3?"C":j<0?"Z":j<3?"W":j<6?"X":j<8?"C":j<10?"Z":"Q";
      line(c,3,...pts);
      if(j===10)line("Z",1,...pts.slice(4,28));
      if(j===-1)line("z",1,...pts.slice(40,64));
      if(j===-5||j===3)line("z",1,...pts.slice(14,54));
    }
    for(const [x,y] of [[18,29],[48,12]]){
      tube("HJTIF",x-6,y-9,2.7,x+6,y+9,2.7);
      line("I",1,x-6,y-9,x+5,y+7);
      oval("J",x+6,y+9,2.52,2.25,-.6);
      dot("F",x+5,y+8);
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
return hammock_iso;
},
function(){
const birdcage_iso = (() => {
  // 鳥かご　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", F: "#fff8cd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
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
    const rise=Math.round(14*pulse(t,8,20,31,46));
    // 奥の金線を手前より暗く描く
    function wire(x,y,front){
      const path=[32,13,32+(x-32)*.53,14,x,y-11,x,y];
      curve(front?"H":"J",3,...path);
      curve(front?"Y":"O",1,...path);
      line(front?"H":"J",3,x,y,x,front?y+19:41);
      line(front?"G":"O",1,x,y,x,front?y+19:41);
    }
    for(let i=0;i<=6;i++){
      const b=i*Math.PI/6;
      wire(32+Math.round(22*Math.cos(b)),28-9*Math.sin(b),false);
    }
    arc("H",3,32,28,22,9,Math.PI,Math.PI*2);
    arc("G",1,32,28,22,9,Math.PI,Math.PI*2);
    disk("b","a",32,50,24.8,10.65,3);
    disk("d","b",32,48,24.8,10,4);
    oval("a",32,48,22,8.8);
    oval("c",32,49,20,7.4);
    for(let i=0;i<=6;i++){
      const b=i*Math.PI/6,x=32+Math.round(22*Math.cos(b)),y=28+9*Math.sin(b);
      if(i===2||i===3){
        curve("H",3,32,13,32+(x-32)*.53,14,x,y-11,x,y);
        curve("Y",1,32,13,32+(x-32)*.53,14,x,y-11,x,y);
      }else wire(x,y,true);
    }
    arc("H",4,32,28,22,9,0,Math.PI);
    arc("G",2,32,28,22,9,0,Math.PI);
    arc("F",1,32,27,22,9,.9,2.96);
    arc("a",5,32,49,22.75,9.15,0,Math.PI);
    arc("c",3,32,49,22.75,9.15,0,Math.PI);
    arc("n",1,32,48,22.75,9.15,1.32,3.12);
    // 縦に滑る小扉
    const y=38-rise;
    for(let i=0;i<=4;i++){
      const x=27+5*i,h=y-i;
      line("H",3,x,h,x,h+18);
      line("Y",1,x,h,x,h+18);
    }
    for(const h of [y,y+17]){
      panel("H",25,h-1,24,4,-.22);
      panel("G",26,h-1,22,2,-.22);
      line("F",1,27,h-1,43,h-5);
    }
    ball("HOGY",37,y+14,3,2.8);
    arc("H",4,32,8,5,5,0,Math.PI*2,-.32);
    arc("G",2,32,8,5,5,0,Math.PI*2,-.32);
    disk("Y","H",32,12,6.8,3.15,3);
    arc("G",2,32,13,6,3,.3,2.8);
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
return birdcage_iso;
},
function(){
const aquarium_iso = (() => {
  // 水槽　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", b: "#0b61bb", c: "#1095ee", d: "#39d9ff",
    n: "#9af5ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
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
    block("S","D","B",41,30,21,39,5);
    block("C","A","n",41,4,21,39,26);
    panel("S",4,25,1,22,.5);
    panel("A",24,34,35,19);
    const wave=x=>Math.sin(x*.29-2*a)+.6*Math.sin(x*.47-a);
    // 光が届く水面と正面の水
    for(let x=4;x<=60;x++){
      const u=x-23,y=42-.5*Math.abs(u),r=wave(x);
      const top=Math.round(y+1.22*r);
      const rear=Math.round(13+.5*Math.abs(x-41)+.72*wave(x+14));
      const floor=Math.round(y+17);
      for(let j=rear;j<=floor;j++){
        const h=j-top;
        let c=h<0?"n":u<0?"c":"d";
        if(h<=0)c=h===0?"W":j<rear+2?"d":"n";
        else if(h<3)c="n";
        else if(h>12)c=u<0?"b":"c";
        else if(x===20||x===57)c="b";
        if(r>0&&j===floor-3+Math.round(r))c="n";
        if(r>.95&&j===floor-1)c="W";
        dot(c,x,j);
      }
    }
    for(let j=0;j<2;j++){
      const pts=[];
      for(let i=0;i<=14;i++){
        const x=19+14*j+i;
        pts.push(x,28+j-i*.5+wave(x+j*6));
      }
      line(j?"d":"W",1,...pts);
    }
    // 黒いフレームとコーナーの厚み
    line("C",1,23,36,23,57);
    line("W",2,7,27,7,41);
    line("C",2,57,22,57,34);
    line("W",2,30,36,30,46);
    line("C",1,32,34,32,40);
    panel("D",2,24,22,4,.5);
    panel("B",23,34,40,4);
    panel("D",2,51,22,4,.5);
    panel("B",23,61,40,4);
    line("S",1,3,51,23,61,61,42);
    line("D",3,3,23,41,4,61,14);
    line("S",1,4,22,41,3,60,13);
    line("B",2,2,23,23,34,62,14);
    line("A",1,3,22,23,32,60,14);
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
return aquarium_iso;
},
function(){
const trafficgate_iso = (() => {
  // 駐車場のゲート　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffb91d",
    Y: "#c8ff96", N: "#0b753c", U: "#0faf4a", L: "#80f36b"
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
    const open=pulse(t,10,24,41,57),go=t>5&&t<57;
    const tilt=Math.round(11*open*open*(3-2*open));
    // 鋳物の脚と黄色の制御箱
    block("S","D","B",12,43,11,10,6);
    block("G","J","O",12,16,10,9,30);
    panel("G",13,26,9,24);
    panel("O",4,21,8,27,.5);
    panel("G",5,24,6,20,.5);
    panel("O",6,42,4,2,.5);
    panel("H",14,45,6,1);
    panel("H",14,48,6,1);
    block("B","D","D",12,14,11,10,5);
    block("S","B","D",12,13,11,10,3,"A");
    panel("K",12,24,11,6);
    panel(go?"N":"E",13,24,9,4);
    panel(go?"U":"R",13,24,9,2);
    panel(go?"L":"P",14,23,6,1);
    dot("W",16,22);
    line(go?"L":"P",1,15,23,19,21);
    // 手前の軸から、右へ上がる赤白の遮断棒
    const rad=.45-tilt*.096;
    const p=(u,v)=>[18+Math.cos(rad)*u-Math.sin(rad)*v,35+Math.sin(rad)*u+Math.cos(rad)*v];
    const strip=(c,start,end,z,w)=>poly(c,...p(start,z),...p(end,z),...p(end,w),...p(start,w));
    strip("B",0,44,-4,4);
    for(let i=0;i<8;i++){
      const x=i*5.35,y=x+5.35,d=i%2;
      poly(d?"M":"S",...p(x+1,-2),...p(y+1,-2),...p(y-1,4),...p(x-1,4));
      poly(d?"R":"C",...p(x+1,-3),...p(y+1,-3),...p(y-1,2),...p(x-1,2));
      line(d?"P":"W",2,...p(x+1,-3),...p(y+1,-3));
    }
    strip("D",43,44,-3,3);
    oval("K",18,35,8.6,8.8,-.17);
    ball("DBSA",19,35,7.9,8,-.17);
    oval("D",20,35,5.8,6.2,-.2);
    ball("BSAC",21,35,4.8,4.9,-.2);
    line("W",1,19,33,21,32);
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
return trafficgate_iso;
},
function(){
const pylon_iso = (() => {
  // 送電鉄塔　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#2f2b44", B: "#51587b", S: "#839abe", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    Y: "#fff28a", Q: "#104362", Z: "#027c89", X: "#24cab9"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    function strut(c,x,y,u,v,w=3){
      line("D",w,x,y,u,v);
      line(c,w-2,x-1,y-1,u-1,v-1);
    }
    // 四本の脚と筋交い
    for(const [x,y,u,v] of [[31,13,34,45],[34,12,49,49],[28,17,13,53],[34,18,32,58]]){
      block("S","D","B",u,v-2,5,5,3);
      strut("S",x,y,u,v,5);
      line("A",1,x-1,y,u-1,v-2);
    }
    for(const [x,y,u,v] of [[15,51,32,38],[21,36,30,55],[32,53,43,35],[33,40,47,48],[23,34,32,24],[26,23,32,37],[32,33,39,21],[33,27,43,36]]){
      strut("A",x,y,u,v);
    }
    strut("A",20,39,32,45);
    strut("S",32,45,44,39);
    strut("C",32,5,23,30,4);
    strut("S",32,5,40,27,4);
    // 三段の腕から下がるがいし
    for(let j=0;j<3;j++){
      const w=15+5*j,y=13+j*11;
      for(const side of [-1,1]){
        const u=32+side*w,v=y-side*w*.34;
        const s=Math.sin(a+j*.58);
        line("D",2,u,v,u+Math.round(1.6*s),v+8);
        for(let k=0;k<3;k++){
          const h=4+k*2,x=u+Math.round(s*h*.245);
          oval("Q",x,v+h,3.18-k*.35,1.47,-.19);
          line("Z",1,x-2,v+h,x+2-k*.5,v+h);
          dot("X",x-1,v+h);
        }
      }
      const l=32-w,h=y+w*.34;
      panel("D",l-1,h-2,2*w+2,5,-.34);
      panel("S",l,h-2,2*w+1,3,-.34);
      panel("C",l,h-2,2*w+1,1,-.34);
      poly("A",l,h-2,l+3,h-4,35+w,h-w*.68-4,32+w,h-w*.68-2);
      line("W",1,l,h-2,32+w,h-w*.68-2);
    }
    disk("M","D",32,7,4.7,2.65,3);
    ball("MMRP",32,5,3.7,3.4);
    if(t%28<10){
      line("P",2,30,5,34,5);
      spark("Y",32,5,t%28<5?1:2);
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
return pylon_iso;
},
function(){
const watertower_iso = (() => {
  // 給水塔　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", a: "#122545", b: "#125195", c: "#178ada", d: "#54c4f7",
    n: "#9ceeff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    for(const [x,y,u,v] of [[32,27,32,48],[50,30,53,53],[15,31,12,53],[32,34,31,59]]){
      block("B","D","D",u,v-2,4,4,2);
      line("D",5,x,y,u,v);
      line("S",3,x-1,y,u-1,v-1);
      line("A",1,x-1,y,u-1,v-2);
    }
    for(const [x,y,u,v] of [[13,52,31,40],[15,36,31,58],[33,56,50,35],[33,41,51,50]]){
      line("D",3,x,y,u,v);
      line("S",1,x-1,y,u-1,v);
    }
    line("B",3,13,39,31,46,51,39);
    line("A",1,13,38,31,45,51,38);
    tube("DBSA",32,29,3.3,32,47,3.6);
    // タンクの底と水位計
    ball("DBSbc",32,28,21.5,13.55);
    ball("Bbbcd",32,26,22.45,13.55);
    for(let i=-22;i<=22;i++){
      const h=Math.sqrt(1-(i/22.5)**2),y=30+Math.round(h*6);
      const c=i>17?"b":i>8?"c":i< -18?"c":i< -5?"n":"d";
      rect(c,32+i,14,1,y-14);
      rect("b",32+i,y-1,1,2);
    }
    const level=6+Math.round(4*Math.sin(a));
    panel("B",42,23,8,14,-.35);
    for(let i=0;i<11;i++){
      line(i===level-1?"W":i<level?"d":"a",1,44,35-i,48,34-i);
      if(i%3===0)dot("C",48,34-i);
    }
    const x=25+Math.round(11*Math.sin(a));
    line("W",3,x,24,x,29);
    line("n",2,x+3,24,x+4,24);
    // 浅い円すいの屋根
    disk("E","M",32,14,26.65,10.95,2);
    oval("E",32,14,26.5,10.66);
    poly("E",6,13,10,9,29,1,35,1,53,9,58,13);
    poly("M",35,2,55,11,58,14,56,18,47,22);
    poly("R",9,14,29,2,34,2,41,22,32,24,20,22,13,19);
    poly("P",11,14,29,3,21,19,15,17);
    line("P",3,14,15,28,5);
    line("W",1,18,12,25,7);
    arc("P",1,32,14,24,9,1.45,2.75);
    disk("R","M",32,3,4,1.85,2);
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
return watertower_iso;
},
function(){
const garbagetruck_iso = (() => {
  // ごみ収集車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", R: "#fc3342", J: "#aa5128", O: "#ca7026",
    G: "#ffb91d", Y: "#fff574", V: "#133e31", N: "#096435", U: "#23ab4b",
    L: "#71dc62", b: "#125195", d: "#54c4f7", n: "#9ceeff", o: "#ff6b22"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const pressure=pulse(t,5,16,23,37),lamp=t%12;
    block("D","B","D",18,21,41,14,7);
    panel("S",5,31,39,3,.5);
    oval("K",54,46,5.55,6.9,.27);
    // 緑の荷箱と後ろの圧縮部
    block("L","N","V",20,2,27,16,19,"V");
    panel("U",8,14,22,15,.5);
    panel("N",10,16,2,14,.5);
    panel("N",25,23,2,14,.5);
    line("L",2,8,14,29,24);
    line("N",1,8,12,30,23);
    line("C",2,9,25,30,35);
    line("U",1,14,6,33,15);
    poly("N",2,31,1,22,3,13,9,8,21,2,27,5,12,14,10,31,6,34);
    poly("U",2,23,2,16,7,10,20,3,25,4,10,12,6,22);
    line("L",2,5,16,8,12,21,5);
    panel("D",1,22,8,10,.5);
    const y=29-Math.round(5*pressure);
    panel("U",1,21,8,y-21,.5);
    panel("A",1,y-2,8,2,.5);
    panel("W",1,y-2,7,1,.5);
    panel("R",1,30,4,3,.5);
    panel("S",2,33,7,2,.5);
    // 白いキャブ、青い窓、ヘッドライト
    poly("S",32,22,47,15,57,20,62,32,62,43,46,51,32,44);
    poly("W",33,23,47,16,57,21,43,28);
    poly("A",33,23,43,28,48,39,48,51,33,44);
    poly("W",33,23,43,28,47,39,33,33);
    poly("D",35,26,42,29,45,38,35,33);
    poly("d",36,27,41,29,43,36,36,33);
    poly("b",36,33,40,31,43,36);
    line("n",1,37,28,40,30);
    poly("D",43,29,57,22,62,33,48,40);
    poly("d",45,29,56,24,60,32,49,38);
    poly("b",50,37,58,28,60,32);
    line("n",2,47,31,51,27);
    line("W",1,48,34,56,26);
    panel("C",34,35,13,6,.5);
    panel("W",48,41,15,9);
    panel("N",33,38,15,2,.5);
    panel("U",48,43,15,2);
    panel("D",52,42,7,5);
    panel("Y",48,42,4,3);
    panel("Y",60,36,3,3);
    panel("S",47,49,16,3);
    panel("C",48,49,14,1,-.5);
    line("D",1,35,37,37,38);
    // 回転灯の中を走る光
    disk("B","D",43,20,5.35,2.4,2);
    disk("G","o",43,17,4.1,2.1,3);
    if(lamp<8){
      line("Y",2,40+Math.floor(lamp*.8),17,40+Math.floor(lamp*.8),20);
      if(lamp===3)spark("W",42,17,2);
    }
    for(const [x,y] of [[14,38],[40,51]]){
      oval("K",x+1,y-1,7.95,8.15,.2);
      oval("D",x,y,7.3,7.75,.2);
      oval("B",x-1,y,5,5.65,.24);
      ball("BSAC",x-1,y,4.35,4.95,.24);
      oval("B",x-1,y,2.2,2.45,.24);
      dot("C",x-2,y-2);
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
return garbagetruck_iso;
},
function(){
const tankertruck_iso = (() => {
  // タンクローリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", Y: "#ffec76", b: "#125195", d: "#54c4f7", n: "#9ceeff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // シャシーと赤い運転席
    block("B","D","B",17,22,43,14,5);
    panel("S",5,31,41,2,.5);
    panel("E",2,29,6,4,.5);
    oval("K",54,45,6,7,.19);
    // 銀色の円筒の奥行きに沿った反射帯
    for(let u=0;u<=20;u++){
      const x=13+u,y=16+.5*u;
      oval("B",x,y,11.75,12.85,-.26);
      oval("A",x,y-2,11.55,11,-.26);
      oval("C",x-1,y-4,10.45,8.9,-.26);
      oval("W",x-2,y-7,8.5,5.75,-.26);
    }
    ball("BSSACW",33,26,10.65,12.25,-.32);
    panel("E",3,20,26,4,.5);
    panel("R",4,20,25,2,.5);
    line("R",2,28,33,31,34,34,33);
    const gleam=t-7;
    if(gleam>=0&&gleam<31){
      for(let y=4;y<=35;y++){
        const x=gleam+Math.round((17-y)*.32);
        if(x<3||x>30)continue;
        for(let i=0;i<3;i++){
          const c=at(x+i,y);
          if(c==="E"||c==="R")dot("P",x+i,y);
          if("BSAWC".includes(c)&&c)dot(i===0?"C":"W",x+i,y);
        }
      }
    }
    for(const u of [0,16]){
      const x=13+u,y=16+u*.5;
      arc("B",3,x,y,11.4,12.55,1.94,5.35,-.28);
      arc("S",1,x-1,y,11.4,12.55,1.94,5.28,-.28);
      arc("A",1,x-1,y,11.4,12.55,3.45,4.57,-.28);
    }
    disk("S","B",22,7,6.25,2.9,3);
    oval("C",22,7,4.74,1.65);
    poly("M",33,23,47,16,57,21,62,33,62,44,47,52,33,45);
    poly("R",34,23,48,16,57,21,44,28);
    line("P",2,36,23,48,17,54,20);
    poly("E",34,24,44,29,48,39,48,50,34,43);
    poly("D",36,27,42,30,45,38,36,34);
    poly("d",37,28,41,30,43,36,37,33);
    poly("b",37,33,41,31,43,36);
    line("n",1,37,29,40,30);
    poly("D",44,29,57,22,62,34,48,41);
    poly("b",46,29,56,24,60,33,49,39);
    poly("d",46,29,56,24,57,26,49,36);
    line("n",2,47,31,53,26);
    line("W",1,49,35,57,27);
    panel("R",48,41,15,8);
    panel("R",35,35,12,4,.5);
    panel("D",36,36,3,2,.5);
    panel("Y",48,42,4,3);
    panel("Y",60,36,3,3);
    panel("M",52,43,8,5);
    panel("S",47,49,16,3);
    panel("A",48,49,13,1);
    for(const [x,y] of [[8,34],[21,41],[41,51]]){
      oval("K",x+1,y-.7,6.82,7.6,.22);
      oval("D",x,y,6.14,6.88,.22);
      oval("S",x-1,y,4.12,4.71,.25);
      oval("B",x-1,y,2.6,3.18,.25);
      for(let j=0;j<3;j++){
        const angle=3*a+j*Math.PI*2/3;
        dot("W",x-1+2.5*Math.cos(angle),y+2.75*Math.sin(angle));
      }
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
return tankertruck_iso;
},
function(){
const freightwagon_iso = (() => {
  // 貨車　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    M: "#64152a", E: "#be4042", j: "#482333", H: "#842132", J: "#b2353b",
    O: "#d55142", T: "#e78468"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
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
    const j=Math.round(.72*Math.sin(t*Math.PI/5)),angle=t*Math.PI/10;
    // 台車と連結器
    block("B","D","K",21,24,41,18,5,"S");
    for(const [x,y] of [[9,25],[54,48]]){
      block("S","D","B",x-4,y-3,11,4,4);
      block("B","K","D",x+1,y-2,4,6,4);
    }
    for(const d of [0,22]){
      for(const k of [0,10]){
        const x=9+d+k,y=39+(d+k)*.5;
        oval("K",x+1,y-1,5.55,6.9,.28);
        oval("B",x,y,4.95,5.6,.3);
        oval("D",x,y,4.1,4.9,.3);
        for(const sign of [-1,1]){
          const u=sign*Math.cos(angle)*3.19,v=sign*Math.sin(angle)*3.95+.3*u;
          line("S",1,x,y,x+u,y+v);
          dot("A",x+u,y+v);
        }
      }
      panel("K",8+d,37+d*.5,13,4,.5);
      panel("S",8+d,38+d*.5,13,2,.5);
      for(const u of [0,10])ball("DBSA",9+d+u,39+(d+u)*.5,2.1,2.1,.24);
    }
    // 上端の内側に見える空の荷室
    block("J","H","M",20,3+j,42,17,18);
    panel("J",4,13+j,40,14,.5);
    panel("H",46,33+j,15,15);
    poly("j",20,5+j,58,24+j,45,30+j,7,12+j);
    poly("M",20,6+j,20,15+j,45,28+j,52,26+j,57,24+j);
    poly("H",9,12+j,20,6+j,20,16+j,17,16+j);
    line("O",2,4,12+j,20,4+j,60,24+j);
    line("T",1,5,12+j,20,5+j,57,23+j);
    for(let i=0;i<=5;i++){
      const x=4+8*i,y=13+j+4*i;
      rect("M",x,y,3,15);
      rect("O",x,y,1,15);
      dot("T",x,y);
    }
    for(let i=0;i<2;i++){
      panel("M",49+8*i,32+j-i*4,3,16);
      panel("J",49+8*i,32+j-i*4,1,14);
    }
    panel("O",3,11+j,43,2,.5);
    panel("E",45,32+j,18,2);
    line("T",1,3,11+j,45,32+j,62,24+j);
    line("M",2,4,29+j,45,49+j,61,41+j);
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return freightwagon_iso;
}
]);
