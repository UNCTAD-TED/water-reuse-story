// One world, measured along the vessel axis. Camera travel and assembly share the scroll clock.
const installation=(()=>{
 const canvas=document.querySelector('#installation'),c=canvas.getContext('2d');
 const photo=new Image();photo.src='membrane-hall.webp';
 let last=0;
 const cap=v=>Math.min(1,Math.max(0,v));
 const ease=(p,a,b)=>{const u=cap((p-a)/(b-a));return u*u*(3-2*u)};
 const mix=(a,b,u)=>a+(b-a)*u;
 function draw(p){
  last=p;const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||!h)return;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);c.fillStyle='#0c3157';c.fillRect(0,0,w,h);
  const small=w<720,travel=ease(p,.51,1),turn=ease(p,.30,.64);
  const camera=[mix(6.7,0,turn),mix(2.1,0,turn),mix(-8,8.1,travel)];
  const target=[0,0,mix(1.25,11,travel)],diff=target.map((v,i)=>v-camera[i]);
  const norm=a=>{const n=Math.hypot(...a);return a.map(v=>v/n)};
  const forward=norm(diff),right=norm([forward[2],0,-forward[0]]);
  const up=[forward[1]*right[2],forward[2]*right[0]-forward[0]*right[2],-forward[1]*right[0]];
  const lens=Math.min(w*(small?.88:.78),h*(small?.82:1.2)),cx=mix(w*(small?.50:.69),w*.5,ease(p,.73,1)),cy=mix(h*(small?.37:.45),h*.45,travel);
  function project(v){const a=v.map((n,i)=>n-camera[i]);const dot=b=>a.reduce((s,n,i)=>s+n*b[i],0);const z=dot(forward);if(z<.08)return null;return [cx+lens*dot(right)/z,cy-lens*dot(up)/z]}
  function path(points,color,width=1,fill=false){
    const vs=points.map(project);if(vs.some(v=>!v))return;
    c.beginPath();vs.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function ring(z,r,off=0,n=80){return Array.from({length:n+1},(_,i)=>[r*Math.cos(i*2*Math.PI/n),off+r*Math.sin(i*2*Math.PI/n),z])}
  // A photographic plane remains at the far end. Moving through the last ring enlarges it optically.
  if(p>.51&&photo.complete&&photo.naturalWidth){
    const open=ease(p,.51,.69);const q=project([0,0,10]);const edge=project([1,0,10]);if(q&&edge){
      const scale=Math.abs(edge[0]-q[0]),pw=scale*4.4,ph=pw*photo.naturalHeight/photo.naturalWidth;
      const radius=(.12+2.4*open)*scale*open;
      c.save();c.beginPath();c.arc(q[0],q[1],radius,0,7);c.clip();c.drawImage(photo,q[0]-pw/2,q[1]-ph*.45,pw,ph);c.restore();
    }
  }
  // Floor rails stay still in world space and give the forward movement a scale.
  for(const x of [-2.4,2.4])for(let z=-2;z<10;z+=.5)path([[x,-1.6,z],[x,-1.6,z+.5]],'#446685',.85);
  const seat=ease(p,.12,.45),start=mix(3.5,-1.80,seat),end=start+2.9;
  const shell='#a4cce5',rim='#bcdcf2';
  // Draw successively nearer planes; the foremost rings pass beyond the camera.
  for(const z of [8.2,6.8,5.35])path(ring(z,1.4),shell,1.1);
  for(const x of [-1,1])path([[x,-1,5.35],[x,-1.6,5.35],[x,-1.6,8.2]],shell,1.0);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;path([[1.4*Math.cos(a),1.4*Math.sin(a),5.35],[1.4*Math.cos(a),1.4*Math.sin(a),8.2]],'#6391b3',.9)}
  // A cutaway leaves the cartridge visible inside the fixed pressure shell.
  for(let j=0;j<16;j++){const a=Math.PI*(.92+j/16),b=a+Math.PI/16;
    const v=(u,z)=>[1.4*Math.cos(u),1.4*Math.sin(u),z];
    path([v(a,-1.9),v(a,1),v(b,1),v(b,-1.9)],'rgba(103,166,208,0.30)',1,true);
  }
  // The feed line enters on the underside near the front flange.
  const feed=[[3.9,-1.58,-1.32],[1.4,-1.58,-1.32],[.68,-1.52,-1.32],[.4,-1.29,-1.32]];
  path(feed,'#539bcc',9);path(feed,'#bfdef3',1.5);
  for(const z of [-1.42,.55]){
    path([[-1,-.96,z],[-1.12,-1.62,z],[1.12,-1.62,z],[1,-.96,z]],'#709cbb',2);
  }
  // Pleated cartridge: its folds converge on the same two circular end plates.
  const insert=ease(p,.04,.26);
  if(insert>0){
    const r=.91*insert;for(let j=0;j<28;j++){const a=j/28*2*Math.PI;path([[r*Math.cos(a),r*Math.sin(a),start],[r*Math.cos(a),r*Math.sin(a),end]],j%2?'#9bcfea':'#4f9aca',1)}
    path(ring(end,r),'#f1ab71',2);path(ring(start,r),'#ffc188',2.3);
    const spiral=[];for(let j=0;j<=170;j++){const a=j/170*6*Math.PI,rr=.13+r*.8*j/170;spiral.push([rr*Math.cos(a),rr*Math.sin(a),start-.015])}path(spiral,'#e9a972',1.15)
  }
  for(const z of [1.0,-.3,-1.9])path(ring(z,1.4),rim,z<0?2:1.2);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;path([[1.4*Math.cos(a),1.4*Math.sin(a),-1.9],[1.4*Math.cos(a),1.4*Math.sin(a),1]],shell,1)}
  if(p<.5){const z=-2.12;path(ring(z,1.54),'#75bde7',1.4);for(let k=0;k<10;k++){const a=k*Math.PI/5;const pt=project([1.46*Math.cos(a),1.46*Math.sin(a),z]);if(pt){c.beginPath();c.arc(...pt,2.2,0,7);c.fillStyle='#c7e6fa';c.fill()}}}
 }
 photo.onload=()=>draw(last);
 return draw;
})();
