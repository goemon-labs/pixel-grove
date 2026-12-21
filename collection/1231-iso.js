window.pixelBatch("1231-iso",[
function(){
const ricebowl_iso = (() => {
  // 茶わん　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", B: "#5a5886", S: "#8189b7", A: "#afbde0", C: "#d8e3ff",
    W: "#fffffa", a: "#1c296a", b: "#2340a2", c: "#336ad7"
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
    const swing=Math.round(2*Math.sin(a)),x=31+swing;
    // 低い高台を軸に揺らす
    disk("A","S",31,47,13.65,6.15,6);
    arc("C",3,31,51,12.8,5.85,.35,2.97);
    arc("W",2,31,51,11.8,5.6,1.8,2.92);
    for(let h=27;h>=0;h--){
      const r=29.2-20*Math.pow(h/28,2.18),u=31+swing*(1-h/31);
      const ramp=h>=26?"S":h>=20?"A":h<12&&h>5?"a":"C";
      oval(ramp,u,19+h,r,r*.48);
      if(h<22){
        const blue=h>=6&&h<12;
        for(let j=Math.ceil(u-r);j<=u+r;j++){
          const v=(j-u)/r,span=Math.sqrt(1-v*v)*r*.48;
          let c=blue?(v<-.82?"b":v<-.44?"c":v<.15?"b":"a"):(v<-.8?"A":v<-.22?"W":v<.27?"C":v<.73?"A":"S");
          if(h===12)c=v<0?"b":"a";
          rect(c,j,19+h+span,1,h===12?1:2);
        }
      }
    }
    // 口縁の輪とくぼみ
    oval("W",x,19,29.4,14.4);
    oval("b",x,19,26,12.05);
    oval("S",x,20,25,11.35);
    oval("A",x+1,21,23.8,10.1);
    oval("C",x+3,23,20.1,8);
    oval("W",x+5,24,14.2,6.3);
    arc("C",2,x,19,27,13.2,.25,1.9);
    arc("W",2,x,20,28,13,1.92,3.1);
    const u=-15+Math.round(6*Math.sin(a+.4)),v=19+13*Math.sqrt(1-(u/28)**2);
    line("W",3,x+u-1,v+4,x+u+3,v+5);
    line("C",1,x+u+1,v+6,x+u+2,v+9);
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
return ricebowl_iso;
},
function(){
const chopsticks_iso = (() => {
  // 箸　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 5, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", M: "#8a112e", R: "#df2435", P: "#ff7e65",
    H: "#703422", T: "#e99147", G: "#ffbf2f", I: "#ffc779"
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
  function draw(t,a) {
    const d=Math.max(0,Math.min(6,Math.round(3+3*pulse(t,3,10,12,15)-3*pulse(t,12,16,18,25)+2*pulse(t,19,25,26,31)-3*pulse(t,28,32,34,42))));
    // 握りの位置を変えずに二本の先を寄せる
    for(let i=0;i<2;i++){
      const x=i?14:6,y=i?51:37,tx=i?57+.55*d:54-.72*d,ty=i?17+d:14-1.25*d;
      function point(u,v,z){
        const w=.665-.385*Math.max(0,(u-.36)/.64);
        return [x+(tx-x)*u+v*w*.49,y+(ty-y)*u+v*w+z*w];
      }
      function face(c,s,e,l,r,z,h){
        poly(c,...point(s,l,z),...point(e,l,z),...point(e,r,h),...point(s,r,h));
      }
      face("K",0,1,-3.5,3.3,-1,2.9);
      face("H",.39,1,-3.6,3.3,-.5,2.2);
      face("T",.39,1,-3.2,2.4,-.5,1);
      face("I",.4,1,-2.9,-.3,-.25,0);
      face("G",.4,.8,.8,1.35,0,0);
      face("M",0,.35,-3.65,3.5,-.5,2.6);
      face("R",.025,.35,-3.5,2.1,-.7,.3);
      face("P",.05,.33,-3,-1,0,0);
      face("W",.09,.21,-2.1,-1.5,0,0);
      face("K",.35,.4,-3.75,3.65,-1,2.75);
      line("G",1,...point(.405,-3,0),...point(.405,2,1));
      line("M",2,...point(0,-3,0),...point(0,3,0));
    }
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
return chopsticks_iso;
},
function(){
const ladle_iso = (() => {
  // おたま　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", B: "#515778", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffef9", H: "#703422", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };
  const ink = new Array(size*size);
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
    const nod=Math.round(2*Math.sin(a)),x=18+nod,s=-.13+.04*nod;
    // 左下の深い半球と口から立ち上がる柄
    ball("BSSAACCW",x,43,15.3,15.4,s);
    arc("C",2,x,43,14.1,13.1,1.41,2.39,s);
    line("B",8,x+11,35,46,21);
    line("A",6,x+11,34,46,20);
    line("W",2,x+12,32,45,18);
    disk("S","B",x,39,15.8,10.5,3,s);
    oval("C",x,38,15.85,10.45,s);
    oval("B",x,38,13.45,8.4,s);
    oval("S",x+.5,39,12.7,7.45,s);
    oval("A",x+2,40,11.3,6.35,s);
    oval("C",x+3,42,9.45,4.5,s);
    oval("W",x+4,42,6.25,3.65,s);
    arc("W",2,x,38,14.5,9.3,2.2,4.89,s);
    arc("A",1,x,40,15.3,10.5,.55,2.17,s);
    const u=x+Math.round(8*Math.cos(a));
    line("C",2,u-2,38,u+1,37);
    line("W",2,u,36,u+3,35);
    if(t>26&&t<36)spark("W",x-11,46,Math.round(2*pulse(t,26,31,31,36)));
    // 穴のある木製の握り
    tube("HHOOTTIF",42,21,6.25,56,9,7.1);
    line("I",2,40,18,52,7);
    line("F",1,41,18,49,10);
    line("H",2,38,19,45,27);
    line("T",1,40,18,46,25);
    oval("H",56,9,3.2,3.3,.4);
    oval("K",56,9,1.65,1.9,.4);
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
return ladle_iso;
},
function(){
const whisk_iso = (() => {
  // 泡立て器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    W: "#fffef9", a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc"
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
    const twist=Math.round(8*(1-Math.cos(a)))%8;
    // 柄の軸を囲む三つの線の輪。奥側から順に重ねる。
    const wires=[];
    for(let i=0;i<6;i++){
      const angle=Math.PI*(i/3+twist/24+.052);
      const x=Math.cos(angle),z=Math.sin(angle),points=[];
      for(let j=0;j<=32;j++){
        const u=j/32,s=Math.sin(u*Math.PI/2),w=(4+13*Math.pow(s,1.38))*Math.sqrt(1-s**6);
        points.push(26+32*s+w*(x*.52+z*.22),36-19*s+w*(x*.88+z*.25));
      }
      wires.push({z,points});
    }
    wires.sort((p,q)=>p.z-q.z);
    for(const {z,points} of wires){
      line(z<0?"D":"B",3,...points);
      line(z<0?"S":"A",2,...points);
      line(z<-.3?"A":"W",1,...points.map((p,i)=>i%2?p-1:p));
    }
    // 青いグリップと銀色の口金
    tube("abbccdd",9,48,7.6,26,36,7.85);
    line("a",2,9,54,27,42);
    line("d",3,6,46,20,36);
    line("W",1,7,44,16,38);
    oval("a",12,48,2.1,2,.3);
    oval("D",12,48,1.3,1.45,.3);
    line("D",9,23,30,31,40);
    line("S",5,23,30,31,40);
    line("A",4,23,30,28,36);
    line("W",2,23,30,26,34);
    line("B",1,21,32,29,42);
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
return whisk_iso;
},
function(){
const turner_iso = (() => {
  // フライ返し　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371"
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
    const scale=Math.round(4*Math.cos(Math.PI*pulse(t,7,20,28,44)))/4;
    // 銀のへらの厚みを残して回転させる
    function head(z,...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const u=p[i],v=p[i+1]*scale;
        q.push(31+u+v*.52,35-u*.59+v*.96+z);
      }
      return q;
    }
    const shape=[-1,-4,6,-12,9,-13,25,-13,27,-11,27,11,25,13,9,13,6,12,-1,5];
    if(scale===0)line("B",5,30,36,57,20);
    else{
      for(let i=3;i>=0;i--)poly(i===3?"D":i?"B":scale>0?"A":"S",...head(i,...shape));
      poly(scale>0?"C":"A",...head(0,0,-3,7,-11,25,-11,26,-9,26,10,23,11,8,11,0,4));
      line(scale>0?"W":"C",2,...head(0,2,-5,8,-12,25,-12,26,-10,26,8));
      for(let j=-7;j<=7;j+=7){
        const slots=head(0,9,j,21,j);
        if(Math.abs(scale)>=.75){
          line("D",Math.round(5*Math.abs(scale)),...slots);
          line("",3,...slots);
        }else line("B",Math.abs(scale)===.5?2:1,...slots);
      }
    }
    line("B",8,15,46,33,34);
    line("S",6,15,45,33,33);
    line("W",2,15,43,31,32);
    tube("MMERRP",9,50,7,21,42,7.35);
    line("P",2,6,47,18,39);
    line("W",1,9,44,15,40);
    oval("M",11,50,2.1,2.3,.3);
    oval("D",11,50,1.45,1.45,.3);
    line("M",4,18,35,26,46);
    line("R",2,18,35,25,45);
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
return turner_iso;
},
function(){
const colander_iso = (() => {
  // ざる　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
    const dx=Math.round(2*Math.sin(t*Math.PI/5)*pulse(t,3,8,27,35)),x=32+dx;
    function handle(u,v){
      oval("B",u,v,7.9,6.45,-.25);
      oval("A",u,v-1,7.25,5.7,-.25);
      oval("B",u,v-.5,4.95,3.9,-.25);
      oval("",u,v,4.5,3.45,-.25);
      arc("W",1,u,v-1,6.3,4.9,3.1,5.5,-.25);
    }
    // 丸い底に向かって穴の列を狭める
    disk("S","B",x,46,11.55,5.4,4);
    ball("BSSAACWW",x,26,22.75,23.45);
    rect("",x-22,2,45,11);
    poly("",x-23,12,x,12,x-23,24);
    poly("",x+23,12,x,12,x+23,24);
    oval("A",x,31,20.6,15);
    oval("C",x-2,33,17.2,12.7);
    oval("W",x-8,33,9.6,11);
    for(let j=0;j<3;j++){
      const r=21-j*2.95,num=8-j;
      for(let i=0;i<num;i++){
        const b=.28+(Math.PI-.56)*i/(num-1);
        const u=x+r*Math.cos(b),v=27+j*6+8*Math.sin(b);
        oval("S",u,v+.7,1.7,1.9);
        oval("D",u,v,1.42,1.5);
      }
    }
    handle(x-21,32);
    handle(x+21,14);
    // 内周の穴と手前のリム
    disk("C","S",x,22,22.85,11.3,3);
    oval("W",x,21,22.8,11.25);
    oval("B",x,21,19.65,8.95);
    oval("S",x,22,18.55,8.15);
    oval("A",x+1,23,17.3,6.5);
    oval("C",x+2,25,14.4,4.65);
    for(let i=-2;i<=2;i++)oval("B",x+6*i,18+i*i*.55,1.5,1.4);
    for(let i=-1;i<=2;i++)oval("A",x+6*i-2,25,1.5,1.35);
    arc("A",2,x,22,21.8,11.05,.3,2.8);
    if(t>8&&t<26){
      const u=(t-17)*2;
      const v=22+10.9*Math.sqrt(1-(u/21.8)**2);
      line("W",2,x+u-1,v-.5,x+u+2,v-u*.09);
    }
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/44);
    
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
return colander_iso;
},
function(){
const cuttingboard_iso = (() => {
  // まな板　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#9c4926", O: "#c36b32", T: "#dd8843",
    I: "#ffb960", F: "#ffda8e"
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
  function draw(t,a) {
    const lift=pulse(t,5,16,20,31)+.25*pulse(t,32,35,36,41);
    function face(z,...p){
      return p.map((v,i)=>i%2?v+z-Math.round(lift*Math.min(4,(49-v)*.13)):v);
    }
    const shape=[3,25,5,22,36,6,41,6,60,16,62,19,61,23,29,39,24,40,20,39,5,32,3,30];
    for(let i=9;i>=0;i--)poly(i>=8?"H":i>=3?"J":i?"O":"T",...face(i,...shape));
    poly("O",...face(0,4,31,20,39,23,40,23,47,19,46,5,39,4,37));
    line("T",1,...face(0,6,34,15,38));
    line("H",1,...face(0,8,37,12,39));
    poly("I",...face(0,4,25,7,22,37,7,41,7,59,16,60,20,28,36,23,37,5,29));
    line("F",1,...face(0,5,26,8,23,37,8,41,8,52,13.5));
    line("F",1,...face(0,19,35,24,37,30,35,54,23));
    // 板の長手方向に沿う木目
    for(const p of [[21,23,29,19,33,18,42,13],[12,30,19,27,26,26,36,21],[26,32,34,28,46,23,55,18],[35,13,39,11],[26,29,31,27],[42,20,49,17]])line("T",1,...face(0,...p));
    line("F",1,...face(0,14,31,22,28,28,27));
    line("O",1,...face(0,40,20,44,18));
    const [x,y]=face(0,16,23);
    oval("F",x,y+1,6.4,3.8);
    oval("H",x,y,6.2,3.45);
    oval("J",x,y,5.4,2.85);
    oval("",x,y+.7,4.75,2.4);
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
return cuttingboard_iso;
},
function(){
const grater_iso = (() => {
  // おろし金　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", A: "#abc2df", C: "#daefff",
    W: "#fffef9"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const tilt=Math.round(2*Math.sin(a));
    function pts(h,...p){
      return p.map((v,i)=>i%2?v+h:v+tilt*Math.max(0,(47-p[i+1])/42));
    }
    // 折り返しの輪を薄い板の下につなぐ
    line("B",6,16,35,4,41,14,54,27,47);
    line("A",4,16,34,4,40,14,53,27,46);
    line("W",1,13,35,5,39,13,50);
    const board=[8,30,9,26,44,8,48,8,61,27,60,31,25,49,21,49];
    for(let h=5;h>=0;h--)poly(h>=4?"B":h?"A":"W",...pts(h,...board));
    poly("C",...pts(0,10,28,45,10,48,10,60,27,59,30,23,48));
    poly("A",...pts(0,14,29,45,13,55,28,25,44));
    line("B",1,...pts(0,14,30,45,14));
    line("W",1,...pts(0,25,44,55,29));
    // 四つずつ五列。起こし刃の上縁だけが順番に光る
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const x=18+6*i+2.5*j,y=30-3*i+3.7*j,glint=Math.abs(t-7-i*4)<=3;
      oval("C",...pts(0,x,y),2.3,1.8);
        line("B",2,...pts(0,x-1,y+.5,x,y+1));
        line("D",1,...pts(0,x-1,y,x,y+1));
        line(glint?"W":"C",glint?2:1,...pts(0,x,y-1,x+1,y));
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
return grater_iso;
},
function(){
const blender_iso = (() => {
  // ミキサー　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 12, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", L: "#adec55", x: "#91ddff84"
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
    const speed=pulse(t,6,18,39,51),dial=2.6*pulse(t,3,9,44,50);
    const x=31+(speed>.6&&t%3===0?1:0);
    // 脚、赤いモーター、手前の調節つまみ
    disk("B","D",31,51,18.3,8.65,3);
    disk("R","M",31,42,20.45,9.55,10);
    disk("P","E",31,40,19.7,9.3,10);
    poly("R",12,42,16,46,24,49,34,50,34,58,23,57,16,54,12,50);
    line("P",2,15,46,15,51);
    line("W",1,17,47,20,48);
    disk("D","M",31,38,15.7,7.5,3);
    disk("B","D",31,36,14.45,6.8,3);
    oval("D",38,52,6.8,7.2,-.34);
    ball("BSAACW",39,51,5.55,6.15,-.33);
    line("D",2,39,51,39+3.5*Math.sin(dial),51-3.8*Math.cos(dial)-1.1*Math.sin(dial));
    panel(speed>.25?"L":"M",46,48,4,2);
    // 左の把手と透明なジャー
    line("D",6,x-13,13,x-22,14,x-26,19,x-25,28,x-17,35,x-11,34);
    line("A",4,x-13,12,x-22,13,x-26,18,x-25,27,x-17,34,x-11,33);
    line("W",1,x-22,12,x-27,17,x-26,24);
    disk("A","S",x,33,13.7,6.65,3);
    poly("x",x-17,10,x+23,14,x+17,20,x+13,34,x+9,38,x-8,38,x-13,34);
    line("S",3,x-17,11,x-13,33,x-9,36);
    line("A",2,x+11,36,x+16,18,x+22,14);
    line("C",3,x-15,12,x-11,32,x-8,35);
    line("W",2,x-11,15,x-9,27);
    line("C",1,x+11,31,x+14,18);
    for(let i=0;i<3;i++)line("S",1,x+5+i%2*2,21+i*4,x+10,19+i*4);
    const b=Math.PI*8*(1-Math.cos(Math.PI*pulse(t,6,51,65,66)));
    const u=Math.round(10*Math.cos(b)),v=Math.round(4*Math.sin(b));
    line("B",3,x-u,33-v,x+u,33+v);
    line("W",1,x-u,32-v,x+u,32+v);
    disk("C","D",x,32,3.35,1.55,2);
    poly("A",x+11,8,x+23,13,x+17,19,x+12,19);
    poly("C",x+13,10,x+22,13,x+14,16);
    disk("S","D",x,9,17.8,8.18,4);
    oval("B",x,8,16.3,7.45);
    arc("A",1,x,8,16,7.45,3.5,5.7);
    disk("S","D",x,5,7.35,3.5,3);
    line("A",1,x-5,5,x-2,3,x+2,3);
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
return blender_iso;
},
function(){
const kitchenscale_iso = (() => {
  // キッチンスケール　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", M: "#7e1933", R: "#f43c49", Q: "#104362",
    Z: "#027c89", X: "#24cab9"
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
    const load=pulse(t,5,12,29,37);
    const r=2.15*load-.45*pulse(t,12,16,16,23)-.44*pulse(t,35,38,38,42)+.2*pulse(t,41,44,45,50);
    const h=Math.round(3*load);
    // 秤皿の脚は本体に沈む
    disk("Z","Q",30,49,22.8,10.4,3);
    disk("X","Z",30,48,21.8,10.6,3);
    arc("C",1,30,48,20,9.8,1.9,3.5);
    ball("QQZZZXX",28,40,19.7,16.55,.2);
    disk("S","Q",30,16+h,7.6,3.9,10);
    rect("Z",25,18+h,5,7);
    rect("X",26,19+h,2,5);
    // 大きな丸形の文字盤とガラスの縁
    oval("Q",37,41,17.9,18.6,-.25);
    oval("Z",37,41,16.8,17.7,-.25);
    arc("X",2,37,41,16.6,17.65,2.1,4.9,-.25);
    oval("D",38,41,15.35,16.4,-.25);
    oval("A",38,41,14.15,15.15,-.25);
    oval("W",38,42,13.3,14.3,-.25);
    function point(angle,radius){
      const u=Math.sin(angle)*radius*.87;
      return [38+u,41-radius*Math.cos(angle)-.25*u];
    }
    for(let i=-5;i<=5;i++)line("B",1,...point(i*.47,13.8),...point(i*.47,i%2?11.7:10.6));
    line("A",1,35,51,43,49);
    line("R",2,38,41,...point(r,11.4));
    oval("M",38,40,3.25,3.55,-.24);
    oval("R",38,39,2.4,2.6,-.24);
    dot("W",37,38);
    // 空の皿のくぼみと巻き縁
    for(let i=6;i>=0;i--)oval(i>4?"B":i>2?"S":"A",30,10+h+i,24.7-i*1.45,8.6-i*.63);
    oval("W",30,10+h,24.65,8.6);
    oval("S",30,10+h,21.3,6.35);
    oval("A",31,11+h,19.95,5.45);
    oval("C",33,12+h,16.6,4.15);
    arc("C",2,30,11+h,23.4,8.2,1.65,3.15);
    line("W",1,22,13+h,27,15+h,34,15+h);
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
return kitchenscale_iso;
}
]);
