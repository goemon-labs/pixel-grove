window.pixelBatch("941-iso",[
function(){
const lemon_iso = (() => {
  // レモン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#9e541a", O: "#dc8813", T: "#eba013",
    G: "#ffb90d", Y: "#ffde13", I: "#fff154", F: "#fffaae"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const roll=pulse(t,3,11,13,20)-.72*pulse(t,14,22,24,32)+.23*pulse(t,28,34,35,42);
    const angle=.405+.13*roll,c=Math.cos(angle),s=Math.sin(angle);
    const cx=32+Math.round(1.2*roll);
    function point(x,y){return [cx+c*x-s*y,32+s*x+c*y];}
    // 両端の小さな突起からふくらむ果皮
    for(let j=7;j<58;j++)for(let i=0;i<=65;i++){
      const u=((i-cx)*c+(j-32)*s)/30.8,v=((j-32)*c-(i-cx)*s)/20.3;
      const r=Math.abs(u);
      if(r>1)continue;
      const h=r<.79?Math.sqrt(1-(r/.84)**2):.342-.14*(r-.79)/.13;
      const w=r<.92?h:.202*Math.sqrt(Math.max(0,1-((r-.92)/.08)**2));
      if(Math.abs(v)>w)continue;
      const z=Math.sqrt(Math.max(0,w*w-v*v)),q=.65*z-.52*u-.25*v;
      let color=q<-.46?"H":q<-.22?"O":q<.1?"T":q<.33?"G":q<.8?"Y":"I";
      if(r>.79)color=v<-.06?"I":v<.12?"G":"O";
      if(Math.abs(v)>w-.055)color=u+v<-.45?"G":"O";
      dot(color,i,j);
    }
    for(const [x,y] of [[-18,5],[-11,10],[-4,7],[1,-4],[6,11],[9,4],[14,-5],[17,6],[21,0],[2,-11]]){
      const [u,v]=point(x,y);
      line(x>8?"O":"G",1,u,v,u+1,v);
      dot(x<9?"I":"Y",u,v+1);
    }
    curve("F",5,...point(-20,1),...point(-18,-11),...point(-5,-14));
    curve("W",2,...point(-19,0),...point(-16,-10),...point(-9,-12));
    oval("F",...point(-3,-14),1.6);
    line("I",2,...point(23,-3),...point(28,-2));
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
return lemon_iso;
},
function(){
const peach_iso = (() => {
  // 桃　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffae8", M: "#9c2443", E: "#da3f58", R: "#f86b76",
    P: "#ff9c9b", I: "#ffc6ac", F: "#ffe0c3"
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
  function draw(t,a) {
    const sway=Math.round(Math.sin(a)),x=31+sway;
    const dx=Math.round(1.8*Math.sin(a-1)),dy=Math.round(Math.cos(a));
    // 二つの丸みの頂点を前後にずらし、溝を右手前に落とす
    for(let j=3;j<=59;j++){
      const v=(j-29)/25,tip=Math.max(0,(j-36)/23);
      const left=x-27.35*Math.sqrt(Math.max(0,1-((j-29)/27)**2))*(1-tip*.35)+tip*5;
      const right=x+27.2*Math.sqrt(Math.max(0,1-((j-27)/27)**2))*(1-tip*.25)+tip*7;
      const seam=x-6+17*Math.sin((j-7)*.043);
      for(let i=x-28;i<x+30;i++){
        const u=(i-x)/27;
        const crown=i<x-6?7.62+.061*(i-x+10)**2:4.73+.039*(i-x-8)**2;
        const high=Math.max(4,crown-(i<x-6?2:1));
        const bottom=58.35-Math.abs(i-x-5.5)*.65;
        if(j>=20&&(i<left||i>right)&&j<51)continue;
        if(j<20&&j<high)continue;
        if(j>=43&&j>bottom)continue;
        if(j<20&&(i<left+Math.min(0,j-18)*.2||i>right))continue;
        const groove=(i-seam)/6;
        const z=Math.sqrt(Math.max(0,1-u*u-v*v));
        const lit=.7*z-.22*u-.36*v-.21*Math.exp(-groove*groove)*Math.max(0,(45-j)/32);
        let color=lit<-.14?"M":lit<.05?"E":lit<.29?"R":lit<.53?"P":lit<.73?"I":"F";
        if(j<high+1.5&&j<20)color="E";
        if(j>=52)color=j>bottom-2?"M":"E";
        dot(color,i,j);
      }
    }
    curve("R",2,x-5,11,x+9,16,x+11,28,x+9,39);
    curve("P",2,x-7,10,x+5,15,x+7,23);
    curve("F",3,x+4,14,x+10,10,x+16,19);
    curve("R",1,x-5,10,x+9,16,x+11,28,x+9,39);
    curve("W",4,x-20+dx,27+dy,x-18+dx,17+dy,x-11+dx,15+dy);
    oval("W",x-19+dx,32+dy,1.7,1.45);
    curve("I",2,x+16+dx,16+dy,x+20+dx,19+dy,x+21+dx,23+dy);
    curve("P",2,x+21,33,x+20,39,x+15,41);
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
return peach_iso;
},
function(){
const cherry_iso = (() => {
  // さくらんぼ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#740f34", E: "#bb0836", R: "#f1193b",
    P: "#ff5a5d", H: "#733828", O: "#ca7026", F: "#ffd6ac", V: "#1e4329",
    N: "#2f8335", U: "#5aab33", L: "#a7d53b"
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
    const sway=.175*Math.sin(a);
    const x=31+Math.round(-38*Math.sin(sway)),y=42+Math.round(38*(Math.cos(sway)-1));
    // くぼみのある一粒。下半分は照り返しが回り込む
    ball("MMEEERRRP",x,y,21.35,19.75,.08);
    ball("EERRRRP",x-6,y-5,14.7,13.5,.17);
    ball("EERRRRP",x+6,y-6,14.45,13.95,.21);
    poly("R",x-13,y-7,x+14,y-8,x+16,y-1,x+13,y+6,x+3,y+11,x-7,y+9,x-14,y+5);
    curve("E",2,x-14,y+6,x-4,y+14,x+8,y+9);
    curve("P",2,x+11,y+7,x+16,y+4,x+17,y);
    oval("M",x,y-8,6.5,3.35,-.25);
    arc("E",1,x,y-8,7,4,.1,2.9,-.25);
    oval("F",x-11,y-7,5.5,3.45,-.55);
    oval("W",x-11,y-7,4.8,3,-.55);
    oval("F",x-15,y,1.75,2.1);
    curve("P",3,x+4,y-15,x+10,y-15,x+13,y-11);
    line("F",2,x+6,y-15,x+9,y-14);
    // 軸先を固定して弧を変える
    const k=35+Math.round((x-31)*.52);
    curve("V",5,29,3,k,9,k,22,x,y-9);
    curve("N",3,29,3,k,9,k,22,x,y-9);
    curve("L",1,28,4,k-1,10,k-1,22,x-1,y-11);
    oval("H",29,3,3.45,2.5,.21);
    oval("O",29,2,2.65,1.3,.21);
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
return cherry_iso;
},
function(){
const melon_iso = (() => {
  // メロン　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#b7dc6d", I: "#dbec94", F: "#faffbd",
    V: "#23512a", N: "#3c823a", U: "#77aa49", L: "#9ccc5b", X: "#9fbd60"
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
  function draw(t,a) {
    const wind=Math.sin(a);
    const band=t>=5&&t<38?26+2*(t-5):-100;
    ball("VNUULY",32,36,25.3,24.7);
    // 糸のような網目。縁へ回り込むにつれて間隔を細くする
    for(let y=12;y<=60;y++)for(let x=7;x<=57;x++){
      const u=(x-32)/25.35,v=(y-36)/24.75;
      const d=u*u+v*v;
      if(d>=.935)continue;
      const z=Math.sqrt(1-d);
      const p=25*Math.asin(u)+1.8*Math.sin(v*7+u*3),q=24*Math.asin(v)-3*z+.8*Math.sin(8*u);
      const mesh=Math.min(Math.abs(Math.sin((p+.75*q)*.31)),Math.abs(Math.sin((p-.85*q)*.3)));
      const light=.53*z-.32*u-.43*v;
      let color=light>.55?"F":light>.24?"I":light>0?"X":"U";
      if(mesh<.21-d*.05){
        if(Math.abs(x+y-band)<=2&&light>0)color="W";
        dot(color,x,y);
      }
    }
    arc("N",1,31,22,7.3,3.2,.13,3);
    oval("V",31,19,5.6,3.1,-.15);
    // 付け根は固定し、切り口の見えるつるを揺らす
    const x=31+Math.round(2.25*wind);
    tube("VNUUL",31,19,3.1,x,11,3.25);
    tube("VNUUL",x-13,13,3.25,x,11,3.5,x+13,5,3.35);
    line("I",1,x-11,11,x-2,10,x+7,6);
    oval("V",x+13,5,2.4,3.5,.13);
    oval("I",x+13.5,5,1.7,2.5,.15);
    line("L",1,x-2,12,30,18);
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
return melon_iso;
},
function(){
const kiwifruit_iso = (() => {
  // キウイフルーツ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#713222", J: "#995126",
    O: "#c58139", T: "#daa355", Y: "#d3e541", I: "#edf58f", F: "#fffeca",
    N: "#498219", U: "#75b31a", L: "#add62d"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const x=32,y=28;
    function point(r,k){const u=r*Math.cos(k);return [x+u,y+r*.626*Math.sin(k)+.14*u];}
    // 皮の厚み。薄茶色の手前の縁と濃い断面の境
    disk("O","H",x,y,29.8,18.6,9,.14);
    for(let i=-29;i<=29;i++){
      const v=y+Math.sqrt(1-(i/29.8)**2)*18.6+i*.14;
      const c=i< -19?"J":i< -4?"T":i<15?"O":"J";
      line(c,1,x+i,v,x+i,v+7);
      if((i+32)%7===0||i===14||i===-8){
        dot(c==="J"?"H":"J",x+i,v+3+(i%3));
        dot(c==="T"?"O":"T",x+i+1,v+2+(i%3));
      }
    }
    oval("T",x,y,29.5,18.4,.14);
    oval("N",x,y,27.6,17.15,.14);
    oval("U",x,y,26.4,16.45,.14);
    oval("L",x,y,24.7,15.35,.14);
    oval("Y",x,y,21.2,13.3,.14);
    // 果肉の筋と放射状の種
    for(let i=0;i<24;i++){
      const k=i*Math.PI/12+.08;
      line(i%3?"I":"F",1,...point(6,k),...point(20+i%3,k));
      line("L",1,...point(13,k+.13),...point(23,k+.13));
    }
    oval("I",x,y,10.4,6.6,.14);
    oval("F",x,y,8.6,5.55,.14);
    oval("W",x-1,y-1,5.45,3.3,.14);
    for(let i=0;i<18;i++){
      const k=i*Math.PI/9+.04,r=13.5+(i%3);
      line("D",2,...point(r-1,k),...point(r+1.5,k));
      line("K",1,...point(r,k),...point(r+1.5,k));
    }
    arc("I",1,x,y,25.5,15.7,3.35,4.5,.14);
    if(t<36)for(let i=0;i<8;i++){
      if(i>t||t-i>=30)continue;
      const [u,v]=point(21,(t-i)*.146-3.2);
      if(i>4)dot("F",u,v);
      else oval(i<3?"W":"F",Math.round(u),Math.round(v),1.1);
    }
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    draw(t, 2*Math.PI*t/52);
    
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
return kiwifruit_iso;
},
function(){
const onion_iso = (() => {
  // 玉ねぎ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#702e1b", J: "#9f471c", O: "#c56925",
    T: "#e18c35", G: "#ffb952", I: "#ffda83", F: "#fff0ba"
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
    const flutter=.14*Math.sin(a)+.065*Math.sin(3*a);
    // 短い根、ふくらみながら重なる黄褐色の皮
    for(const [x,y] of [[25,60],[32,62],[39,59],[35,60]]){
      line("H",3,31,54,x,y);
      line("O",1,31,54,x,y-1);
    }
    ball("HJOOTGGI",32,36,24.65,21.85,.08);
    poly("O",10,27,17,19,23,15,25,10,33,10,39,16,47,21,52,29,53,37,48,47,38,54,36,54);
    poly("T",12,29,21,18,26,11,32,11,44,21,48,32,47,41,41,49,35,53,22,51,14,43);
    poly("G",17,29,24,20,27,13,32,13,39,22,44,35,40,46,33,52,25,49,19,43);
    poly("I",19,33,23,24,28,16,31,15,36,23,38,36,35,43,29,47,23,44);
    curve("J",1,24,14,8,27,4,42,26,53);
    curve("O",2,25,15,10,30,13,46,27,52);
    curve("T",1,27,18,13,36,23,48,31,52);
    curve("O",2,32,13,45,28,38,48,33,54);
    curve("G",1,33,15,42,26,38,42,34,50);
    curve("J",1,34,14,57,28,49,46,39,52);
    curve("T",1,36,16,53,32,48,42,45,46);
    curve("F",3,25,21,18,30,19,37);
    line("W",1,17,31,18,28,21,25);
    // 枯れた先端だけをひらつかせる
    function skin(...p){
      return p.map((v,i)=>i%2?v:v+Math.round(Math.max(0,16-p[i+1])*flutter));
    }
    rim("O","H",...skin(25,16,23,8,20,2,27,5,32,4,36,1,33,10,35,16));
    poly("G",...skin(22,4,27,6,31,15,27,17));
    line("I",2,...skin(24,7,28,12,28,15));
    line("J",2,...skin(32,6,31,9,33,14));
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    draw(t, 2*Math.PI*t/52);
    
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
return onion_iso;
},
function(){
const cabbage_iso = (() => {
  // キャベツ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 6, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d0f087", F: "#f5ffba", V: "#16472c", N: "#2f8637",
    U: "#69b844", L: "#9bda5e"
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
    const open=.5-.5*Math.cos(a);
    // 芯を包む明るい葉
    ball("VNUULLY",32,30,25.35,24.6,.05);
    rim("U","N",9,26,14,17,20,11,32,7,41,9,51,16,52,22,45,25,36,20,27,19,19,26);
    poly("L",11,25,16,17,26,11,34,8,32,13,39,14,45,18,38,17,35,19,25,16,20,21);
    poly("Y",14,23,19,16,26,12,33,10,27,15,23,14,19,20);
    curve("F",1,20,17,25,12,32,11);
    poly("N",16,25,25,18,30,22,35,21,41,16,51,23,40,36,27,39);
    poly("L",19,25,25,20,32,25,40,18,48,23,38,35,29,39);
    poly("Y",25,29,34,24,39,22,43,24,36,32,30,35);
    line("U",2,24,30,32,28,36,29);
    line("F",1,30,35,34,29,40,26);
    function outer(right){
      function pts(...p){
        const w=right ? .095 : -.08,h=Math.round((right?1.5:1.2)*open);
        return p.map((v,i)=>i%2?v+h:v+Math.round((52-p[i+1])*w*open));
      }
      if(right){
        rim("N","V",...pts(32,54,29,38,35,32,42,28,44,23,51,20,53,15,59,21,58,28,60,33,57,40,52,44,47,51,40,54));
        poly("U",...pts(31,41,36,34,44,29,46,24,52,22,54,18,57,24,55,29,57,33,52,40,47,42,42,48,36,50));
        poly("L",...pts(34,42,35,36,45,29,48,25,51,25,47,32,40,37));
        curve("Y",2,...pts(36,51,47,39,50,33,53,24));
        line("L",2,...pts(43,42,47,39,52,38));
        line("L",1,...pts(46,37,44,34,45,30));
      }else{
        rim("N","V",...pts(36,55,23,54,14,49,11,44,6,42,5,36,8,31,6,24,10,19,17,24,22,23,30,29,31,36,37,40,36,48,41,52));
        poly("U",...pts(9,36,12,33,9,26,11,22,17,26,22,25,28,30,29,36,35,41,34,49,38,52,30,53,18,46,16,41));
        poly("L",...pts(10,25,17,28,20,26,26,29,29,38,32,40,33,46,25,41,17,37,11,33));
        curve("Y",3,...pts(37,53,27,42,21,35,13,28));
        curve("F",1,...pts(35,51,22,39,15,30));
        line("L",2,...pts(27,43,20,42,14,38));
        line("Y",1,...pts(23,37,23,32,21,29));
        line("L",1,...pts(30,47,24,47,20,45));
      }
    }
    outer(true);outer(false);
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
return cabbage_iso;
},
function(){
const cucumber_iso = (() => {
  // きゅうり　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#afe756", F: "#deff92", V: "#073720", N: "#086134",
    U: "#15913c", L: "#56c335"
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
  function draw(t,a) {
    const wind=Math.sin(a),roll=Math.round(.75*wind),lag=1+Math.round(.62*Math.sin(a-1));
    function axis(...p){
      const q=[];
      for(let i=0;i<p.length;i+=3){
        q.push(p[i]+Math.round((31-p[i+1])*.055*wind),p[i+1],p[i+2]);
      }
      return q;
    }
    tube("VNNUL",...axis(49,21,3,58,15,2.5,60,12,2.4));
    const tip=Math.round(wind);
    line("L",1,52+tip,19,59+tip,12);
    // 湾曲する実の奥の稜線と陰
    tube("VVNNNUUUL",...axis(11,48,8.5,17,39,9.3,25,31,9.5,36,24,10,46,21,10,49,21,8.4));
    curve("N",2,7-tip,51,14,36,32,23,49+tip,20);
    curve("U",2,12-tip,54,18,43,38,31,50+tip,27);
    curve("V",1,21,46,31,36,46,31,50+tip,29);
    curve("L",1,6-tip,43,15,30,28,20,41+tip,16);
    for(const [x,y] of [[7,49],[12,37],[17,48],[21,37],[21,29],[26,40],[29,33],[32,20],[37,29],[41,17],[43,25],[48,19],[51,24]]){
      const u=x+Math.round((31-y)*.055*wind);
      rect(y<26?"N":"V",u,y,2,1);
      dot("L",u,y-1);
    }
    curve("Y",2,10+roll-tip,41+lag,17+roll,30+lag,30+roll,22+lag,41+roll+tip,18+lag);
    curve("F",1,16+roll,33+lag,22+roll,27+lag,31+roll,22+lag);
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    draw(t, 2*Math.PI*t/52);
    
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
return cucumber_iso;
},
function(){
const daikon_iso = (() => {
  // 大根　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 15;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#6f7784", A: "#9ab6c1", C: "#daebe1", W: "#fffef4",
    Y: "#cef78b", F: "#f3ffcc", V: "#13422f", N: "#297c33", U: "#4ab033",
    L: "#93d64a"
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
    const left=Math.round(2.3*Math.sin(a)),top=Math.round(2.35*Math.sin(a-1.2));
    const right=Math.round(2.5*Math.sin(a-2.3)),rise=Math.round(Math.cos(a));
    // 重なって束になる短い葉。根元は動かさない
    function leaf(dx,dy,c,...p){
      const q=p.map((v,i)=>i%2?v+Math.round((26-v)*dy/10):v+Math.round((26-p[i+1])*dx/17));
      poly(c,...q);
    }
    leaf(right,0,"V",17,24,18,9,23,8,21,4,26,3,34,8,32,12,35,13,28,24);
    leaf(right,0,"N",21,19,20,11,24,10,24,5,31,9,29,13,32,14,27,19);
    leaf(right,0,"U",25,22,25,7,29,9,27,18);
    leaf(left,rise,"V",20,30,8,30,1,25,3,23,2,19,10,17,20,21);
    leaf(left,rise,"N",19,28,9,28,4,25,5,20,10,19,19,23);
    leaf(left,rise,"U",19,26,8,24,4,21,11,20,16,22);
    leaf(left,rise,"L",18,25,10,23,8,21,12,21);
    leaf(top,0,"V",17,25,11,16,5,13,5,8,9,5,14,8,17,4,23,8,21,12,24,16,24,24);
    leaf(top,0,"U",17,23,11,14,7,12,7,9,10,8,14,11,17,7,21,10,19,13,22,18,22,22);
    leaf(top,0,"L",17,22,14,15,9,9,15,13,16,10,22,20);
    leaf(top,0,"Y",18,21,13,13,17,15,21,21);
    // 白い根は先端へ向かって薄く反る
    tube("BAACCWWW",25,26,12.5,33,31,13.35,43,38,10,51,44,5.6,58,48,2.55,62,48,1.05);
    tube("ULYYYFF",23,24,10.65,27,26,11.7);
    poly("W",21,39,26,32,37,23,42,26,47,33,51,40,45,41,34,41);
    curve("F",3,20,34,24,25,34,21);
    curve("Y",2,20,34,24,28,30,25);
    line("C",1,31,40,34,37,35,37);
    line("A",1,37,44,39,42);
    line("C",1,45,35,47,34);
    line("C",1,45,45,47,43);
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    draw(t, 2*Math.PI*t/52);
    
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
return daikon_iso;
},
function(){
const eggplant_iso = (() => {
  // なす　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21132e", W: "#f8efff", a: "#281459", f: "#321443", g: "#4b2297",
    h: "#7440d7", i: "#b68fff"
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
  function draw(t,a) {
    const sway=Math.sin(a),shine=Math.round(1.65*Math.cos(a));
    const drift=y=>Math.round((10-y)*.059*sway);
    function coords(...p){return p.map((v,i)=>i%2?v:v+drift(p[i+1]));}
    function stalk(...p){return p.map((v,i)=>i%3?v:v+drift(p[i+1]));}
    // 曲がった細い首から丸い果実へ
    tube("faagggghh",...stalk(20,21,10.55,25,26,12.45,31,32,14.5,39,38,17,43,40,17.6));
    curve("g",2,...coords(26,44,34,54,47,56,54,49));
    curve("a",2,...coords(16,25,14,35,22,42,32,47));
    curve("h",3,...coords(26,21,34,25,46,26,54,37));
    curve("i",4,...coords(28,24+shine,37,30+shine,48,29+shine,52,38+shine));
    curve("W",2,...coords(31,25+shine,37,29+shine,46,30+shine));
    oval("i",...coords(54,42+shine),1.55,2.25);
    // へたと先端の切り口
    rim("a","f",...coords(8,21,12,15,9,11,4,9,2,10,3,5,8,4,16,8,18,12,23,10,32,13,34,18,24,17,28,25,21,23,16,19,14,30,10,28));
    poly("g",...coords(9,21,14,14,12,10,6,7,4,7,7,5,15,9,18,14,23,12,30,14,22,15,24,21,16,17,12,23,11,27));
    line("h",2,...coords(11,20,15,15,19,14,25,14));
    line("h",1,...coords(5,6,9,6,14,9));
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
return eggplant_iso;
}
]);
