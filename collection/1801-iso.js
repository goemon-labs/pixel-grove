window.pixelBatch("1801-iso",[
function(){
const unicorn_iso = (() => {
  // ユニコーン　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#756298", A: "#abb1dd", C: "#dedffd",
    W: "#fffdf5", J: "#a84e29", O: "#cf722e", T: "#ef9945", G: "#ffbd32",
    Y: "#fff38b", Z: "#108398", f: "#4a2363", g: "#7640b9", h: "#ba74ef",
    i: "#e1abff", p: "#ff90b5", u: "#ffcedc", t: "#ffdab5"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const b=Math.round(2*pulse(t,22,32,36,48)),wind=2*a;
    const sway=(...q)=>q.map((n,i)=>i%2?n:n+Math.round(.15*Math.max(0,q[i+1]-26)*Math.sin(wind-(q[i+1]-26)*.09)));
    // 流れる尾
    rim("g","f",...sway(22,25,16,23,10,25,7,30,5,38,2,42,8,42,5,45,14,43,19,35,24,31));
    poly("h",...sway(18,25,12,27,9,34,4,41,9,39,15,30,18,28));
    line("i",2,...sway(17,26,12,28,9,33,8,36));
    line("u",1,...sway(13,28,10,31));
    line("h",1,...sway(17,31,14,38,10,42));
    function hoof(x,y,near){
      tube(near?"BAACWW":"DBBA",x+1,y-17,4.41,x-1,y-9,2.73,x,y-3,3.15);
      rim("J","D",x-4,y-5,x+2,y-6,x+6,y-2,x+6,y+1,x+1,y+3,x-4,y+1);
      poly(near?"G":"T",x-3,y-5,x+2,y-5,x+4,y-2,x+1,y,x-3,y-1);
      line("Y",1,x-2,y-4,x-2,y-2,x+1,y-1);
    }
    hoof(28,47,false);hoof(48,54,false);
    tube("BBACCWW",25,31,10.9,39,37,10.7);
    hoof(18,52,true);hoof(36,59,true);
    ball("BAACWWW",23,31,9.17,10.44,.18);
    oval("W",29,29,6.5,3.84,.21);
    line("C",2,19,38,22,39,24,38);
    tube("BAACWWW",38,37,9.12,43,23+b,8.76);
    line("W",2,18,31,19,28,24,26);
    line("C",1,30,39,34,41,35,45);
    const mane=(...q)=>q.map((n,i)=>! (i%2)?n:n+Math.round(b*.5+.17*Math.max(0,38-q[i-1])*Math.sin(wind+(q[i-1]-31)*.17)));
    rim("g","f",...mane(45,14,37,13,33,16,27,22,21,22,25,25,29,25,25,29,30,29,29,33,36,31,39,27,42,22));
    poly("h",...mane(42,15,35,16,30,22,24,23,32,24,33,28,31,31,37,27));
    line("i",2,...mane(38,16,34,18,30,22,28,22));
    line("p",1,...mane(37,21,35,25,32,26));
    const p=(...q)=>q.map((n,i)=>n+(i%2?b:0));
    rim("C","B",...p(47,18,52,10,55,10,54,19));
    ball("BACWWW",...p(47,23),11.13,10.76,.25);
    tube("BAACWWW",...p(49,25),7.28,...p(56,31),6.26);
    ball("puutW",...p(56,31),6.06,4.96,.15);
    oval("D",60,31+b,1.11,1.06);
    line("B",1,...p(54,33,56,34,58,34));
    line("p",2,...p(42,28,45,29));
    rim("W","B",...p(39,22,34,7,39,9,45,17));
    poly("p",...p(39,18,37,11,42,16));
    rim("h","f",...p(39,19,42,14,48,12,54,14,56,18,51,17,46,20,42,19,39,23));
    line("i",2,...p(42,17,47,14,51,14));
    line("u",1,...p(43,16,46,15));
    rim("G","J",...p(51,15,61,1,62,2,59,14,56,19));
    line("Y",2,...p(53,14,60,5));
    for(let i=0;i<3;i++)line("O",1,...p(53+3*i,13-3*i,58+i,15-3*i));
    const shut=t>=33&&t<36;
    eye(48,24+b,2.66,shut);
    if(!shut)line("Z",1,...p(47,26,49,26));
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
return unicorn_iso;
},
function(){
const mermaid_iso = (() => {
  // 人魚　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", M: "#691839", E: "#aa1933", R: "#f03740",
    P: "#ff8464", H: "#783725", J: "#a84e29", I: "#ffdc98", F: "#fff1ca",
    Q: "#103965", Z: "#0c7390", X: "#1cc4b3", z: "#97ffe1", f: "#4a2363",
    g: "#743eaa", h: "#975bec", p: "#ff90b5", s: "#f59b70", t: "#ffdcad"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const phase=2*a,y=Math.round(2*Math.sin(phase)),k=Math.sin(phase-1.1);
    const body=(...q)=>q.map((n,i)=>n+(i%2?y:0));
    const hair=(...q)=>q.map((n,i)=>! (i%2)?n:n+y+Math.round(.114*Math.max(0,31-q[i-1])*Math.sin(phase+(q[i-1]-31)*.12)));
    // ひと呼吸遅れて広がる赤い髪
    rim("E","M",...hair(39,5,24,7,15,16,11,26,5,30,3,27,5,34,14,35,10,40,22,38,31,42,46,35,52,24));
    poly("R",...hair(33,7,20,14,15,25,8,31,14,31,12,34,24,31,33,23));
    line("P",2,...hair(23,13,18,18,15,25));
    line("M",2,...hair(21,25,18,31,14,34));
    const f=(...q)=>body(...turn(18,44,-.21*Math.sin(phase-1.8),...q)).map((v,i)=>v+(i%2?Math.round(3*k):0));
    rim("Z","Q",...f(20,47,9,45,4,41,2,33,8,34,13,39,16,33,24,31,22,40));
    poly("X",...f(17,44,13,41,18,34,22,33,19,39));
    line("z",1,...f(16,40,18,36,21,34));
    line("X",3,...f(6,36,9,40,14,43));
    line("z",1,...f(6,35,8,38));
    const tail=(x,v)=>[x,v+y+Math.round(Math.max(0,33-x)*k*.18)];
    tube("QQZZXXz",...tail(16,43),3.15,...tail(24,50),5.52,...tail(33,51),8.16,...tail(42,45),8.71,...tail(42,40),6.6);
    line("X",2,...tail(19,44),...tail(25,49),...tail(30,50));
    line("z",1,...tail(21,46),...tail(25,48));
    for(const [x,v] of [[26,48],[31,50],[35,48],[38,45],[42,47],[38,51]]){
      const [u,b]=tail(x,v);line("Z",1,u-1,b,u,b+1,u+2,b);dot("z",u-1,b-1);
    }
    const far=(...q)=>body(...turn(46,33,-.15*Math.cos(phase),...q));
    tube("Jst",...far(45,33),3.66,...far(52,39),3.27,...far(59,37),3.05);
    line("s",2,...far(56,36,58,34));
    ball("HJstt",42,38+y,8.06,7.05,.1);
    line("Q",2,...body(35,43,41,45,48,42));
    ball("fgghh",41,34+y,9.52,6.06,.16);
    line("h",3,...body(37,34,42,35,48,33));
    line("g",1,...body(35,37,41,39,46,38));
    const arm=(...q)=>body(...turn(34,33,.21*Math.sin(phase),...q));
    tube("HJstt",...arm(34,32),3.86,...arm(30,38),3.07,...arm(23,41),2.84);
    line("t",2,...arm(25,40,22,39));
    // 前髪と顔
    oval("M",39,20+y,16.99,15.11,.09);
    ball("MEERR",39,17+y,16.51,14.66,.11);
    oval("J",43,22+y,13.27,10.43,-.12);
    oval("s",44,21.2+y,12.33,10.3,-.12);
    oval("t",44,21+y,11.85,9.01,-.12);
    poly("E",...body(25,17,31,9,44,5,53,11,55,19,46,12,43,16,34,20,30,25,28,24));
    poly("R",...body(24,17,31,8,41,4,51,9,54,15,46,10,36,16,30,17,26,23));
    line("P",3,...body(29,13,35,8,42,7));
    line("F",1,...body(33,10,38,8));
    line("R",2,...body(27,18,26,24,29,27));
    const shut=t>=26&&t<29;
    eye(41,21+y,2.13,shut);eye(51,20+y,2.08,shut);
    if(!shut){line("Q",1,...body(40,23,42,23));dot("Q",51,22+y);}
    line("p",2,...body(36,25,39,26));
    line("H",1,...body(45,25,47,26,49,25));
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
return mermaid_iso;
},
function(){
const fairy_iso = (() => {
  // 妖精　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", P: "#ff837f", H: "#783725", J: "#a84e29",
    O: "#cf722e", T: "#ef9945", G: "#ffbd32", Y: "#fff38b", V: "#144832",
    N: "#1a7c42", U: "#45b547", L: "#aced55", b: "#2453aa", c: "#198fe5",
    d: "#66daffdf", n: "#c3faffbd", s: "#e9905e", t: "#ffdbaf"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const phase=2*a,flap=Math.cos(t*Math.PI/3),y=Math.round(2*Math.sin(phase)+.55*flap);
    const p=(...q)=>q.map((v,i)=>v+(i%2?y:0));
    // 付け根を動かさず羽の開きで浮力をつける
    for(const far of [true,false]){
      const x=far?34:33,w=far?.98-.13*flap:.82+.18*flap,h=far?1.05:.9+.1*flap;
      const f=(...q)=>q.map((v,i)=>i%2?32+y+v*h:x+v*w);
      const u=far?-17:-32,v=far?-26:-19;
      rim("d","b",...f(0,0,u+8,v+14,u,v+7,u,v+2,u+4,v-1,u+10,v,u+16,v+7,1,-5));
      poly("n",...f(-2,-2,u+7,v+10,u+2,v+5,u+4,v+1,u+10,v+2,u+14,v+6));
      line("c",1,...f(u+5,v+9,u+10,v+12,-2,-1));
      line("W",2,...f(u+4,v+3,u+7,v+2,u+11,v+4));
      const l=far?-17:-26,b=far?16:12;
      rim("c","b",...f(0,-1,l+7,0,l+2,3,l,8,l+3,b,l+9,b+1,-2,5));
      poly("d",...f(-1,0,l+7,1,l+2,6,l+4,b-1,l+10,b-1));
      line("n",3,...f(l+5,6,l+10,4,-6,1));
      dot("W",...f(l+4,6));
    }
    const feet=(...q)=>p(...turn(38,43,.16*Math.sin(phase-1),...q));
    tube("HJst",...feet(36,42),3.24,...feet(30,48),2.78,...feet(23,50),2.23);
    tube("VNU",...feet(25,50),3.12,...feet(20,47),2.24);
    line("L",1,...feet(21,46,24,48));
    tube("HJst",...feet(45,41),3.21,...feet(42,50),2.66,...feet(40,54),2.21);
    ball("VNUL",...feet(41,55),4.2,2.64,.46);
    tube("HJst",...p(42,30),3.18,...p(52,35),2.71,...p(58,34),2.33);
    // 若葉色の裾
    rim("N","V",...p(32,27,46,28,45,37,52,45,47,44,43,48,36,45,31,47,29,44,24,44,32,36));
    ball("VNUUL",...p(39,32),7.7,6.4,.12);
    poly("U",...p(35,36,30,42,26,43,31,44,37,41,43,46,42,37));
    line("L",2,...p(33,36,37,33));
    line("L",1,...p(35,38,32,41,30,42));
    line("V",2,...p(34,36,40,38,45,36));
    ball("OGY",...p(41,37),2.1,2.15);
    const arm=(...q)=>p(...turn(33,31,.19*Math.cos(phase),...q));
    tube("JOst",...arm(33,31),3.14,...arm(30,36),2.74,...arm(23,39),2.39);
    ball("HJOTGY",...p(34,10),8.64,8.05,.18);
    line("Y",2,...p(29,9,33,6,37,6));
    oval("H",...p(43,20),15.32,12.85,.12);
    ball("JOTGGY",...p(43,17),14.96,11.73,.14);
    oval("s",...p(46,22),12.16,9.55,-.12);
    oval("t",...p(47,21),11.6,8.64,-.1);
    rim("t","J",...p(38,21,28,17,32,24,37,26));
    line("s",2,...p(32,20,35,22));
    poly("O",...p(31,18,42,10,49,10,56,14,58,20,50,14,43,19,39,19,36,22));
    poly("G",...p(31,17,36,10,46,9,55,12,57,17,50,12,43,17,38,16,36,20));
    line("Y",3,...p(34,14,40,11,47,11));
    line("W",2,...p(39,12,43,11));
    const shut=t>=28&&t<31;
    eye(...p(44,22),2.24,shut);eye(...p(54,21),1.81,shut);
    if(!shut){dot("W",53,20+y);dot("V",44,24+y);}
    line("P",2,...p(39,25,41,25));
    line("H",1,...p(48,26,50,26,51,25));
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
return fairy_iso;
},
function(){
const mummy_iso = (() => {
  // ミイラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", W: "#fffcf5", H: "#765059",
    G: "#ffbd32", Y: "#fff38b", I: "#efd2a0", F: "#fff1c8", k: "#685061",
    y: "#9d7c78", w: "#dec699"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const lean=pulse(t,3,21,30,51),dx=Math.round(4.53*lean),dy=Math.round(2*lean);
    // 足を固定して上体を前へ
    tube("DBky",36,42,6.8,41,50,5.71,48,51,4.29);
    line("y",2,42,48,47,48,50,50);
    line("B",2,40,46,45,44);
    tube("Dkyw",24,44,6.36,21,54,6.15,27,57,5.16);
    line("H",2,16,51,24,52,28,51);
    line("w",2,17,49,22,50,27,50);
    line("F",2,21,55,27,55,30,57);
    line("D",2,20,59,26,61,31,60);
    const flap=(...q)=>q.map((v,i)=>i%2?v:v+Math.round(2*lean+Math.sin(2*a-(q[i+1]-32)*.19)*Math.max(0,q[i+1]-34)*.265));
    rim("y","k",...flap(24,33,20,46,12,50,4,47,2,39,8,43,15,42,18,34));
    line("w",3,...flap(5,43,10,46,16,45,20,41));
    line("F",1,...flap(6,42,9,44,13,44));
    const far=(...q)=>q.map((v,i)=>v+(i%2?dy-2:Math.round(3*lean)));
    tube("DBBky",...far(36,30),5.06,...far(47,33),4.75,...far(55,31),4.47);
    line("w",2,...far(46,30,49,30,53,28));
    line("D",1,...far(51,28,52,34));
    const back=(...q)=>q.map((v,i)=>i%2?v:v+Math.round(lean*Math.max(0,47-q[i+1])*.25));
    tube("DkywwF",...back(28,30),12.11,...back(29,42),12.07);
    line("k",2,...back(18,35,31,40,40,39));
    line("w",3,...back(18,41,25,45,35,46,40,44));
    line("H",2,...back(19,45,27,48,36,49));
    line("F",2,...back(18,40,20,42,27,44));
    const p=(...q)=>q.map((v,i)=>v+(i%2?dy:dx));
    // 頭を何層にも巻いた包帯
    oval("D",...p(30,19),18.3,15.34,.14);
    ball("kywFFF",...p(30,17),18.56,14.79,.11);
    poly("w",...p(12,14,25,16,44,11,48,15,48,22,43,28,32,30,17,24,12,21));
    line("H",1,...p(13,12,30,19,47,15));
    line("y",2,...p(14,18,26,23,39,24,47,20));
    poly("K",...p(24,21,35,17,48,15,48,22,39,25,30,25,25,24));
    for(const x of [33,44]){
      const b=x===33?21:19;
      oval("G",...p(x,b),2.5,3.24);
      oval("Y",...p(x+.3,b),1.49,2.49);
    }
    line("y",3,...p(17,23,25,28,36,29,45,24));
    line("F",2,...p(14,21,21,25,36,27,46,23));
    line("w",2,...p(24,29,34,31,42,28));
    line("y",1,...p(17,8,24,12,37,14,46,13));
    line("W",3,...p(20,9,26,6,33,6));
    line("I",3,...p(25,17,34,16,45,13));
    line("y",1,...p(29,16,37,14,46,10));
    line("w",2,...p(17,9,21,12,30,15));
    line("H",1,...p(21,17,23,21,23,25));
    line("F",1,...p(13,16,17,18,21,19));
    // 手前の腕はわずかに持ち上がる
    const arm=(...q)=>turn(20,37,-.13*lean,...q).map((v,i)=>i%2?v+2:v-1+Math.round(2*lean));
    line("D",11,...arm(20,34,32,39,42,40,48,37));
    tube("kywFF",...arm(20,34),4.91,...arm(31,38),4.72,...arm(42,39),4.26,...arm(48,36),4.32);
    for(const [x,b] of [[25,32],[32,35],[40,36],[45,34]])line("H",1,...arm(x,b,x-1,b+5,x-2,b+7));
    line("W",2,...arm(18,32,20,31,22,32));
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
return mummy_iso;
},
function(){
const alien_iso = (() => {
  // 宇宙人　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", C: "#dfefff", W: "#fffcf5", Q: "#1a4851",
    Z: "#418888", X: "#7cc5ac", z: "#bbecd0"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const lean=.14*pulse(t,5,23,34,55),b=Math.round(-Math.sin(2*a));
    const p=(...q)=>turn(34,32,lean,...q).map((v,i)=>i%2?v+b:v);
    // 足は動かさずに肩を上下させる
    for(const [x,y,near] of [[39,54,0],[25,59,1]]){
      tube(near?"QZXX":"QQZX",x+1,y-15,3.38,x,y-5,2.83,x+1,y-1,3.38);
      ball(near?"QZXXz":"QQZX",x+3,y,5.68,2.91,.32);
      line("Q",1,x+5,y+1,x+5,y+3);
    }
    function arm(x,y,side){
      const dx=x+side*9;
      tube(side>0?"QQZX":"QZXXz",x,y+b,3.11,dx,y+6+b*.5,2.37,dx+side,y+11,2.63);
      for(let i=0;i<3;i++){
        const u=dx+side*(i*3-2);
        line("Q",2,u,y+11,u+side*(i-1),y+14+i%2);
        line("X",1,u,y+11,u+side*(i-1),y+13+i%2);
      }
    }
    arm(39,34,1);
    tube("QZXX",33,27+b,3.1,32,36+b,4.04,32,45,7.42);
    ball("QZXXz",32,38+b,7.64,8.1,.04);
    arc("Z",1,33,39+b,6.21,5.35,.46,2.38);
    arm(27,37,-1);
    // 宇宙人の大きな後頭部と小さな顎
    rim("Q","Q",...p(11,19,14,9,23,3,36,2,47,6,54,13,54,20,49,27,41,34,35,35,25,31));
    oval("Q",...p(32,17),21.64,14.68,.13+lean);
    ball("QZZXXzzz",...p(31,16),21.35,14.61,.11+lean);
    poly("Z",...p(17,21,33,25,51,18,49,25,41,33,35,33,25,28));
    poly("X",...p(14,16,26,13,45,11,51,15,46,26,40,31,34,31,28,27,21,23));
    curve("z",4,...p(15,14,22,4,36,7));
    line("W",2,...p(20,10,24,8,27,8));
    if(t>=25&&t<=27){
      curve("Q",2,...p(22,18,25,24,34,25));
      curve("Q",2,...p(41,24,48,21,49,17));
    }else{
      rim("D","K",...p(20,17,26,17,32,20,35,26,29,26,23,22));
      poly("K",...p(21,18,28,18,32,21,34,25,27,24,24,22));
      line("W",2,...p(24,19,26,19));
      dot("C",...p(30,23));
      rim("K","K",...p(41,25,42,19,45,16,50,15,49,20,46,24));
      line("D",1,...p(43,23,47,21,48,18));
      line("W",2,...p(45,18,46,17));
    }
    line("Q",1,...p(36,28,38,29,40,28));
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
return alien_iso;
},
function(){
const yak_iso = (() => {
  // ヤク　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211521", D: "#513139", B: "#716073", W: "#fffcf5", j: "#2b1925",
    H: "#783725", O: "#cf722e", F: "#fff1ca", d: "#b67e5c", k: "#75483b",
    y: "#98634d", w: "#d5986a"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const up=2-Math.round(4*pulse(t,4,21,31,51));
    for(const [x,y] of [[22,50],[46,55],[10,52],[32,59]]){
      line("j",7,x,y-12,x,y);
      oval("j",x+1,y,5.36,3.37,.16);
      oval("D",x+1,y-1,4.35,1.95,.09);
      line("B",1,x-1,y-2,x+1,y-2);
      line("K",1,x+3,y,x+3,y+2);
    }
    line("D",4,13,27,6,29,3,39);
    poly("j",4,33,1,42,8,39,7,32);
    line("H",1,5,32,3,38);
    // 肩のこぶから垂れる厚い毛
    tube("jjDDkk",18,29,13.76,31,31,16.05,36,35,15.1);
    ball("jDDkky",24,28,16.67,13.64,.16);
    const f=(...q)=>q.map((v,i)=>i%2?v:v+Math.round(.19*Math.max(0,q[i+1]-33)*Math.sin(2*a-(q[i+1]-26)*.08)));
    poly("D",...f(6,31,9,25,20,22,39,25,47,40,44,51,40,50,38,53,32,48,29,49,26,45,20,46,19,44,13,47,13,44,7,46,6,42,4,42));
    for(const [x,y,l] of [[9,32,11],[14,30,11],[18,32,12],[23,30,13],[28,34,13],[33,32,17],[38,36,14],[43,38,10]]){
      poly("j",...f(x-3,y+l-3,x+2,y+3,x+2,y+l-2,x+4,y+l-5,x+1,y+l+1));
      line("k",2,...f(x-2,y,x-2,y+5,x-4,y+8));
    }
    line("B",1,19,50,22,50);
    line("k",3,10,30,16,23,23,21,30,23,27,28);
    line("y",2,12,29,17,24,24,23);
    line("d",1,16,26,20,24,24,24);
    const p=(...q)=>q.map((v,i)=>v+(i%2?up:0));
    rim("d","D",...p(48,19,55,14,59,4,61,5,61,15,58,21,54,23));
    poly("F",...p(53,17,58,10,60,6,59,15,57,19));
    oval("j",...p(45,30),13.94,15.85,.19);
    ball("jDDkk",...p(46,28),12.46,13.84,.25);
    poly("k",...p(42,26,54,22,57,34,51,37,45,32));
    rim("D","j",...p(40,24,31,23,26,24,31,30,40,32));
    line("H",2,...p(30,25,36,28));
    oval("j",...p(54,39),9.62,6.86,.19);
    ball("Hkydd",...p(54,37),8.92,5.52,.12);
    for(const x of [51,59])oval("j",...p(x,37),1.47,1.23);
    line("D",1,...p(52,40,56,41,59,40));
    poly("D",...p(34,20,40,15,51,17,57,23,50,21,51,25,46,22,43,26,40,24));
    line("k",2,...p(39,18,45,19,48,21));
    eye(...p(46,29),2.24,t>=35&&t<=37);
    if(t<35||t>37)line("O",1,...p(45,31,47,31));
    rim("d","j",...p(41,25,35,25,29,20,26,14,26,6,32,13,39,17,44,19));
    poly("F",...p(28,10,32,14,42,19,40,22,34,20,29,16));
    line("W",2,...p(29,12,32,16,37,18));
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
return yak_iso;
},
function(){
const gazelle_iso = (() => {
  // ガゼル　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#352331", W: "#fffcf5", P: "#ff837f", H: "#783725",
    J: "#9a4425", O: "#ca6c2d", T: "#efaa5c", I: "#ffdc98", F: "#fff1ca",
    y: "#9b7d71"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const flick=pulse(t,8,16,17,24)-.65*pulse(t,25,30,31,37);
    const wag=pulse(t,30,36,38,43)+pulse(t,44,49,51,57);
    const tail=(...q)=>turn(13,30,-.53*wag,...q);
    rim("H","D",...tail(14,28,7,22,3,22,4,26,11,32));
    line("W",2,...tail(4,24,7,24,9,26));
    function leg(x,y,far,hind){
      const knee=x+(hind?3:-1);
      tube(far?"DHJ":"JOIT",x+2,y-20,3.83,knee,y-11,2.6,x,y-5,1.85,x+1,y-2,1.63);
      if(!far)line("F",1,knee,y-12,x+1,y-7);
      oval("D",x+2,y,3.64,2.1,.29);
      line("K",1,x+2,y+1,x+5,y+2);
    }
    leg(25,50,true,true);leg(46,55,true,false);
    tube("HJOOTT",18,31,10.02,36,36,10.42);
    ball("JOOTTI",19,30,9.62,9.45,.15);
    oval("F",26,37,15.38,6.89,.29);
    oval("W",25,38,9.75,4.97,.28);
    poly("D",11,29,22,33,30,36,40,35,39,40,31,40,20,36);
    line("I",2,13,25,17,23,23,24);
    leg(13,54,false,true);
    ball("JOOTI",16,34,5.63,5.65,.18);
    line("F",2,13,33,14,37,16,39);
    leg(35,60,false,false);
    tube("JOOTT",37,37,6.48,44,21,5.64);
    line("F",3,47,27,44,35,39,40);
    line("D",2,25,36,31,38,35,38);
    line("I",2,35,35,37,39,36,43);
    // 角ととがった耳
    for(const [x,y] of [[51,17],[42,16]]){
      tube("KDH",x,y,2.62,x-2,y-8,2.21,x-2,y-15,.78);
      line("y",1,x-3,y-11,x-3,y-8);
      line("D",1,x-4,y-6,x-1,y-5);
    }
    rim("T","H",50,19,60,13,59,17,51,23);
    ball("HJOTTI",47,21,10.14,8.45,.12);
    tube("HOTTF",49,22,6.73,58,29,4.54);
    line("F",3,44,25,50,29,56,31);
    line("D",2,49,22,55,27);
    line("F",2,49,19,54,23,57,24);
    oval("D",60,28,2.54,2.21,.22);
    line("H",1,56,30,58,30);
    const e=(...q)=>turn(43,19,.55*flick,...q);
    rim("I","J",...e(45,20,37,13,30,13,33,18,40,22));
    line("P",2,...e(34,16,41,19));
    line("F",1,...e(33,14,38,16));
    eye(47,22,2.35,t>=41&&t<=43);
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
return gazelle_iso;
},
function(){
const turkey_iso = (() => {
  // シチメンチョウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#422438", W: "#fffcf5", M: "#7e1933", R: "#f53a49",
    P: "#ff837f", j: "#33192c", H: "#733329", J: "#a24927", O: "#d57531",
    T: "#ffa345", G: "#ffbd32", I: "#ffdc98", b: "#2453aa", c: "#198fe5",
    d: "#5bd4ff", n: "#bffbff", E: "#b42037"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const expand=pulse(t,3,19,26,49),tuck=Math.round(3*pulse(t,14,26,32,44));
    const w=.86+.14*expand,h=.97+.18*expand;
    // 先端に淡い縞のある尾羽を扇形に重ねる
    for(let j=0;j<11;j++){
      const u=2.58+j*.234,x=28+w*22.36*Math.cos(u),y=37+h*(24.21*Math.sin(u)-3);
      const p=(f,r)=>[28+f*(x-28)-r*Math.sin(u),37+f*(y-37)+r*Math.cos(u)];
      line("j",10,28,37,x,y);
      tube("jDHJ",28,37,2.46,...p(.8,0),4.29,x,y,3.52);
      line("H",2,...p(.26,0),...p(.88,0));
      line("j",3,...p(.81,-2.39),...p(.81,2.38));
      line("T",4,...p(.97,-1.87),...p(.97,1.84));
      line("I",2,...p(.99,-1.48),...p(.99,.76));
    }
    for(const [x,y] of [[44,55],[31,60]]){
      line("J",4,x,y-10,x,y,x+5,y+1);
      line("O",2,x,y-5,x,y,x-4,y+1);
      line("G",2,x+1,y-1,x+7,y-1);
    }
    ball("jDHJJ",37,37,18.63,16.67,.34);
    arc("O",1,39,38,13,11.46,.72,1.48,.22);
    const p=(...q)=>q.map((v,i)=>v+(i%2?tuck:-tuck));
    tube("MERRP",...p(46,37),6.12,...p(50,21),5.63);
    oval("M",...p(51,36),5.54,7.21,-.24);
    ball("MMRRP",...p(51,35),4.89,6.93,-.28);
    line("P",2,...p(50,32,52,34));
    ball("bbcddn",...p(50,20),9.34,10.17,.22);
    poly("b",...p(46,25,54,27,52,30,47,29));
    rim("G","J",...p(55,21,59,22,63,28,54,27));
    line("J",1,...p(57,25,62,27));
    tube("MRRP",...p(48,12),3.26,...p(54,14),3.84,...p(56,22),2.1);
    eye(...p(51,20),2.53,t>=28&&t<31);
    // 重なった翼
    oval("j",32,36,14.95,10.05,-.32);
    ball("DHJOOT",32,35,13.74,9.53,-.29);
    poly("J",18,38,23,34,29,41,36,43,26,44);
    line("O",1,23,35,26,37,31,38);
    line("T",2,26,32,33,28,38,28);
    line("H",1,28,41,35,40,41,35);
    line("J",2,25,38,29,39,32,37);
    line("J",2,32,38,35,38,38,35);
    line("T",1,27,34,31,34,37,31);
    arc("J",1,41,39,10,8,.84,1.66,.2);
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
return turkey_iso;
},
function(){
const falcon_iso = (() => {
  // ハヤブサ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#434367", S: "#64739b", A: "#91a7c9",
    C: "#dfefff", W: "#fffcf5", H: "#783725", J: "#a84e29", G: "#ffbd32",
    Y: "#fff38b", I: "#ffdc98", F: "#fff1ca", a: "#292341"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const beat=t<24?(1-Math.cos(t*Math.PI/6))/2:0;
    const y=Math.round(Math.sin(a)*1.7-beat);
    const p=(...q)=>q.map((v,i)=>i%2?v+y:v);
    // 奥翼は高い位置から短く畳む
    const far=(...q)=>q.map((v,i)=>i%2?v+y+Math.max(0,45-q[i-1])*.94*beat:v);
    rim("B","a",...far(36,34,34,24,25,11,17,2,24,2,38,8,46,16,47,24,44,32));
    poly("S",...far(21,4,36,9,43,16,40,17,33,12));
    poly("a",...far(20,4,31,13,38,22,37,28,29,14));
    line("B",1,...far(25,7,34,14,38,20));
    // 尾羽と胸の縞
    rim("B","a",...p(2,17,30,25,33,34,10,30,2,25,6,23,1,20));
    line("S",2,...p(5,20,18,24,24,24));
    line("a",2,...p(7,24,15,27,29,30));
    line("a",1,...p(12,21,10,25,12,30));
    tube("aBBS",23,27+y,5.41,37,33+y,10.36,49,36+y,8.18);
    oval("F",...p(38,36),13.7,6.45,.29);
    poly("W",...p(33,35,50,32,54,40,45,43,38,41));
    for(const [x,v] of [[31,37],[36,39],[41,40],[44,37],[48,39]])line("J",1,...p(x,v,x+1,v+2));
    ball("aBBSS",...p(50,33),9.63,8.94,.27);
    poly("F",...p(43,34,52,31,58,33,58,39,51,42,44,40));
    poly("a",...p(41,33,48,29,52,32,49,40,47,40,46,35));
    oval("G",...p(53,33),3.63,3.36);
    eye(...p(53,33),2.31);
    line("A",2,...p(48,29,52,29,55,30));
    rim("G","H",...p(56,34,61,36,63,40,61,44,60,40,54,39));
    line("Y",2,...p(56,35,59,36,61,38));
    // 近い翼は手前に振り下ろし、滑空時に先まで伸びる
    const wing=(...q)=>q.map((v,i)=>i%2?v+y+Math.max(0,36-q[i-1])*(1.45*beat+.07):v);
    rim("B","a",...wing(37,36,26,33,16,26,10,16,5,6,15,9,29,14,39,22,42,30));
    poly("a",...wing(6,7,17,19,22,25,35,34,25,31,16,25));
    poly("S",...wing(7,8,22,13,34,18,40,25,38,31,26,26));
    poly("A",...wing(14,12,26,15,34,19,36,24,29,21,24,20));
    line("C",2,...wing(25,16,31,18,34,21));
    line("B",1,...wing(18,14,25,19,30,23));
    line("S",1,...wing(15,17,23,25,29,28));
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
return falcon_iso;
},
function(){
const horseshoecrab_iso = (() => {
  // カブトガニ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", W: "#fffcf5", j: "#38232d", H: "#603939",
    O: "#d49058", k: "#895646", y: "#b57652", w: "#efc087"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const bob=Math.round(.7*Math.sin(3*a));
    const tail=(...q)=>turn(27,28,.14*Math.sin(a),...q);
    rim("j","j",...tail(29,26,28,31,1,16,6,16));
    line("O",1,...tail(6,18,23,26));
    for(let j=0;j<4;j++){
      const phase=3*a-1.5*j,x=26+j*5+Math.round(2*Math.cos(phase)),y=47+j*1.64+Math.round(2*Math.sin(phase));
      line("D",4,x+2,y-7,x-2,y-2,x,y);
      line("k",2,x,y-5,x-2,y-2,x,y);
      dot("y",x-1,y-2);
    }
    // 小さなとげの並ぶ後ろの殻
    rim("H","j",22,28,26,23,34,17,44,19,48,23,40,42,26,38,23,33);
    for(let j=0;j<4;j++){
      const x=21+j*3,y=33+j*2;
      poly("j",x+3,y-3,x-1,y+1,x+2,y+3,x+6,y);
      line("H",1,x+1,y,x+3,y+1);
      poly("H",x+4,23-j*2,x+4,18-j*2,x+9,21-j*2,x+10,24-j*2);
    }
    poly("k",23,28,31,22,42,23,39,35,27,34);
    poly("y",24,28,34,24,39,27,35,32,29,31);
    line("H",1,25,28,37,32);
    const p=(...q)=>q.map((v,i)=>i%2?v+bob:v);
    // 馬蹄形の甲羅。手前と奥に短い角
    poly("j",...p(19,43,32,37,37,26,36,12,48,15,57,23,55,43,38,50,26,48));
    oval("j",...p(46,34),16.28,16.12,.25);
    ball("jHHkkyO",...p(45,32),16.64,16.25,.27);
    poly("k",...p(22,43,32,38,41,33,44,41,38,46,28,46));
    line("y",2,...p(26,43,37,40,41,37));
    poly("y",...p(38,14,46,17,52,22,42,24,39,21));
    line("H",2,...p(30,27,36,29));
    curve("j",3,...p(21,44,47,39,40,23,37,14));
    curve("H",2,...p(23,45,48,39,43,22,39,15));
    curve("k",1,...p(45,46,55,45,59,36));
    curve("O",2,...p(43,19,54,21,57,32));
    line("w",2,...p(47,20,52,23,54,26));
    line("H",1,...p(42,32,52,37));
    line("j",1,...p(37,39,44,42));
    line("O",1,...p(39,35,46,38));
    for(const [x,y] of [[45,40],[53,28]]){
      oval("j",...p(x,y),1.84,1.65);
      dot("W",...p(x-1,y-2));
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
return horseshoecrab_iso;
}
]);
