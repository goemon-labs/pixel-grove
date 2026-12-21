window.pixelBatch("1051-iso",[
function(){
const towel_iso = (() => {
  // タオル　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#283359", C: "#dbf1ff", W: "#fffef9", b: "#1563ac",
    c: "#229adc", d: "#52c9f2", n: "#9fe8ff"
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
    function cloth(front,c,...p){
      for(let i=0;i<p.length;i+=2){
        const v=p[i+1]+(p[i]-17)*.45;
        const f=front?Math.max(0,v-30)*(.105*Math.sin(a)+.025*Math.sin(2*a)):2.4*Math.sin(a-.7)*Math.max(0,(v-32)/30);
        p[i]+=Math.round(f);
      }
      poly(c,...p);
    }
    const back=(c,...p)=>cloth(false,c,...p),face=(c,...p)=>cloth(true,c,...p);
    back("B",8,23,12,18,43,3,47,5,47,46,13,63,8,61);
    back("b",10,22,43,6,45,44,12,61,10,60);
    back("c",10,50,44,34,45,42,12,59,10,58);
    back("d",13,56,44,40,45,42,13,59);
    // 折り山は奥から手前への丸い筒状。
    tube("Bbcddnn",15,23,7.2,45,8,7.2);
    face("B",9,24,16,18,47,4,52,7,54,12,53,38,17,55,12,54,11,44);
    face("b",10,23,17,21,25,31,18,55,12,54);
    face("c",13,24,18,18,47,5,51,9,51,38,17,55,15,43);
    face("d",15,22,18,17,45,5,49,8,47,37,19,50,17,37);
    face("n",15,22,18,17,44,4,48,6,27,19,22,28,22,45,18,47);
    face("C",16,20,19,16,40,6,35,10,21,19,17,25);
    line("W",1,20,16,34,9);
    face("c",28,22,30,19,34,23,36,36,34,40,32,29);
    face("c",42,11,44,12,45,30,42,25);
    face("n",16,46,51,29,51,34,17,51);
    face("c",16,45,51,28,51,29,16,46);
    face("C",18,47,50,31,50,32,18,48);
    face("d",17,52,50,36,50,37,18,53);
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
return towel_iso;
},
function(){
const hairdryer_iso = (() => {
  // ドライヤー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", R: "#f43c49", P: "#ff8980", Z: "#027c89",
    X: "#24cab9"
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
  function draw(t,a) {
    const phase=t<30?4*Math.PI*t/30:0;
    // 折れたグリップ。手前のふちにスイッチを残す。
    tube("BSAACW",24,32,7.5,18,54,8.15);
    tube("ACWW",23,33,4.4,16,52,4.3);
    arc("S",2,18,53,8,5,.14,2.85,.18);
    line("B",4,28,40,26,46);
    line("R",3,28,40,27,44);
    dot("P",27,40);
    // 濃い吹き出し口と軸の青緑の輪。
    tube("DBSSAAC",37,25,10.5,56,35,7.95);
    oval("B",56,36,6.75,9,-.34);
    oval("D",58,36,4.8,7.45,-.34);
    line("C",2,43,19,56,26);
    tube("ZXXX",34,24,12.3,39,27,11.6);
    tube("BSAACWW",20,19,17,29,22,15.4,37,26,11.85);
    curve("W",3,12,8,25,0,38,15);
    arc("Z",2,36,25,10,12,.28,1.22,-.12);
    arc("X",1,36,25,10.1,12,-.62,1.09,-.12);
    // 吸気口の回転羽根は外枠よりも奥に置く。
    oval("S",17,22,13.9,14.75,.32);
    oval("C",16,21,13.3,14.65,.32);
    oval("B",16,22,11.7,12.64,.32);
    oval("D",16,22,10.25,11.6,.32);
    function rotor(r,q) {
      const x=.86*r*Math.cos(q);
      return [16+x,22+r*Math.sin(q)+x*.3];
    }
    for(let i=0;i<4;i++){
      const q=phase+i*Math.PI/2;
      poly("S",...rotor(1,q),...rotor(9,q-.6),...rotor(11,q-.27),...rotor(10,q+.16),...rotor(6,q+.36));
      line("A",2,...rotor(5,q-.25),...rotor(9,q-.42));
    }
    arc("S",1,16,22,8.2,9.6,0,6.3,.31);
    arc("A",1,16,22,11.55,12.65,2.95,5.93,.32);
    line("B",1,5,18,27,26);
    line("B",1,16,10,16,34);
    ball("BSAAC",16,22,4,4.15,.24);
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
return hairdryer_iso;
},
function(){
const comb_iso = (() => {
  // くし　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const slope=Math.sin(a)*.105;
    function pose(...p){return turn(40,30,slope,...p);}
    // 手前側の面に沿って反射を順に移す。
    for(let i=0;i<7;i++) {
      const x=7+i*6,y=15+i*3,end=y+(i===0||i===6?21:18);
      const [u,v,r,k]=pose(x,y,x-3,end);
      for(let j=0;j<=k-v;j++){
        const px=Math.round(u+(r-u)*j/(k-v)),py=Math.round(v+j);
        const z=i*5+5+j/2-1.9*(t-3);
        rect("M",px-1,py,3,1);
        if(j<k-v-1){
          dot("R",px,py);
          dot(t>=4&&t<28&&Math.abs(z)<2.5?"W":"P",px-1,py);
        }
      }
    }
    const [x,y,u,v,r,k,w,h]=pose(10,14,41,29.5,47,30,56,34);
    tube("MMEERRP",x,y,6.9,u,v,6.2,r,k,5,w,h,6.45);
    line("P",2,...pose(5,12,9,9,16,11,32,19));
    line("I",1,...pose(7,11,10,10,16,12));
    line("P",2,...pose(42,25,49,26,56,29));
    line("W",1,...pose(50,26,54,28));
    line("E",2,...pose(8,18,37,32));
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
return comb_iso;
},
function(){
const toilet_iso = (() => {
  // トイレ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#505472", S: "#7b8db0", A: "#a2b9da", C: "#deecfc",
    W: "#fffef9"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const angle=1.35*pulse(t,7,25,37,59);
    // くびれた台座とタンク
    disk("C","B",31,55,15.4,5.85,2,.18);
    poly("S",14,31,47,43,41,51,45,58,39,61,28,60,16,56,20,50);
    poly("A",18,37,39,44,35,53,40,59,29,59,18,55,22,48);
    poly("W",18,36,30,43,26,51,29,58,20,54,23,49);
    block("W","C","A",24,3,10,22,26);
    panel("S",12,39,23,5);
    panel("A",2,34,10,5,.5);
    panel("W",3,18,3,13,.5);
    block("W","A","C",24,1,11,23,4,"S");
    panel("W",14,22,17,13);
    panel("C",17,23,17,10);
    panel("S",24,20,9,3);
    panel("W",24,20,8,1);
    // 便座の内側
    ball("BSAACCWW",38,39,20.4,13.6,.13);
    arc("A",2,37,38,20.6,12.7,.5,2.68,.12);
    disk("W","S",39,36,20.9,10.9,3,.12);
    oval("B",40,36,14,6.9,.15);
    oval("S",40,37,13,6,.15);
    oval("A",41,38,11.6,4.7,.15);
    arc("C",2,39,36,19.5,10,.33,2.66,.12);
    // 後ろの蝶番を通る横軸上でふたを起こす。
    const border=[];
    for(let j=0;j<64;j++){
      const q=j*Math.PI/32,u=15+16*Math.cos(q),v=13.7*Math.sin(q);
      border.push(24+u*Math.cos(angle)+v,26+u*(.5*Math.cos(angle)-.89*Math.sin(angle))-.5*v);
    }
    for(let i=3;i>=0;i--) {
      const pts=border.map((v,j)=>v+(j%2?i:-i*Math.sin(angle)*.6));
      rim(i===0?"W":"C",i===0?"A":"B",...pts);
    }
    const inside=border.map((v,j)=>{
      const c=j%2?26+15*(.5*Math.cos(angle)-.89*Math.sin(angle)):24+15*Math.cos(angle);
      return v*.8+c*.2;
    });
    line("C",1,...inside,...inside.slice(0,2));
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
return toilet_iso;
},
function(){
const tissuebox_iso = (() => {
  // ティッシュ箱　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", A: "#99bce6", C: "#dbf1ff", W: "#fffef9",
    a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const sink=Math.round(3*pulse(t,12,21,24,42));
    block("n","d","c",24,13,38,22,17,"a");
    panel("c",2,39,38,3,.5);
    panel("b",40,58,23,3);
    panel("n",3,26,36,1,.5);
    panel("C",5,29,3,10,.5);
    panel("d",44,48,15,2);
    line("W",1,4,24,24,14,56,30);
    line("d",1,40,41,61,31);
    oval("C",32,29,16.8,5.2,.43);
    oval("b",32,29,16.35,4.4,.43);
    oval("a",32,29,14.8,3.7,.43);
    // 根元は取り出し口の中。薄紙の山と谷で揺れの位相を変える。
    function paper(c,...p){
      for(let i=0;i<p.length;i+=2){
        const v=p[i+1],u=p[i],amp=Math.max(0,Math.min(1,(19-v+.45*(u-11))/20));
        p[i]+=Math.round(2.7*amp*Math.sin(a*2-.1*(v-3)));
        p[i+1]+=Math.round(sink*amp);
      }
      poly(c,...p);
    }
    paper("A",22,25,18,15,12,8,22,3,30,8,40,6,47,12,52,14,47,23,44,35,40,36,27,31);
    paper("C",21,21,19,15,13,8,22,4,30,9,40,7,47,13,51,14,46,22,42,34,33,32,25,28);
    paper("W",13,8,23,3,29,8,34,16,35,31,29,30,24,21,22,11);
    paper("A",21,12,25,17,29,26,30,30,27,28);
    paper("C",19,7,26,14,28,21,32,24,30,16,26,10);
    paper("W",33,14,40,7,46,13,50,14,44,16,42,25,38,32,34,30);
    paper("C",38,29,39,16,41,13,42,19);
    paper("A",32,22,35,31,38,34,32,32);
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
return tissuebox_iso;
},
function(){
const pillow_iso = (() => {
  // 枕　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#515170", S: "#8495b5", A: "#aabed8", C: "#dae8fb",
    W: "#fffefc"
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
  function draw(t,a) {
    const press=pulse(t,5,15,20,36),h=Math.round(3*press);
    // 四隅に残った布と底の丸み。
    poly("S",2,24,16,20,35,9,38,5,45,13,55,19,62,21,59,28,60,34,57,40,42,49,31,51,25,54,23,58,17,49,9,46,4,39,5,30);
    poly("A",3,25,29,12,38,6,42,13,58,22,60,23,57,28,58,33,55,39,39,47,27,49,22,55,19,47,10,43,6,37,7,32);
    poly("C",3,25,11,23,18,15,27,10,34,10,38,5,41,13,55,21,61,22,57,27,54,35,36,44,27,45,22,53,20,45,10,39,7,29);
    poly("W",6,25,15,21,26,13+h,34,12+h,38,8,39,16,51,22,58,23,51,27,49,33,32,41,27,41,22,48,23,41,13,36,10,28);
    curve("C",3,4,25,13,25,21,30+h);
    curve("A",1,3,25,10,26,17,29+h);
    line("C",2,37,9,34,16+h);
    line("C",2,59,23,51,24,46,27+h);
    line("C",2,22,48,28,39,32,36+h);
    curve("W",2,8,35,13,40,18,42);
    curve("S",1,23,55,28,46,45,51,58,33);
    line("B",1,24,55,29,52,38,51);
    line("S",1,5,31,7,38,14,45,19,47,22,54);
    // 押されたときだけ中央に折れ目が寄る。
    if(press>.26){
      const r=14*press;
      oval("C",33,27+h,r,5*press,-.24);
      arc("A",1,33,27+h,r-1,4.1*press,3.29,5.29,-.24);
      oval("W",34,29+h,r*.8,3.6*press,-.21);
      line("C",1,18,24,20+r*.62,27+h);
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
return pillow_iso;
},
function(){
const hanger_iso = (() => {
  // ハンガー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffef9", j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const k=.035*Math.round(3*Math.sin(a));
    // 銀のフックの付け根を支点に木部だけが揺れる。
    for(const [c,w] of [["D",6],["S",5],["A",3]]) {
      line(c,w,31,25,31,19,25,16);
      curve(c,w,25,16,16,3,36,-2,40,11);
    }
    curve("C",2,23,12,22,4,35,0,39,10);
    line("W",1,23,10,24,7,28,5);
    line("C",1,28,16,32,19,32,24);
    const pt=(...p)=>turn(31,23,k,...p);
    for(const [c,w,d] of [["j",5,2],["J",5,0],["T",3,-1],["I",1,-2]])line(c,w,...pt(7,56+d,56,36+d));
    const [u,v,x,y,l,m,r,s,b,d]=pt(7,55,14,44,30,26,44,28,56,35);
    tube("jHJOT",u,v,4.3,x,y,4.9,l,m,6.5,r,s,5,b,d,4.65);
    tube("HJOOTI",u-1,v-1,3.3,x-1,y-3,4.1,l-1,m-2,5.65,r-1,s-2,4.1,b,d-1,3.6);
    line("T",3,...pt(5,54,8,46,26,24,33,22,47,26,55,31));
    line("I",2,...pt(7,48,14,38,26,24,31,22));
    line("F",1,...pt(12,41,20,31));
    line("O",2,...pt(19,42,30,31,37,31));
    line("J",1,...pt(8,56,13,48,23,39));
    line("H",1,...pt(53,34,54,37));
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
return hanger_iso;
},
function(){
const tshirt_iso = (() => {
  // Tシャツ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", a: "#142955", b: "#114aaa", c: "#1978df", d: "#42aefe",
    n: "#81e0ff"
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
  function draw(t,a) {
    const wind=Math.sin(a),drift=Math.sin(a-.9);
    function cloth(c,...p){
      for(let i=0;i<p.length;i+=2){
        const x=p[i],y=p[i+1];
        const hem=Math.max(0,(y-33+.22*(x-31))/24);
        const cuff=Math.max(0,(Math.abs(x-31)-14)/15);
        p[i]+=Math.round(2.4*hem*drift);
        p[i+1]+=Math.round(1.6*cuff*wind*Math.sign(x-31));
      }
      poly(c,...p);
    }
    // 奥の袖から身頃の丸み、手前の袖へ。
    cloth("a",39,7,48,7,54,10,62,20,54,30,47,30,40,24);
    cloth("b",40,8,47,7,54,11,61,19,54,27,46,24);
    cloth("c",42,8,48,8,54,12,58,17,51,23,45,24);
    cloth("d",47,23,59,16,60,18,49,25);
    cloth("a",14,19,24,10,41,6,47,11,49,26,51,43,54,51,47,54,27,62,16,60,13,57,15,40);
    cloth("b",15,20,25,10,42,6,47,11,46,29,49,44,51,51,30,59,18,59,15,56,18,37);
    cloth("c",20,21,30,12,42,9,47,14,45,36,49,50,29,57,20,56,23,42);
    cloth("d",20,24,25,24,31,33,28,42,30,55,22,55,25,39);
    cloth("b",43,25,43,33,38,38,43,37,45,48,46,47);
    cloth("a",17,54,24,57,32,56,49,49,48,51,31,58,22,58);
    cloth("d",23,56,31,55,45,50,32,56);
    cloth("a",24,10,11,18,1,35,8,40,17,43,22,34,25,26);
    cloth("b",24,11,11,19,2,35,11,39,17,40,24,27);
    cloth("c",27,10,13,17,4,31,14,37,24,24,35,22);
    cloth("d",28,10,14,17,6,28,15,25,21,20,30,19);
    cloth("n",15,17,27,11,21,16,12,22);
    cloth("d",4,31,15,36,14,38,3,33);
    oval("a",33,12,11.8,7.3,-.3);
    oval("b",33,12,9.3,5.2,-.3);
    oval("a",34,14,7.6,3.6,-.3);
    arc("d",2,33,12,11.6,7.7,0,2.97,-.3);
    arc("n",1,33,12,10.9,7.15,1.04,2.54,-.3);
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
return tshirt_iso;
},
function(){
const jeans_iso = (() => {
  // ジーンズ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#81b7e4", H: "#733828", O: "#ca7026",
    T: "#cd852f", G: "#ffc45c", Y: "#fff28a", a: "#142446", b: "#1d4082",
    c: "#245ea7", d: "#3885ca"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const near=Math.round(1.6*Math.sin(a)),far=Math.round(1.6*Math.sin(a-2.4));
    // 左右の筒を別に組み、裾に向かって少しずつずらす。
    function leg(k,c,...p){
      for(let i=0;i<p.length;i+=2)p[i]+=Math.round(k*Math.max(0,(p[i+1]-24)/32));
      poly(c,...p);
    }
    leg(far,"a",31,15,48,11,51,21,53,52,46,55,39,53,32,33);
    leg(far,"b",34,16,47,11,50,21,51,51,40,52,37,34);
    leg(far,"c",35,17,47,16,50,30,50,46,45,48,40,40);
    leg(far,"d",39,16,46,15,48,24,49,38,46,42,44,29);
    leg(far,"b",41,42,48,45,43,45);
    panel("a",39+far,49,14,4,-.2);
    panel("c",40+far,49.8,12,2,-.2);
    panel("T",40+far,51.8,12,1,-.2);
    line("O",1,48,19,51+far,44);
    leg(near,"a",15,15,38,19,35,32,30,58,22,62,9,59,11,38);
    leg(near,"b",16,18,35,21,30,37,27,58,13,58);
    leg(near,"c",18,21,33,20,29,33,22,50,14,54,14,33);
    leg(near,"d",18,21,25,24,20,32,16,46,14,45);
    leg(near,"b",16,48,24,44,22,47);
    line("T",1,16,24,12+near,52);
    line("S",1,17+near,47,21+near,45);
    panel("a",11+near,54,18,6,.05);
    panel("c",12+near,55,16,3,0);
    line("G",1,12+near,59,26+near,59);
    line("b",2,31,22,35,29,35,34);
    // 腰の内側、ポケットとステッチ
    disk("d","b",31,10,17.3,6.3,7,-.26);
    oval("a",31,10,14.8,4.35,-.26);
    arc("c",2,31,11,17,6.2,.22,3,-.26);
    arc("T",1,31,17,17,6.2,.04,3.12,-.26);
    line("T",1,28,23,26,27,22,29,16,29);
    line("G",1,26,27,22,29);
    line("T",1,39,21,44,24,48,23);
    line("O",1,36,22,36,29,34,30);
    line("a",1,33,18,34,29);
    for(const [x,y] of [[22,18],[43,13]]){
      rect("b",x-1,y,4,9);
      rect("d",x,y,2,8);
    }
    ball("HOTGY",35,18,2.5,2.6);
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
return jeans_iso;
},
function(){
const sneaker_iso = (() => {
  // スニーカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#9d1030", E: "#c91631", R: "#ff3543",
    P: "#ff7564", j: "#501025", H: "#781632", p: "#ff90b5"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const f=pulse(t,3,11,13,22),jump=Math.round(2*pulse(t,16,21,22,27));
    const pitch=-.14*f;
    function pts(...p){return turn(9,35,pitch,...p);}
    function face(c,...p){poly(c,...pts(...p));}
    function edge(c,w,...p){line(c,w,...pts(...p));}
    // 厚いゴム底と側面のカーブ
    const sole=[4,25,8,21,21,17,50,31,59,37,62,42,60,48,54,52,47,54,38,53,9,39,4,35];
    for(let i=7;i>=0;i--)face(i>5?"B":i>2?"A":"C",...sole.map((v,j)=>j%2?v+i:v));
    edge("W",3,5,36,11,40,38,54,46,55,53,54);
    edge("S",1,4,38,9,42,38,56,46,58,52,57);
    // 赤いアッパー。つま先は白いラバー。
    face("M",4,13,14,8,26,12,35,11,49,29,59,37,60,43,51,49,40,51,7,35,4,31);
    face("E",5,14,18,10,25,14,36,12,49,30,48,40,34,46,8,33,5,29);
    face("R",5,15,24,18,36,14,49,29,35,43,9,30);
    face("P",7,25,9,20,16,23,27,23,24,27,14,25);
    face("C",4,14,9,8,15,6,28,10,33,17,29,22,23,24,12,20);
    face("j",7,13,10,9,16,8,26,11,30,16,28,20,22,21,15,18);
    face("B",9,12,14,8,23,11,29,15,25,15,17,13);
    face("W",6,15,12,18,21,20,28,15,26,21,20,24,12,21);
    face("M",24,21,31,10,36,11,49,29,41,40);
    face("R",24,22,32,12,35,13,48,28,39,37);
    face("C",33,45,36,38,44,32,50,31,56,34,61,40,60,45,54,50,44,53,38,51);
    face("W",35,44,38,38,45,33,52,33,58,37,57,41,53,44,43,47);
    edge("A",1,36,49,42,51,49,51,58,47);
    edge("M",1,11,31,20,32,26,39,33,42);
    edge("P",1,8,29,13,30,19,30);
    for(let i=0;i<3;i++){
      const x=23+5*i,y=24+6*i;
      edge("H",5,x,y,x+9,y-7);
      edge("A",4,x,y-jump,x+10,y-9-jump);
      edge("W",3,x,y-1-jump,x+9,y-9-jump);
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
return sneaker_iso;
}
]);
