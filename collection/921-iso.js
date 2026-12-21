window.pixelBatch("921-iso",[
function(){
const sun_iso = (() => {
  // 太陽　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#9b3817", O: "#f36b1a", T: "#ff9215",
    G: "#ffbb0d", Y: "#ffdf28", F: "#fff991"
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
  function draw(t,a) {
    const beat=Math.cos(a),shrink=Math.round(1.6-1.6*beat),cross=Math.round(1+beat);
    // 放射状の八つの光条。尖端と側面の明るさを分ける
    for(let i=0;i<8;i++){
      const k=i*Math.PI/4,c=Math.cos(k),s=Math.sin(k);
      const d=i%2?31-1.4*cross:30-shrink;
      function point(r,w,z=0){
        const u=c*r-s*w,v=s*r+c*w;
        return [31+u-.48*z,31+v*.92+u*.12-z];
      }
      const l=point(14,-8),r=point(14,8),p=point(d,-.9),q=point(d,.9);
      poly("H",...l,...p,...point(d,-.9,-3),...point(14,-8,-3));
      poly("H",...p,...q,...point(d,.9,-3),...point(d,-.9,-3));
      poly("H",...q,...r,...point(14,8,-3),...point(d,.9,-3));
      poly("O",...l,...p,...q,...r);
      poly("T",...l,...p,...point(d-2,0),...point(14,1));
      poly("G",...point(16,-4),...point(d-2,0),...point(16,3));
      line("Y",1,...point(19,-2),...point(d-4,-1));
    }
    oval("H",32,32,20.3,19.3,.13);
    ball("HOTTGGY",32,31,20.2,19.5,.105);
    ball("OTGYYYY",31,30,19.2,18.6,.1);
    arc("G",2,31,31,17.8,16.8,.2,1.98,.1);
    arc("F",2,31,30,17.5,16.7,3.15,4.84,.1);
    const x=25-cross,y=22+cross,l=1-.22*beat;
    curve("F",5,x-4*l,y+5*l,x-3*l,y-2*l,x+5*l,y-3*l);
    curve("W",3,x-4*l,y+4*l,x-2*l,y-1*l,x+4*l,y-3*l);
    oval("W",x+7*l,y-3*l,1.4);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    draw(t, 2*Math.PI*t/36);
    
    ctx.clearRect(0, 0, size, size);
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
return sun_iso;
},
function(){
const moon_iso = (() => {
  // 三日月　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#aa471d", J: "#ce6019", O: "#fb9120",
    G: "#ffcc29", Y: "#ffec75", F: "#fff9bf"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const phase=Math.sin(a),angle=Math.round(2*phase)*.062;
    const c=Math.cos(angle),s=Math.sin(angle);
    function project(u,v){
      const x=c*u-s*v,y=s*u+c*v;
      return [35+.88*x,34+y-.17*x];
    }
    // 外周、欠けた内縁、厚みの三つを別々に採光する
    for(let z=5;z>=0;z-=.5)for(let j=2;j<64;j++)for(let i=2;i<64;i++){
      const x=(i-35+z*.7)/.88,y=j-34+.17*x+z*.63;
      const u=c*x+s*y,v=c*y-s*x;
      const outer=27.7-Math.hypot(u,v);
      const inner=Math.hypot(u-15,v+6.5)-23.5;
      if(outer<0||inner<0)continue;
      let color;
      if(z)color=outer<inner?(v<-16?"Y":u<-20?"G":"O"):(v<0?"H":"O");
      else if(inner<1.5)color="J";
      else if(inner<3.4)color="O";
      else if(outer<1.6)color=v<0?"F":"Y";
      else if(outer<4.2)color=v<10?"Y":"G";
      else color=v>19?"O":v<-9||u<-19?"Y":"G";
      dot(color,i,j);
    }
    for(const [u,v,r] of [[-17,-6,1.7],[-16,1,2.55],[-13,10,1.7],[-7,17,2.3]]){
      const [x,y]=project(u,v);
      oval("F",x,y+1,r+.45,r+.45,-.28);
      oval("J",x,y,r+.25,r+.1,-.28);
      oval("O",x+.45,y+.4,r-.1,r-.45,-.28);
    }
    if(t&&t<35){
      const v=(1.36-t/30)*Math.PI+phase*.11;
      const k=Math.round(3*pulse(t,0,9,20,35));
      const [x,y]=project(23*Math.cos(v),23*Math.sin(v));
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)
        if(Math.abs(i)+Math.abs(j)<=k&&at(x+i,y+j))dot("W",x+i,y+j);
    }
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    draw(t, 2*Math.PI*t/64);
    
    ctx.clearRect(0, 0, size, size);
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
return moon_iso;
},
function(){
const cloud_iso = (() => {
  // 雲　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#24203f", B: "#40537f", S: "#6588bb", A: "#90b9eb", C: "#c7e0f9",
    W: "#fffffc"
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
    const rise=delay=>Math.round(1.6*Math.sin(a-delay));
    const l=rise(0),m=rise(1.5),r=rise(3);
    const light=Math.round(Math.sin(a-.6));
    // 三つの雲の下で奥行きをつなぐ底面
    tube("BSSAAC",14,33,11.5,27,39,12.8,42,42,11.8,52,38,9.3);
    curve("A",6,8,36,21,47,48,53,55,42);
    ball("SAACCWW",15,29+l,13.4,12.7,.16);
    ball("SACCWWW",31,24+m,17.8,15.6,.16);
    ball("SAACCCWW",49,34+r,13.3,12.9,.15);
    poly("W",10,30+l,15,25+l,22,26,26,22+m,39,22+m,43,29,51,28+r,55,34+r,50,39,38,42+light,24,39+light,17,36);
    curve("A",5,9,36+l,30,50+light,49,43+r);
    curve("C",4,8,34+l,14,40,26,39+light);
    curve("C",3,25,39+light,37,48,49,40+r);
    curve("W",4,18,32,24,40+light,35,35+light);
    curve("C",2,13,27+l,12,22+m,16,18+m);
    curve("A",1,14,21+m,17,16+m,21,15+m);
    curve("C",2,39,31+r,43,24+r,52,25+r);
    curve("A",1,45,25+r,48,24+r,51,24+r);
    line("W",2,38,40+light,41,39+light,43,39+light);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    draw(t, 2*Math.PI*t/64);
    
    ctx.clearRect(0, 0, size, size);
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
return cloud_iso;
},
function(){
const raindrop_iso = (() => {
  // 水滴　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1c41", B: "#204080", A: "#529de6", C: "#bffbff", W: "#fffefd",
    b: "#1663cb", c: "#1a99f2", d: "#46caff", n: "#8eeaff"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const press=pulse(t,5,10,11,16)-.46*pulse(t,12,17,18,24)+.2*pulse(t,21,25,26,30);
    const lag=pulse(t,7,12,13,18)-.5*pulse(t,14,19,20,26);
    const height=Math.round(57*(1-.095*press)),rx=22.5*(1+.09*press);
    // 雫の先端から水のたまる下部まで断面を変え、底だけを深い青にする
    for(let j=0;j<=height;j++){
      const v=j/(height+.51),b=(v-.63)/.37;
      const r=v<.63 ? 1-(1-v/.63)**1.6*(1+1.5*v) : Math.sqrt(Math.max(0,1-b*b));
      const x=31+2.2*v,y=61-height+j;
      const w=.55+r*rx;
      for(let i=Math.ceil(x-w);i<=x+w;i++){
        const u=(i-x)/w;
        const z=Math.sqrt(Math.max(0,1-u*u));
        const light=z-.26*u-.77*(v-.42)**2-.94*Math.max(0,b);
        let c=light<.05?"B":light<.26?"b":light<.52?"c":light<.81?"d":light<.99?"n":"C";
        if(v>.56&&v<.965){
          const rim=(u-.1)**2+(b+.03)**2;
          if(rim>.49&&rim<.75&&u+1.3*b>.77)c=rim<.64?"d":"A";
          if(rim>.55&&rim<.68&&u+b>1.02)c="n";
        }
        if(Math.abs(u)>.965&&v>.16)c=u<0?"A":"B";
        dot(c,i,y);
      }
    }
    // 反射は水の変形より少し遅れる
    const offset=Math.round(Math.sin(a)),x=21+offset,y=30+Math.round(3*lag);
    curve("W",5,x,y+5,x+1,y-2,x+8,y-10);
    line("W",2,x+6,y-9,x+10,y-15);
    oval("W",x-1,y+11,1.8,2.1);
    arc("C",2,35,61-height*.38,17+lag,15,.44,1.02);
    oval("W",51+offset,38+Math.round(lag),1.55,1.85);
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    draw(t, 2*Math.PI*t/44);
    
    ctx.clearRect(0, 0, size, size);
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
return raindrop_iso;
},
function(){
const lightning_iso = (() => {
  // 稲妻　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#31162a", W: "#fffefd", H: "#983117", O: "#ef6813", G: "#ffa000",
    Y: "#ffdf16", F: "#fff587"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    const wave=t<12?t:(t>=16&&t<26?t-16:-1);
    // 左上から右手前へ、折れ曲がった稲妻の表と切り口
    poly("H",5,11,8,17,27,35,19,36,20,42,59,63,58,57,39,28,47,24,45,19,25,1);
    poly("O",5,11,26,1,46,21,35,26,59,61,18,37,29,32);
    line("H",1,5,11,29,32,18,37,59,61);
    poly("Y",8,11,25,3,42,20,31,25,54,56,22,37,33,32);
    poly("G",25,3,42,20,31,25,54,56,35,34,28,24,38,20);
    poly("F",8,11,25,3,27,6,13,13,28,28);
    line("W",1,10,11,22,5);
    line("F",2,23,37,34,32);
    line("O",1,21,40,57,60);
    line("G",1,38,27,47,23);
    // 内側を二度、上から下へ通過する光
    if(wave>=0)for(let y=3;y<=58;y++){
      const d=wave*6-(y-3)*.9;
      if(d< -5||d>=23)continue;
      for(let x=9;x<=54;x++){
        const c=at(x,y);
        if(c==="Y"||c==="F")dot(d<15?"W":"F",x,y);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return lightning_iso;
},
function(){
const leaf_iso = (() => {
  // 葉っぱ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#cafa6e", F: "#eaffa3", V: "#113b29", N: "#137635",
    U: "#39b941", L: "#91de40"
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
  function draw(t,a) {
    const wind=Math.sin(a),flex=Math.sin(a-1.1);
    function leaf(...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const x=p[i],y=p[i+1],h=Math.max(0,x-32);
        q.push(x+Math.round((50-y)*wind*.05),y+Math.round((x-2)*.04*wind+h*.087*flex));
      }
      return q;
    }
    // 手前側を深く折り、中央の葉脈は葉柄から一続きに
    poly("V",...leaf(10,43,13,29,19,21,28,17,47,15,60,10,56,21,51,34,43,42,30,47,19,47));
    poly("N",...leaf(11,42,37,25,60,10,55,22,49,33,42,40,31,44,19,45));
    poly("U",...leaf(16,42,36,26,57,13,50,27,40,37,29,41));
    poly("N",...leaf(10,42,11,31,16,23,24,17,32,15,48,14,60,10,46,21,20,40));
    poly("U",...leaf(11,40,13,29,20,21,29,17,47,15,57,12,35,28,17,41));
    poly("L",...leaf(13,37,16,28,22,22,30,19,47,16,39,23,27,32));
    curve("Y",2,...leaf(17,31,20,22,34,20));
    line("F",1,...leaf(21,25,25,23,29,22));
    for(const [x,y,u,v,r,s] of [[18,38,20,29,30,40],[27,32,29,22,40,33],[37,26,38,19,48,26]]){
      line("N",1,...leaf(x+1,y,u-1,v+2,u,v));
      line("V",1,...leaf(x+1,y+1,r-5,s+1,r,s));
      line("L",1,...leaf(x+1,y,r-5,s-1,r,s-2));
    }
    curve("V",5,...leaf(3,49,17,38,32,29));
    curve("U",3,...leaf(3,49,17,38,32,29));
    curve("Y",2,...leaf(3,48,24,31,46,20));
    line("L",1,...leaf(41,22,51,17,59,10));
    curve("N",1,...leaf(4,50,17,40,30,31));
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    draw(t, 2*Math.PI*t/56);
    
    ctx.clearRect(0, 0, size, size);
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
return leaf_iso;
},
function(){
const clover_iso = (() => {
  // クローバー　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#bdfd89", F: "#f3ffcb", V: "#144627", N: "#107832",
    U: "#31bd45", L: "#7ce44c"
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
  function draw(t,a) {
    curve("V",5,32,27,38,40,28,52,17,58);
    curve("U",3,32,27,37,40,27,52,17,58);
    curve("L",1,31,29,36,40,26,52,17,57);
    // 葉の谷、手前の厚み、明るい山形の帯
    function leaflet(i){
      const angle=(i*2-3)*Math.PI/4;
      const c=Math.cos(angle),s=Math.sin(angle);
      const k=Math.sin(a-1.3*i);
      function points(...p){
        const q=[];
        for(let j=0;j<p.length;j+=2){
          const u=p[j]*(1+.04*k),v=p[j+1];
          const x=c*u-s*v,y=s*u+c*v;
          q.push(32+x,27+y*.725-.15*u+.13*x+.064*k*u-Math.abs(v)*.22);
        }
        return q;
      }
      const edge=points(1,0,7,-6.5,14,-11,21,-11.5,26,-9,27,-5,23,0,27,5,26,9,21,11.5,14,11,7,6.5);
      for(let h=3;h>0;h--)poly("V",...edge.map((v,j)=>v+(j%2?h:0)));
      rim("N","V",...edge);
      poly("U",...points(4,0,8,-6,15,-10,22,-10,25,-7,25,-4,22,0,26,5,24,9,17,10,10,7));
      poly("L",...points(6,-1,10,-8,18,-10,23,-9,25,-6,23,-3,17,-1));
      poly("L",...points(15,7,22,3,25,5,23,8,17,10));
      poly("Y",...points(17,-10,14,-5,12,0,15,6,17,10,21,9,18,4,16,0,19,-6,21,-10));
      line("F",1,...points(18,-9,15,-4));
      line("N",1,...points(2,0,13,0,22,0));
      line("U",1,...points(5,1,15,1));
    }
    for(const i of [0,1,3,2])leaflet(i);
    ball("VNULY",32,26,3.5,2.45);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    draw(t, 2*Math.PI*t/56);
    
    ctx.clearRect(0, 0, size, size);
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
return clover_iso;
},
function(){
const rose_iso = (() => {
  // バラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#8c0f31", E: "#c31036", R: "#ff283b", P: "#ff7782",
    F: "#ffdcbe", V: "#103827", N: "#217731", U: "#53bb38", L: "#aced5d"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const sway=Math.round(1.5*Math.sin(a)),bloom=Math.round(2-2*Math.cos(a));
    const x=32+sway;
    // 短い茎と二枚の葉
    curve("V",6,x,28,x-2,51,26,60);
    curve("N",4,x,28,x-3,52,26,60);
    curve("U",1,x-1,33,x-4,52,25,59);
    rim("N","V",30,51,19,51,11,47,6,39+sway,16,40+sway,25,42,31,48);
    poly("U",8,40+sway,19,41+sway,26,44,29,49);
    line("L",1,10,41+sway,19,43,26,47);
    rim("N","V",32,45,37,39,46,36,55,36-sway,50,42,41,46,34,47);
    line("U",3,35,44,42,40,51,37-sway);
    line("L",1,37,42,44,39,50,37-sway);
    poly("V",x-3,42,x-12,35,x-18,26,x,30,x+14,26,x+8,37);
    poly("N",x-2,39,x-10,33,x+6,34);
    // 巻いた芯
    function petal(c,...p){poly(c,...p.map((u,i)=>i%2?u:u+x));}
    function fold(c,w,...p){curve(c,w,...p.map((u,i)=>i%2?u:u+x));}
    petal("M",-21,22,-20,12,-15,6,-8,5,-4,2,5,2,9,5,15,6,20,12,21,21,13,32,6,36,-7,36,-17,30);
    petal("E",-18,13,-12,8,-7,7,-3,4,5,4,10,7,15,9,17,15,12,24,-13,23);
    petal("R",-11,12,-8,8,-1,6,7,7,12,11,14,16,6,20,-6,18);
    fold("P",2,-10,10,-5,4,4,7);
    oval("M",x,15,11.4,6.4);
    petal("R",-9,16,-4,12,3,11,8,14,6,17,1,16,2,14,-4,15,-3,19);
    fold("P",1,-7,14,-3,10,3,12);
    petal("E",-15,21,-14,14,-11,12,-5,17,4,19,10,23,-7,26);
    fold("R",3,-14,14,-10,19,2,20);
    fold("P",1,-12,15,-7,18,-3,18);
    // 奥側の花弁を開き、手前の縁をかぶせる
    const u=20+bloom,v=12+Math.round(bloom*.5);
    petal("M",-2,26,9,17,14,v, u-2,v-2,u+2,v+1,u+1,v+7,16,29,7,35,-1,35);
    petal("E",0,27,10,18,16,v+1,u+1,v+1,u-1,v+7,12,30,5,32);
    petal("R",3,26,11,18,16,v, u,v, u-3,v+7,10,25);
    fold("P",2,8,21,14,v-1,u,v);
    petal("M",-u-2,v+4,-u,v,-u+5,v, -9,21,3,23,10,29,8,34,1,37,-10,35,-19,29);
    petal("E",-u-1,v+4,-u+2,v+1,-10,22,1,24,8,29,6,33,-4,34,-15,29);
    petal("R",-u+1,v+2,-u+4,v+1,-9,21,1,25,6,29,-5,30,-15,25);
    fold("P",2,-u+1,v+2,-u+5,v,-13,22,1,24);
    fold("F",1,-u+2,v+1,-u+5,v+1,-u+7,v+3);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    draw(t, 2*Math.PI*t/64);
    
    ctx.clearRect(0, 0, size, size);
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
return rose_iso;
},
function(){
const bamboo_iso = (() => {
  // 竹　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d5ff91", V: "#0e412b", N: "#187633", U: "#51aa2e",
    L: "#9add40"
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
    const breeze=k=>Math.sin(a+k)+.22*Math.sin(a*2+k);
    const west=Math.round(1.2*breeze(.7)),east=Math.round(1.2*breeze(1.6));
    // 三つの節。下端と節の弧は同じ楕円に沿わせる
    for(const y of [57,39,21]){
      oval("V",31,y,8.7,4.65);
      oval("N",31,y-1,8.45,4.2);
      for(let i=-8;i<=8;i++){
        const arc=Math.round(Math.sqrt(1-(i/8.65)**2)*4.3);
        const c=i<-7?"N":i<-5?"U":i<-2?"L":i<1?"U":i<5?"N":"V";
        line(c,1,31+i,y-18,31+i,y+arc-2);
      }
      }
    for(const y of [57,39]){
        oval("V",31,y-18,9.5,5.5);
        oval("N",31,y-19,9.45,5.1);
        arc("U",2,31,y-19,8.65,4.2,.14,2.93);
        arc("L",1,31,y-19,8.4,4.2,1.43,2.9);
    }
    oval("V",31,5,9.4,4.8);
    oval("L",31,5,8.4,4.15);
    oval("N",31,5,6.35,3.1);
    oval("V",31,4,5.15,1.75);
    arc("Y",1,31,5,7.4,3.8,1.45,3.23);
    line("Y",1,26,13,26,18);
    line("U",1,33,29,33,36);
    line("U",1,33,49,33,55);
    // 梢と笹の葉の先では風を受ける時間が少しずれる
    function blade(x,y,u,v,width,k){
      const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),nx=dy/d*width,ny=-dx/d*width;
      const cx=x+.47*dx+k*.4,cy=y+.4*dy-.85;
      poly("V",x,y,cx+nx,cy+ny,u+k,v,cx-nx,cy-ny);
      poly("N",x,y,cx+nx*.75,cy+ny*.75,u+k,v,cx-nx*.65,cy-ny*.65);
      poly("U",x,y,cx+nx*.72,cy+ny*.72,u+k,v);
      line("L",1,x,y,cx,cy);
    }
    const l=14+west,r=48+east;
    line("V",4,25,39,l,29,l-3,25);
    line("U",2,25,38,l,28,l-3,25);
    blade(l,28,3,19,3.1,west);
    blade(l,29,14,16,3.3,west);
    blade(l,29,3,41,3.8,Math.round(2*breeze(.15)));
    blade(l+2,31,11,48,3.45,Math.round(3*breeze(.15)));
    line("V",4,37,22,r,12,r+5,10);
    line("U",2,37,21,r,11,r+5,9);
    blade(r,12,47,1,3.8,east);
    blade(r,11,60,5,3.1,east);
    blade(r,13,60,21,3.65,-Math.round(2*breeze(1.1)));
    blade(r-2,14,48,32,3.7,-Math.round(3*breeze(1.1)));
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    draw(t, 2*Math.PI*t/60);
    
    ctx.clearRect(0, 0, size, size);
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
return bamboo_iso;
},
function(){
const mushroom_plain_iso = (() => {
  // キノコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#682d21", J: "#97421e", O: "#c36126",
    T: "#ef9e52", I: "#ffda8d", F: "#ffefc1"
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
    const spring=pulse(t,1,9,10,15)-.6*pulse(t,12,17,18,23)+.25*pulse(t,20,25,27,34);
    const lift=Math.round(2.15*spring),y=31+lift;
    const width=28.4*(1+.04*spring);
    const base=13.4*(1+.05*spring);
    // ひだと軸。傘の下から手前の丸みを見せる
    oval("H",32,y,width,14.2,.04);
    oval("O",32,y,width-1,13.25,.04);
    oval("T",32,y-1,width-2,13.2,.04);
    for(let i=0;i<17;i++){
      const k=.17+i*.175;
      const u=Math.cos(k),v=Math.sin(k);
      line("J",1,32+u*9,y+v*4,32+u*(width-2),y+12*v+u);
      line("I",1,32+u*13,y+6*v-1,32+u*(width-4),y+11*v+u-1);
    }
    tube("HTIIFFF",32,y,10,31,y+10,9.8,30,49,base);
    ball("HTIIFFW",30,51,base+.3,9.7,.06);
    arc("I",2,30,49,base-1,10,.3,2.7,.05);
    curve("W",2,21,51,21,47,24,44+lift);
    curve("T",3,22,y+7,30,y+12,41,y+8);
    curve("O",2,23,y+6,31,y+10,40,y+6);
    // 光沢のあるなめらかな傘。手前の縁はふっくら反らせる
    const height=26.65-.34*spring;
    for(let i=Math.ceil(-width);i<=width;i++){
      const u=i/width,h=Math.sqrt(1-u*u);
      const top=y-h*height,bottom=y+h*5.3+u;
      for(let j=Math.ceil(top);j<=bottom;j++){
        const v=(j-y)/height,z=Math.sqrt(Math.max(0,h*h-v*v));
        const l=z*.45-u*.33-v*.6;
        let color=l<.06?"H":l<.31?"J":l<.62?"O":l<.79?"T":"I";
        if(bottom-j<1.4)color="H";
        else if(bottom-j<3.5)color=u<.4?"J":"H";
        else if(bottom-j<5.5&&u<-.25)color="O";
        dot(color,32+i,j);
      }
    }
    curve("F",2,13,y-10,18,y-20,30,y-22);
    line("I",2,31,y-22,36,y-21);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return mushroom_plain_iso;
}
]);
