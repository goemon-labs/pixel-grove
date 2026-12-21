window.pixelBatch("1271-iso",[
function(){
const watermelon_plain_iso = (() => {
  // すいか　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#b8ee53", V: "#113e32", N: "#177039",
    U: "#3ea638", L: "#75d631"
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
    const roll=Math.sin(a),dx=Math.round(2*roll),tilt=(3*roll-2)/24;
    const x=31+dx;
    const co=Math.cos(tilt),si=Math.sin(tilt);
    // 真上の蔓を軸に縞を回し、球の手前と両脇で間隔を変える
    for(let j=-26;j<=26;j++)for(let i=-27;i<=27;i++){
      const u=i/27.85,v=j/26.75;
      if(u*u+v*v>1)continue;
      const z=Math.sqrt(1-u*u-v*v),across=co*u+si*v,down=co*v-si*u;
      const theta=Math.atan2(across,.85*z+.527*down)-.17*roll;
      const pattern=Math.cos(10*theta+.42*Math.sin(Math.floor(j/2)*1.32+u*3));
      const k=.25+.48*z-.26*u-.36*v;
      const light=k>.91?"Y":k>.61?"L":k>.21?"U":"N";
      dot(pattern>.23?(k>.39?"N":"V"):pattern>-.31&&light==="Y"?"L":light,x+i,36+j);
    }
    // 球の表面で動くつや
    curve("Y",3,x-19,32,x-16,23,x-9,20);
    line("W",2,x-18,29,x-16,25,x-12,22);
    oval("Y",x-20,35,1.3,1.65);
    line("L",2,x+12,48,x+16,45);
    const b=x-2+Math.round(3*roll),tip=Math.round(2*Math.sin(a-5*Math.PI/36));
    oval("V",b,14,5.9,3.5);
    oval("N",b,13,4.8,2.7);
    tube("VNNUL",b,12,3.1,b+tip,6,2.85,b+3+tip,4,2.55,b+8+tip,4,2.4,b+10+tip,7,2.3,b+10+tip,10,1.55);
    line("L",1,b+1+tip,4,b+4+tip,3,b+7+tip,3);
    line("V",1,b+2,8,b+2,12);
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
return watermelon_plain_iso;
},
function(){
const blueberry_plain_iso = (() => {
  // ブルーベリー　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20162e", B: "#4a45a0", S: "#758be0", A: "#94adff", C: "#c7e8ff",
    W: "#fffefd", a: "#2f2059", b: "#504dc0", f: "#291442", g: "#3e3687",
    h: "#6168c6", i: "#b0bcff"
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
  function draw(t,a) {
    const jump=Math.max(0,1-((t-17)/8)**2),q=pulse(t,3,7,7,10)+pulse(t,24,26,27,32);
    const sx=1+.08*q,sy=1-.1*q,h=-Math.round(4*jump);
    const r=2*pulse(t,9,18,18,26)-2*pulse(t,26,31,32,43);
    function skin(...p){
      return p.map((v,i)=>i%2?59+(v-59)*sy+h:31+(v-31)*sx);
    }
    const [x,y]=skin(31,32);
    ball("faaggbbhhS",x,y,27.55*sx,26.75*sy);
    oval("S",...skin(23,23),15.2*sx,11.6*sy,-.34);
    oval("A",...skin(21,20),10.6*sx,6.9*sy,-.44);
    curve("i",4,...skin(12,29,15,18,23,17));
    curve("C",3,...skin(13,27,16,19,21,19));
    line("W",2,...skin(16,22,18,20,20,20));
    for(const [u,v,c] of [[18,35,"i"],[23,37,"A"],[45,43,"h"],[49,39,"h"],[13,32,"A"]])line(c,1,...skin(u,v,u+1,v));
    arc("h",2,x,y,23.65*sx,19.15*sy,.2,.72);
    // 花落ちのくぼみは傾斜した六弁
    const [cx,cy]=skin(36+Math.round(r),21);
    function sepals(out,inner,dy){
      const p=[];
      for(let i=0;i<12;i++){
        const b=i*Math.PI/6-Math.PI/2+r*.1;
        const d=i%2?inner:out,u=d*Math.cos(b);
        p.push(cx+u*sx,cy+dy+sy*(d*Math.sin(b)*.81+u*.14));
      }
      return p;
    }
    poly("i",...sepals(14.7,8.3,-1));
    poly("g",...sepals(14.7,8.15,0));
    poly("a",...sepals(12.8,7.2,.35));
    poly("f",...sepals(10.2,6.2,.4));
    oval("a",cx,cy+2,4.25,3.7,.15);
    oval("g",cx+1,cy+2,2.8,1.7,.18);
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
return blueberry_plain_iso;
},
function(){
const fig_iso = (() => {
  // いちじく　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1426", P: "#ff8980", O: "#a27644", Y: "#fcea97", I: "#eda588",
    V: "#154336", U: "#8a9d35", L: "#c0c73e", f: "#44203f", g: "#862c50",
    m: "#63214c", r: "#ae4260", p: "#c66e80", t: "#fac89b"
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
    const dx=Math.sin(a);
    function flesh(...p){
      return p.map((v,i)=>i%2?v:v+2*dx*Math.max(0,1-p[i+1]/46));
    }
    // 熟した実の丸い下半分と細く寄る肩
    ball("fmmggrrp",32,42,25.55,19.75);
    poly("m",...flesh(7,39,13,29,23,18,24,10,32,10,38,18,52,29,56,37,56,47,52,52,40,55,21,52));
    poly("g",...flesh(8,37,14,27,22,18,24,11,32,10,37,18,50,30,55,39,52,48,41,55,23,55,13,50,8,44));
    poly("r",...flesh(11,35,23,20,25,13,31,12,37,22,47,31,49,42,44,50,34,54,22,53,14,47,11,43));
    poly("p",...flesh(12,36,24,20,27,13,28,20,20,32,17,41,22,49,15,44,12,40));
    // 皮の縦筋と小さな裂け目
    curve("g",2,...flesh(29,16,24,29,14,42,30,54));
    curve("m",1,...flesh(32,15,43,31,47,46,36,55));
    curve("p",2,...flesh(31,20,34,26,34,32));
    line("t",2,...flesh(16,33,21,26,23,25));
    line("P",1,...flesh(14,38,15,36));
    oval("p",29,39,1.55,2.2);
    dot("I",30,38);
    poly("f",28,58,33,53,40,58,36,60,32,60);
    poly("P",31,58,33,55,37,58,34,59);
    dot("t",33,56);
    // 梗から皮に残る黄緑
    const x=27+2*dx,u=x-5+Math.sin(a-.6);
    poly("O",...flesh(22,18,24,10,33,10,38,20,32,16,31,21,28,15,21,23));
    tube("VVOUL",x+1,12,4.9,x,8,4.15,u,3,3.4);
    oval("Y",u,2,3.65,1.7,.16);
    line("L",2,u-1,5,x-2,8,x-2,12);
    line("U",1,x,10,x+3,13,x+4,15);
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
return fig_iso;
},
function(){
const plum_iso = (() => {
  // すもも　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", E: "#881337", R: "#f23336", P: "#ff7761",
    H: "#792e22", J: "#ae4621", O: "#fa5c30", T: "#ff9e33", I: "#ffd18b",
    F: "#fff3bc", m: "#581034", r: "#ba1839", p: "#ff6576"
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
    const phase=Math.sin(a),dx=Math.round(2*phase),x=31+dx;
    // 赤く熟した側と黄色が残る肩を丸みに沿わせる
    ball("mEErrRRO",x,35,27.95,25.85);
    oval("R",x-2,30,23.7,20.9,-.14);
    oval("O",x-6,25,17.85,13.7,-.35);
    oval("T",x-5,21,14.85,9.2,-.3);
    oval("R",x+10,32,12.85,16.4,.36);
    poly("r",x-20,44,x-6,51,x+7,51,x+15,47,x+4,54,x-8,54);
    arc("p",1,x,34,21.6,19.7,.56,1.05);
    arc("P",2,x,35,24.65,20.55,2.85,3.65);
    function crease(...p){
      return p.map((v,i)=>i%2?v:v+dx+Math.round(phase*(4-Math.abs(p[i+1]-30)*.142)));
    }
    curve("P",2,...crease(32,19,26,27,25,43,32,51));
    curve("r",3,...crease(35,18,28,28,26,42,34,53));
    curve("E",2,...crease(35,18,29,26,29,37,30,45));
    curve("m",2,...crease(27,19,34,23,40,17));
    line("P",1,...crease(26,17,31,17,34,18));
    const stem=34+dx*2;
    tube("HHJJ",stem,18,2.55,stem+2,11,2.7,stem+8,5,2.8);
    oval("I",stem+8,5,2.25,1.85,.25);
    line("I",1,stem+2,10,stem+6,6);
    const glint=15+Math.round(phase);
    oval("I",glint+1,26,3.4,4.85,-.96);
    line("F",3,glint-2,30,glint,26,glint+3,24);
    line("W",2,glint,26,glint+3,23);
    oval("P",glint-3,35,1.4,1.9);
    dot("F",glint+4,37);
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
return plum_iso;
},
function(){
const lettuce_iso = (() => {
  // レタス　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#d5f462", I: "#ddd676", F: "#fff9ad", V: "#12482e",
    N: "#278d2e", U: "#57ba27", L: "#98df3e"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // 白い芯と、中心に巻いた柔らかい葉
    disk("I","V",32,57,8.6,3.65,3);
    oval("F",32,59,6.35,2.75);
    line("I",1,30,60,34,59);
    ball("VNUULLY",31,29,26.65,25.3);
    ball("NULYYF",30,23,19.35,18.65,-.22);
    ball("ULLYF",20,20,10.6,9.3,-.24);
    ball("ULLY",39,15,12.7,8.75,.29);
    ball("NUUL",49,21,9.35,9.1,.2);
    poly("Y",15,21,20,17,25,18,27,11,33,9,41,14,45,22,41,29,33,38,21,35);
    poly("F",19,21,26,18,28,12,32,11,35,18,32,24,35,27,26,29);
    curve("U",2,11,19,17,14,22,15,27,13);
    curve("L",2,32,7,45,9,48,20);
    curve("L",1,16,19,32,16,36,8);
    curve("I",1,25,18,30,24,29,32);
    // 外葉は右を先に、左を手前に重ねる
    function leaf(side,shake){
      const loc=(u,v)=>[32+side*u+shake*Math.max(0,54-v)/18,v+side*1.2];
      function shape(...p){
        const q=[];
        for(let i=0;i<p.length;i+=2)q.push(...loc(p[i],p[i+1]));
        return q;
      }
      const leafEdge=side===1?[[21,21,8],[24,31,6],[22,40,7],[14,47,7],[11,29,7],[6,38,6]]:[[21,19,7],[12,23,7],[5,31,7],[21,33,8],[19,43,7],[10,48,8],[2,42,6]];
      poly("V",...shape(-2,55,3,56,19,51,28,35,26,21,18,16,7,26,-3,40,-4,49));
      for(const [u,v,r] of leafEdge)oval("V",...loc(u,v),r+.8,r+.85);
      for(const [u,v,r] of leafEdge)ball("NNUL",...loc(u,v),r-.4,r-.55);
      poly("U",...shape(0,56,12,49,19,38,20,28,13,22,8,33,2,34,-2,44));
      poly("L",...shape(1,53,10,45,11,40,17,34,14,26,8,35,5,34,4,39,-1,42));
      curve("Y",2,...shape(0,55,4,44,12,36,16,29));
      curve("L",2,...shape(9,41,17,38,22,40));
      line("Y",1,...shape(5,45,5,40,2,37));
      if(side<0){
        line("F",1,...shape(0,55,4,46,10,39));
        line("Y",2,...shape(21,20,16,22,12,28));
      }
    }
    leaf(1,.9*Math.sin(2*a-1));
    leaf(-1,Math.sin(2*a+.7));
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
return lettuce_iso;
},
function(){
const asparagus_iso = (() => {
  // アスパラガス　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#6e4972", Y: "#f1fb80", F: "#fff2ce", V: "#12482e",
    N: "#348331", U: "#5ba732", L: "#9ed146"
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
    const p=2*Math.sin(a),lag=Math.sin(a-.7);
    const stem=(x,y)=>[x+p*Math.max(0,(52-y)/32),y];
    const tip=(x,y)=>[x+p+(22-y)*lag/10,y];
    // しなる茎に筋と三角形のはかま
    tube("VNUULLY",9,51,7.7,...stem(24,37),7.5,...stem(40,22),6.4);
    line("Y",2,6,47,...stem(34,23));
    line("N",1,14,54,...stem(30,40),...stem(43,26));
    line("L",1,13,52,...stem(26,40));
    oval("N",9,52,7.35,4.5,.77);
    oval("Y",8,53,6.35,3.7,.77);
    oval("F",7,53,5.35,2.7,.77);
    line("Y",1,7,50,10,55);
    for(const [x,y,s] of [[15,39,-1],[25,40,1],[28,29,-1],[34,30,1]]){
      const [u,v]=stem(x,y);
      poly("V",u-5,v,u-2,v-7,u+1,v-2,u+5,v+3,u+3,v+5);
      poly("N",u-4,v,u-2,v-6,u+2,v,u+4,v+3);
      line(s>0?"U":"L",1,u-2,v-4,u-2,v-1,u+2,v+2);
    }
    // 穂先は左右交互に苞を重ねる
    tube("VNNUU",...tip(39,23),7.45,...tip(49,14),6.4,...tip(56,7),2.65);
    const [u,v]=tip(56,7);
    line("B",2,u-1,v-2,u+1,v-2,u+2,v+1);
    for(const [x,y,b] of [[53,9,-1],[54,12,1],[47,12,-1],[47,18,1],[40,17,-1],[40,23,1],[36,22,-1]]){
      const [q,h]=tip(x,y);
      poly("V",q-4,h+3,q-3,h-2,q+3,h-4,q+4,h,q+2,h+4,q-3,h+6);
      poly("N",q-3,h+2,q-2,h-1,q+3,h-4,q+3,h,q,h+4);
      poly("U",q-2,h+2,q-1,h-1,q+2,h-3,q+1,h+1);
      line(b>0?"B":"L",1,q-2,h+1,q-1,h-1,q+2,h-3);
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
return asparagus_iso;
},
function(){
const okra_iso = (() => {
  // オクラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#aed94a", I: "#ddd97d", F: "#f9f3ab", V: "#154527",
    N: "#1a7231", U: "#369833", L: "#79c439"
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
    const roll=Math.sin(a),d=Math.round(1.6*roll);
    function pt(...p){return p.map(v=>v+d);}
    function ridge(...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const k=d+Math.round(2*roll*(56-p[i])/41);
        q.push(p[i]+k,p[i+1]+k);
      }
      return q;
    }
    // 先に集まる五角の面
    poly("V",...pt(8,41,15,31,43,14,58,7,51,20,33,40,24,47,17,48));
    poly("N",...pt(10,40,15,32,38,18,58,7,44,25,25,44,17,47));
    poly("U",...ridge(11,39,17,31,32,22,57,8,43,23,23,43));
    poly("L",...ridge(13,37,19,33,40,19,56,9,36,25,20,39));
    line("Y",2,...ridge(17,37,39,21,51,13));
    line("N",2,...ridge(13,35,21,30,32,23));
    line("V",1,...ridge(23,44,40,27,53,14));
    line("U",1,...ridge(25,38,38,25,48,18));
    // へたは筋に続く同じ角度で回る
    poly("V",...pt(8,41,13,35,21,37,27,43,21,50,14,52,8,47));
    poly("N",...ridge(10,39,14,34,19,36,25,43,20,48,13,45));
    poly("L",...ridge(10,39,14,35,19,37,24,43,16,40));
    poly("U",...ridge(12,37,16,35,20,37,17,38));
    tube("VNNUL",...pt(9,51),6,...ridge(14,45),6.65);
    line("V",1,...ridge(12,39,18,41,21,44));
    line("L",2,...ridge(12,38,18,39,22,43));
    line("U",2,...ridge(11,52,17,45));
    line("Y",2,...ridge(7,47,10,42));
    poly("N",...pt(3,49,6,46,12,49,15,54,12,57,6,55));
    poly("I",...pt(3,50,6,48,11,51,13,55,10,56,6,54));
    poly("F",...pt(4,50,6,49,9,51,8,53,5,52));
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
return okra_iso;
},
function(){
const shiitake_iso = (() => {
  // しいたけ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#582323", J: "#803624", O: "#a9542e", T: "#ce7635",
    I: "#ffc477", F: "#fff0c3"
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
    const dy=Math.round(2*Math.sin(a));
    // かさの裏。奥の暗い縁から軸へ放射状に走るひだ
    oval("H",32,35,27.45,10.65,-.21);
    oval("O",32,35,26.1,9.7,-.21);
    oval("I",32,35,24.25,8.85,-.21);
    for(let i=0;i<12;i++){
      const b=.08+i*.27,u=23.5*Math.cos(b);
      const y=35+8.4*Math.sin(b)-u*.21;
      line(i%2?"O":"T",1,33,33,32+u,y);
      line("F",1,32+u*.48,33+(y-34)*.45,32+u,y-1);
    }
    // ずんぐりした軸の木口
    tube("HJTII",32,31,8.8,34,46,7.25,36,54,9.3);
    oval("O",36,55,9.55,5.8,-.24);
    oval("I",36,55,8.65,4.6,-.24);
    oval("F",34,55,6.4,3.15,-.21);
    poly("F",26,34,33,36,34,48,31,54,28,54,29,47);
    line("O",1,36,38,36,46,38,51);
    line("I",1,30,41,31,45,30,49);
    line("T",1,39,37,40,44,42,49);
    // 右端が上がった厚い栗色のかさ
    const p=(...q)=>q.map((v,i)=>i%2?v+dy:v);
    poly("H",...p(3,35,5,27,10,17,18,9,26,5,35,4,45,7,53,13,60,23,60,28,56,30,42,32,25,39,15,44,7,43));
    poly("J",...p(4,34,7,24,16,12,24,7,35,6,44,9,54,17,58,24,56,27,42,29,30,35,17,41,9,41));
    poly("O",...p(6,32,11,21,21,11,29,8,38,9,45,12,52,20,52,24,39,27,25,35,15,38,9,37));
    poly("T",...p(9,30,14,20,24,12,32,10,42,13,34,14,22,20,15,28));
    line("I",2,...p(15,24,21,18,27,15));
    line("T",1,...p(35,17,41,17,45,19));
    line("J",2,...p(31,30,34,27,38,27));
    for(const [x,y] of [[13,33],[20,28],[26,23],[41,22],[48,26]])line("T",1,...p(x,y,x+1,y));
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
return shiitake_iso;
},
function(){
const bagel_iso = (() => {
  // ベーグル　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#792e22", J: "#ae4621", O: "#da611b", T: "#ef872c",
    G: "#ffab43", I: "#ffca76", F: "#ffeaad"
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
  function draw(t,a) {
    const q=pulse(t,4,12,14,20)-.4*pulse(t,20,24,25,30)+.18*pulse(t,30,33,34,38);
    const sx=1+.06*q,sy=1-.13*q,cy=56-23*sy;
    // 生地の断面を下から積んで、穴の奥に内壁を残す
    for(let j=-17;j<=21;j++){
      const z=j/21,b=Math.sqrt(1-z*z),r=19.25+10.05*b;
      const y=cy-7.55*z*sy;
      for(let i=-Math.floor(r*sx);i<=r*sx;i++){
        const u=i/sx;
        const h=.69*sy*Math.sqrt(r*r-u*u);
        for(let k=Math.ceil(y-h);k<=y+h;k++){
          const v=(k-y)/(.69*sy),radius=Math.hypot(u,v);
          if(radius<19.25-10.05*b)continue;
          const nx=(radius-19.25)*u/(10.05*radius),ny=(radius-19.25)*v/(10.05*radius);
          const light=.3+.4*z-.3*nx-.52*ny;
          const crust=light<-.17?"H":light<.04?"J":light<.32?"O":light<.6?"T":light<.89?"G":"I";
          const under=v>0&&z<.06?(nx<.62?(z>-.26?"G":"I"):"O"):crust;
          dot(under,31+i,k);
        }
      }
    }
    function seam(...p){
      return p.map((v,i)=>i%2?cy+v*sy:31+v*sx);
    }
    // ひとつだけある生地の合わせ目
    curve("O",2,...seam(7,4,17,5,19,12,22,13));
    curve("T",1,...seam(7,3,17,4,20,10,22,11));
    line("G",1,...seam(10,6,14,7,17,10));
    arc("F",2,31,cy-4*sy,23.65*sx,15.75*sy,3.48,4.13);
    line("F",1,...seam(-15,-16,-11,-17,-9,-17));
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
return bagel_iso;
},
function(){
const ham_iso = (() => {
  // ハム　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 7, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", R: "#cc3954", P: "#fe6e7a", H: "#732526",
    J: "#982c1d", O: "#bd421b", T: "#dc632a", I: "#ffd18b", F: "#ffefcc",
    p: "#ff94a3", u: "#ffbdba"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const roll=.32*Math.sin(a),dx=Math.round(-3*roll),dy=Math.round(5*roll);
    const x=41+dx,y=37+dy;
    // 右下を向いた円筒に網の焼き目を回し込む
    for(let i=23;i>=0;i--){
      const k=Math.max(0,i-16)/7;
      const width=18.4-k*k*4.5,height=21.65-k*k*4.7;
      oval("H",x-i,y-i*.5,width,height,-.26);
    }
    for(let v=-32;v<=23;v++)for(let u=-43;u<=18;u++){
      if(!at(x+u,y+v))continue;
      const h=(v-u*.5)/25.75;
      const depth=Math.sqrt(Math.max(0,1-h*h));
      const edge=(u+v*.5+17*depth)/1.25;
      const m=(u+v*.5)*.86,n=20.5*Math.asin(Math.max(-1,Math.min(1,h)))+19*roll;
      const strength=-h+.3*depth+Math.min(0,(edge+22)*.09);
      let c=strength<-.54?"H":strength<-.13?"J":strength<.54?"O":strength<1?"T":"I";
      if(Math.min(Math.abs(Math.sin(.255*(m+n))),Math.abs(Math.sin(.255*(m-n))))<.24){
        c=c==="I"?"T":c==="T"?"O":c==="O"?"J":"H";
      }
      dot(c,x+u,y+v);
    }
    // 切断面の外皮、脂、赤身
    oval("H",x,y,18.6,21.65,-.26);
    oval("O",x,y-1,18.15,20.85,-.26);
    oval("I",x,y-1,17.75,20,-.26);
    oval("F",x+.4,y-2,17.1,18.85,-.26);
    arc("W",2,x,y-1,16.25,18.85,2.95,5.45,-.26);
    oval("R",x+1,y-1,15.6,17.25,-.26);
    oval("P",x+1,y-2,15.2,16.65,-.26);
    oval("p",x+1,y-5,14.25,13.35,-.26);
    oval("u",x-3,y-10,9.25,6.85,-.43);
    line("W",1,x-10,y-11,x-7,y-14);
    for(const [u,v,c] of [[-6,-5,"F"],[1,-9,"u"],[4,2,"P"],[-8,4,"u"],[-1,9,"u"],[6,-6,"R"],[7,7,"p"]]){
      const [b,d]=turn(0,0,roll,u,v);
      const X=x+1+b*1.16,Y=y-2+d*1.34-.26*b;
      rect(c,X,Y,2,1);
      dot(c,X,Y+1);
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
return ham_iso;
}
]);
