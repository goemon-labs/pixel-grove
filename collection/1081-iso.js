window.pixelBatch("1081-iso",[
function(){
const dpad_iso = (() => {
  // 十字キー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#262235", B: "#3d3a55", S: "#535873", A: "#abbede",
    C: "#e3efff"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const dir=Math.floor(t/18),down=pulse(t%18,1,5,10,15);
    const cross=[-9,-24,-7,-26,7,-26,9,-24,9,-9,24,-9,26,-7,26,7,24,9,9,9,9,24,7,26,-7,26,-9,24,-9,9,-24,9,-26,7,-26,-7,-24,-9,-9,-9];
    function top(h,p,flat=false){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const u=p[i],v=p[i+1],d=flat?0:down*Math.max(0,[-v,u,v,-u][dir]-4)/22;
        q.push(32+u+v*.17+[0,-2,0,2][dir]*d,27-u*.35+v*.84+h+(dir===2?3:4)*d);
      }
      return q;
    }
    // 軸の真下の固定台と、押す方向で厚みが変わる四本の腕
    for(let h=10;h>=7;h--)poly(h===10?"D":"B",...top(h,cross,true));
    for(let h=6;h>=0;h--)poly(h>4?"K":h>1?"D":"B",...top(h,cross));
    poly("S",...top(-1,cross.map(v=>v-Math.sign(v))));
    line("A",1,...top(-1,[-25,4,-25,-7,-23,-8,-8,-8,-8,-23,-7,-25,6,-25]));
    line("C",1,...top(-1,[-24,-6,-22,-8,-14,-8]));
    line("A",1,...top(-1,[10,-8,23,-8,25,-6,25,3]));
    line("B",1,...top(-1,[8,9,8,23,6,25,-5,25]));
    line("A",1,...top(-1,[-8,10,-8,21]));
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2;
      const tip=turn(0,0,angle,0,-23,6,-13,-6,-13);
      if(dir===i&&down>.55)poly("B",...top(-1,turn(0,0,angle,-8,-9,-8,-22,-6,-25,6,-25,8,-22,8,-9)));
      poly("D",...top(-1,tip));
      poly("A",...top(-1,turn(0,0,angle,0,-21,5,-13,-5,-13)));
      line("C",1,...top(-1,turn(0,0,angle,-4,-13,4,-13)));
    }
    oval("B",32,26,8.25,7.2,-.3);
    oval("D",32,25,6.85,5.7,-.3);
    oval("B",32,26,6.65,5.45,-.3);
    arc("A",1,32,26,8,7,.5,2.3,-.3);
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
return dpad_iso;
},
function(){
const jump_iso = (() => {
  // ジャンプ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", I: "#fff49a", F: "#fff8cd"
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
    const f=pulse(t,1,4,5,8)+pulse(t,17,20,21,26);
    const jump=Math.max(0,1-((t-12)/6)**2);
    function shape(...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const x=(p[i]-31)*(1+.065*f),y=(p[i+1]-44)*(1-.14*f);
        q.push(31+x-y*.09,39+y*.73-x*.25-Math.round(5*jump));
      }
      return q;
    }
    // 独立した着地線
    const bar=[11,56,50,46,54,48,54,50,14,61,10,59];
    for(let h=3;h>=0;h--)poly(h===3?"H":h>=2?"J":h?"T":"Y",...bar.map((n,i)=>n+(i%2?h:0)));
    line("W",1,13,56,30,52);
    line("G",1,14,60,52,49);
    // 角を落とした太い矢じりと軸
    const body=[6,23,28,1,31,0,34,1,56,23,56,26,54,29,41,29,41,42,38,45,24,45,21,42,21,29,8,29,6,27];
    const coords=shape(...body);
    for(let h=6;h>=0;h--)poly(h>=5?"H":h>=3?"J":h?"O":"T",...coords.map((v,i)=>v+(i%2?h:0)));
    poly("G",...shape(7,23,28,2,32,1,35,3,55,23,54,26,40,26,39,42,23,42,22,26,9,26));
    poly("Y",...shape(7,23,29,1,32,1,53,22,36,14,29,13,15,24,9,25));
    poly("I",...shape(8,22,29,1,32,1,42,11,31,7,12,24));
    line("W",3,...shape(12,21,29,4,33,4,35,6));
    line("F",2,...shape(24,26,24,39,30,39));
    line("T",2,...shape(27,29,27,37));
    line("Y",1,...shape(34,40,38,40,38,30));
    line("O",1,...shape(41,28,53,28,55,26));
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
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
return jump_iso;
},
function(){
const healthbar_iso = (() => {
  // 体力バー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#82132f", E: "#be1332", R: "#fc3537",
    P: "#ff7666", Y: "#c8ff96", I: "#ffaf8a", V: "#0a4533", N: "#0b753c",
    U: "#0faf4a", L: "#80f36b", X: "#31d65c"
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
    const length=43-Math.round(34*pulse(t,7,26,37,59)),critical=length<15;
    // 厚い銀枠。左と下の断面を暗くして奥の溝を刻む。
    const outline=[9,26,49,6,55,6,61,9,62,13,62,21,58,28,15,49,10,49,5,46,4,41,4,33];
    for(let h=5;h>=0;h--)poly(h>3?"D":h>1?"B":"S",...outline.map((n,i)=>n+(i%2?h:-Math.round(h*.5))));
    poly("A",5,32,10,26,49,6,55,6,60,9,61,18,56,25,14,46,9,46,5,42);
    line("C",2,6,36,7,31,11,27,50,7,54,7);
    line("W",1,9,30,12,27,27,19.5);
    poly("B",8,33,12,29,52,9,56,9,59,12,59,21,56,25,15,46,11,46,8,43);
    poly("D",9,34,12,30,52,10,56,10,58,13,58,21,55,24,15,44,11,44,9,42);
    line("K",2,10,38,10,34,13,31,52,11,56,11);
    line("S",1,16,47,56,27);
    line("B",1,16,49,56,29);
    // 残量は原案と同じ43段階で表し、15未満で赤に切り替える。
    const ramp=critical?"IIPRRRRRREEM":"YLXXXXXXXUUN";
    for(let i=0;i<length;i++){
      const u=i+Math.floor(i/15),x=12+u,y=33+Math.round(-u/2),end=Math.min(i,length-1-i);
      for(let j=0;j<12;j++){
        if(end===0&&(j<2||j>9)||end===1&&(j<1||j>10))continue;
        let c=ramp[j];
        if((i>=3&&i<=14||i===16)&&j===1)c="W";
        if(i===length-1||j===11)c=critical?"M":"V";
        if(i===length-2&&j>=2&&j<=9)c=critical?"E":"N";
        if(i===length-3&&j===1)c="W";
        dot(c,x,y+j);
        if(i%15===0&&i>0)dot(c,x-1,33+Math.round((1-u)/2)+j);
      }
    }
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
return healthbar_iso;
},
function(){
const dialogue_iso = (() => {
  // 会話　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#505681", S: "#7d95be", A: "#a7c4e7", C: "#dfedff",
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
  function draw(t,a) {
    const air=pulse(t,2,10,11,20)+.6*pulse(t,20,26,27,35);
    const sway=Math.sin(a-.86),rx=25.4+Math.round(2*air),ry=17.5+Math.round(3*air)/2;
    const y=25+Math.round(3*air)/2-Math.round(2*air);
    function bubble(c,h,inset){
      const w=rx-inset,b=ry-inset;
      for(let i=Math.ceil(-w);i<=w;i++){
        const k=Math.max(0,Math.abs(i)-(w-12))/12;
        const span=b-12+12*Math.sqrt(1-k*k);
        const v=y-i*.37+h*.8;
        for(let j=Math.ceil(v-span);j<=v+span;j++)dot(c,35+i-h,j);
      }
    }
    // 本体は中を白く保ち、しっぽだけが膨らみから少し遅れて揺れる。
    const end=54+Math.round(3*sway),base=y+ry-4;
    for(let h=7;h>=0;h--){
      const c=h>5?"B":h>2?"S":h?"A":"C";
      bubble(c,h,0);
      poly(c,31-h,base-2+h,49-h,base-9+h,49-h,base+1+h,end-h,base+14+h,43-h,base+10+h);
    }
    bubble("W",0,1.45);
    poly("W",32,base-4,48,base-10,47,base+1,end-2,base+11,43,base+6);
  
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
return dialogue_iso;
},
function(){
const move_iso = (() => {
  // 移動　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
    const d=Math.round(2*pulse(t,4,12,15,23)+pulse(t,24,29,31,39));
    const project=(h,p)=>{
      const q=[];
      for(let i=0;i<p.length;i+=2)q.push(32+p[i]+.17*p[i+1],27-.34*p[i]+.85*p[i+1]+h);
      return q;
    };
    // 四本の軸はつながったまま、各先端が同時に外へ動く。
    const arrow=[-5,-5,-5,-15-d,-11,-15-d,-11,-17-d,-1,-27-d,1,-27-d,11,-17-d,11,-15-d,5,-15-d,5,-5];
    const outline=[];
    for(let i=0;i<4;i++)outline.push(...turn(0,0,i*Math.PI/2,...arrow));
    for(let h=8;h>=0;h--)poly(h>=6?"a":h?"b":"c",...project(h,outline));
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2;
      function edge(c,w,...p){line(c,w,...project(0,turn(0,0,angle,...p)));}
      if(i<2){
        edge("d",3,-9,-17-d,0,-26-d,8,-18-d);
        edge("n",2,-9,-17-d,-1,-25-d,2,-24-d);
        edge("W",1,-8,-18-d,-2,-24-d);
      }else{
        edge("d",2,9,-16-d,0,-25-d);
        edge("n",1,8,-16-d,2,-22-d);
        edge("b",1,-9,-16-d,-4,-16-d);
      }
    }
    line("d",2,...project(0,[-4,-15-d,-4,-4,-15-d,-4]));
    line("n",1,...project(0,[-5,-15-d,-5,-6,-15-d,-6]));
    line("d",2,...project(0,[-4,15+d,-4,4]));
    line("d",2,...project(0,[5,-4,15+d,-4]));
    line("b",1,...project(0,[5,14+d,5,5,14+d,5]));
    line("d",1,...project(0,[2,24+d,7,19+d]));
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
return move_iso;
},
function(){
const power_iso = (() => {
  // 電源　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", W: "#fffefd", Y: "#c8ff96", V: "#0a4533", N: "#0b753c",
    U: "#0faf4a", L: "#80f36b", X: "#31d65c"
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
  function draw(t,a) {
    const lit=t>=10&&t<44,k=Math.round(3*pulse(t,5,10,14,21));
    const start=-.96,end=4.01;
    // 切り欠きを持つ輪の上面と内外の壁
    function ring(c,h,rx,ry,r,s){
      const p=[];
      for(let j=0;j<=64;j++){
        const b=start+(end-start)*j/64,x=rx*Math.cos(b);
        p.push(34-h*.56+x,31+h+ry*Math.sin(b)-x*.26+(j===0?1:0));
      }
      for(let j=64;j>=0;j--){
        const b=start+(end-start)*j/64,x=r*Math.cos(b);
        const cut= j<11?Math.max(13,x):j>54?Math.min(-12.2,x):x;
        p.push(34-h*.56+cut,31+h+s*Math.sin(b)-cut*.26);
      }
      poly(c,...p);
    }
    for(let h=7;h>0;h--)ring(h>4?"V":"N",h,27,22.5,15.3,12.9);
    ring(lit?"U":"N",0,27,22.5,15.3,12.9);
    ring(lit?"X":"U",-1,25.9,21.6,16.1,13.5);
    arc(lit?"L":"X",5,34,30,22.6,18.6,2.89,3.97,-.26);
    arc(lit?"Y":"L",3,34,30,23,18.8,3.17,3.97,-.26);
    arc("W",2,34,30,23,18.8,3.52,3.89,-.26);
    arc(lit?"L":"X",3,34,30,23.2,19.8,-.87,-.53,-.26);
    arc(lit?"Y":"L",2,34,30,23,19.5,-.84,-.68,-.26);
    arc(lit?"L":"X",2,34,30,23.25,19.7,.5,1.25,-.26);
    arc(lit?"U":"N",1,34,31,26.6,22.1,.4,2.1,-.26);
    // 独立した丸い縦棒。押し込まれると輪が点灯する。
    for(let h=5;h>=0;h--)line(h>4?"V":h?"N":"U",11,34-h*.4,6+k+h,34-h*.4,23+k+h);
    line("X",8,34,5+k,34,22+k);
    line("L",3,32,5+k,32,19+k);
    oval("Y",33,6+k,3.75,4.5,-.3);
    oval("W",33,5+k,2.65,2.6);
    rect("Y",31,13+k,2,3);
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
return power_iso;
},
function(){
const cursor_iso = (() => {
  // 矢印カーソル　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#17223d", B: "#313a63", S: "#637eae", A: "#9fbdea",
    C: "#daeafe", W: "#fffffc"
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
    const move=pulse(t,2,11,21,34),click=pulse(t,12,15,17,21);
    const dx=Math.round(4*move-click),dy=-Math.round(3*move)+Math.round(2*click);
    function transform(h,...p){
      const q=[],f=1-.08*click;
      for(let i=0;i<p.length;i+=2)q.push(55+(p[i]-55)*f+dx-h*.72,4+(p[i+1]-4)*f+dy+h);
      return q;
    }
    const pointer=[5,27,52,3,56,3,57,6,57,48,55,50,51,49,40,40,29,56,26,57,12,50,12,47,24,32,7,31,5,30];
    // 濃紺の側面。クリック時は先端を支点に厚みも沈む。
    for(let h=5-Math.round(2*click);h>=0;h--)poly(h>3?"D":h>1?"B":"D",...transform(h,...pointer));
    poly("S",...transform(0,8,28,54,5,55,47,40,36,27,54,15,48,27,31));
    poly("A",...transform(0,9,28,54,5,54,44,39,35,27,52,16,48,28,30));
    poly("C",...transform(0,10,27,53,6,52,42,39,33,27,51,17,47,29,30));
    poly("W",...transform(0,11,27,52,7,51,39,39,31,26,49,19,46,31,29));
    line("C",2,...transform(0,25,44,50,11));
    line("A",1,...transform(0,39,33,51,43));
    line("W",2,...transform(0,12,27,49,9));
    line("S",1,...transform(2,13,50,26,56));
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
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
return cursor_iso;
},
function(){
const handpointer_iso = (() => {
  // 指カーソル　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#191934", B: "#41436b", S: "#6479aa", A: "#9cb8dd",
    C: "#daeafe", W: "#fffffb"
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
    const click=pulse(t,5,10,13,19)+.8*pulse(t,20,24,26,32);
    const y=10+Math.round(7*click),x=37+Math.round(2*click);
    // 手首と親指、閉じた三本の指。濃紺のふちを残して手の厚みを出す。
    const palm=[7,33,10,29,15,29,16,26,20,23,23,23,26,19,33,18,39,21,42,31,50,21,56,19,60,21,62,25,61,29,48,46,43,50,43,56,20,62,19,55,10,46,7,39];
    for(let h=5;h>=0;h--)poly(h>3?"D":h>1?"B":"D",...palm.map((p,i)=>i%2?p+h:p-h));
    poly("S",9,34,15,30,19,29,23,24,32,20,38,24,41,35,54,21,58,22,60,26,59,29,45,46,41,49,41,55,22,60,21,54,11,43);
    poly("C",10,34,16,31,19,30,24,25,33,21,38,25,40,37,54,22,58,22,59,27,54,34,40,48,40,54,23,58,22,53,12,43);
    poly("W",13,36,18,31,33,24,40,38,53,24,56,23,56,28,45,41,38,46,38,53,24,56,24,51,16,44);
    for(const [u,v] of [[13,34],[20,30]]){
      line("D",11,u,v,u+1,v+5);
      line("A",9,u+1,v,u+1,v+6);
      line("W",7,u+1,v-1,u+2,v+8);
    }
    line("W",8,17,40,26,45,34,42);
    line("C",2,19,39,20,35);
    line("S",1,18,39,18,34);
    line("S",1,26,34,26,28);
    // 人差し指の関節が曲がり、先の丸みを保って縮む
    line("D",13,x-1,y+2,36,29);
    line("B",12,x-1,y+1,36,28);
    line("D",12,x,y,37,29);
    line("A",10,x,y,37,29);
    line("C",9,x,y,37,31);
    line("W",7,x-1,y,36,34);
    line("W",8,36,30,36,41);
    line("C",2,40,25,40,33);
    line("D",10,28,25,29,32);
    line("A",8,28,25,29,33);
    line("W",7,28,25,29,35);
    line("S",1,24,27,24,33);
    line("C",2,25,28,25,34);
    line("W",6,24,38,32,37);
    if(click>.55)line("C",2,x-3,y+3,x+2,y+1);
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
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
return handpointer_iso;
},
function(){
const more_iso = (() => {
  // その他　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
    for(let i=0;i<3;i++){
      const f=pulse(t,2+7*i,7+7*i,8+7*i,15+7*i);
      const x=10+22*i,y=43-11*i-Math.round(5*f);
      // 濃紺の縁の中に、上を向く明るい丸い面を残す。
      oval("a",x,y,9.25,9.15,-.16);
      ball("abbccddn",x+.5,y-1,8.75,8.25,-.16);
      arc("b",1,x,y,8.5,7.8,.2,2.45,-.16);
      arc("d",1,x,y-1,7.5,6.25,.95,1.86,-.16);
      oval("n",x-2,y-4,5.15,3.45,-.36);
      oval("W",x-3,y-5,2.65,1.7,-.35);
      dot("W",x+1,y-4);
    }
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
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
return more_iso;
},
function(){
const visibility_iso = (() => {
  // 表示　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#202040", B: "#2b4073", S: "#5577ab", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#152e64", b: "#134cae", c: "#167ee7",
    d: "#3abaff", n: "#80ebff"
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
  function draw(t,a) {
    const blink=pulse(t,14,18,20,25);
    // まぶたの傾きは共通。厚みの分だけ左奥の紺の層がのぞく。
    function bounds(u){
      const r=1-(u/28)**2,v=26-.36*u;
      if(blink===1)return [v+9*r,v+14*r+1];
      return [v-1+(-19+24*blink)*r,v+1+(19-9*blink)*r];
    }
    for(let h=5;h>=1;h--){
      for(let x=-28;x<=28;x++){
        const [top,bottom]=bounds(x);
        rect(h>3?"D":"B",34+x-h,top+h,1,Math.round(bottom)-Math.round(top)+1);
      }
    }
    // 虹彩は紙面上に固定し、上下のまぶたで見える範囲だけを変える。
    for(let u=-28;u<=28;u++){
      const [lo,hi]=bounds(u),x=34+u,top=Math.round(lo),bottom=Math.round(hi);
      for(let y=top;y<=bottom;y++){
        const v=y-26+u*.36,p=y-top,q=bottom-y;
        const d=(u/14.5)**2+(v/15.3)**2;
        let c=q<6?"A":q<9||p<8?"C":"W";
        if(d<=1)c=d>.78?"a":v>9?"n":v>5?"d":v>0?"c":"b";
        if((u/9.6)**2+((v+3.5)/10.5)**2<1)c="K";
        if((u+4)**2+(v+8)**2<=16||(u-7)**2+(v-4)**2<=4.5)c="W";
        if(p<=5||q<=2)c="D";
        if(p===2&&u<3&&u>-23)c="B";
        if(p===2&&u<-8&&u>-15)c="S";
        if(!p||!q||bottom-top<4)c="K";
        if(blink===1)c=!q?"K":p===0&&u<8&&u>-22?"S":p<2?"B":"D";
        dot(c,x,y);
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
return visibility_iso;
}
]);
