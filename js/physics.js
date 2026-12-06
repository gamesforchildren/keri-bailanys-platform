/* Small independent 2D circle-physics worlds: gravity, wall/floor collision and token-token collision. */
(function(){
  const COLORS=["#6d8fe0","#e987ad","#e4b944"];
  class JarPhysics{
    constructor(canvas,index,onSettle){
      this.canvas=canvas;this.ctx=canvas.getContext("2d");this.index=index;this.onSettle=onSettle;
      this.tokens=[];this.width=1;this.height=1;this.dpr=Math.min(window.devicePixelRatio||1,2);
      this.gravity=1250;this.friction=.985;this.restitution=.22;this.radius=18;
      this.image=new Image();this.image.src=`assets/tokens/token-${index+1}.png`;
      this.image.onerror=()=>{this.image.src=`assets/tokens/token-${index+1}.svg`;};
      this.characterImage=new Image();this.characterImage.src=`assets/characters/character-${index+1}.png`;
      this.characterImage.onerror=()=>{this.characterImage.src=`assets/characters/character-${index+1}.svg`;};
      this.resize();this.last=0;this.frame=0;this.running=true;this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
    }
    resize(){
      const rect=this.canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
      const oldW=this.width,oldH=this.height;
      this.width=rect.width;this.height=rect.height;this.dpr=Math.min(window.devicePixelRatio||1,2);
      this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr);
      this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      const scale=Math.min(this.width/(oldW||this.width),this.height/(oldH||this.height));
      this.tokens.forEach(t=>{t.x=Math.max(this.radius,Math.min(this.width-this.radius,t.x*scale));t.y=Math.max(this.radius,Math.min(this.height-this.radius,t.y*scale));});
      this.radius=Math.max(14,Math.min(20,this.width*.105));
      this.tokens.forEach(t=>{t.x=Math.max(this.radius,Math.min(this.width-this.radius,t.x));t.y=Math.max(this.radius,Math.min(this.height-this.radius,t.y));});
    }
    addToken(){
      const r=this.radius;const x=this.width*.5+(Math.random()-.5)*this.width*.28;
      this.tokens.push({x:Math.max(r,Math.min(this.width-r,x)),y:-r*1.5,vx:(Math.random()-.5)*55,vy:30+Math.random()*25,r,angle:Math.random()*Math.PI,spin:(Math.random()-.5)*2,settled:false});
      this.onSettle?.(this.tokens.length);
    }
    restore(count){
      this.tokens=[];const r=this.radius,gap=2*r+2,cols=Math.max(2,Math.floor((this.width-2*r)/(gap)));
      for(let i=0;i<count;i++){
        const col=i%cols,row=Math.floor(i/cols),x=r+col*gap+(row%2?r:0);
        const xx=Math.max(r,Math.min(this.width-r,x));
        const yy=this.height-r-row*gap;
        this.tokens.push({x:xx,y:Math.max(r,yy),vx:0,vy:0,r,angle:Math.random()*.2,spin:0,settled:true});
      }
      // If a saved count exceeds the jar's visual capacity, keep all tokens compactly layered.
      this.draw();
    }
    loop(ts){
      if(!this.running)return;
      const dt=this.last?Math.min((ts-this.last)/1000,.025):0;this.last=ts;
      if(dt>0)this.step(dt);this.draw();requestAnimationFrame(this.loop);
    }
    step(dt){
      const r=this.radius, floor=this.height-r-5,left=r+3,right=this.width-r-3;
      for(const t of this.tokens){
        t.vy+=this.gravity*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.angle+=t.spin*dt;
        if(t.x<left){t.x=left;t.vx=Math.abs(t.vx)*this.restitution;}
        if(t.x>right){t.x=right;t.vx=-Math.abs(t.vx)*this.restitution;}
        if(t.y>floor){t.y=floor;t.vy=-Math.abs(t.vy)*this.restitution;t.vx*=this.friction;t.spin*=.8;if(Math.abs(t.vy)<35){t.vy=0;t.vx*=.92;t.spin*=.7;t.settled=true;}}
      }
      // Pairwise collision resolution. Each coin remains an individual physical object.
      for(let pass=0;pass<3;pass++){
        for(let i=0;i<this.tokens.length;i++)for(let j=i+1;j<this.tokens.length;j++){
          const a=this.tokens[i],b=this.tokens[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||.001,min=a.r+b.r;
          if(dist<min){
            const nx=dx/dist,ny=dy/dist,overlap=min-dist;
            const movableA=a.settled?0:1,movableB=b.settled?0:1,total=movableA+movableB||2;
            a.x-=nx*overlap*(movableA?movableA/total:.0);a.y-=ny*overlap*(movableA?movableA/total:.0);
            b.x+=nx*overlap*(movableB?movableB/total:.0);b.y+=ny*overlap*(movableB?movableB/total:.0);
            const rvx=b.vx-a.vx,rvy=b.vy-a.vy,along=rvx*nx+rvy*ny;
            if(along<0){const impulse=-(1+this.restitution)*along/2;if(!a.settled){a.vx-=impulse*nx;a.vy-=impulse*ny;}if(!b.settled){b.vx+=impulse*nx;b.vy+=impulse*ny;}}
            if(a.y>=floor-1&&b.y>=floor-1&&Math.abs(a.vy)+Math.abs(b.vy)<15){a.settled=true;b.settled=true;}
          }
        }
      }
      // Keep tokens inside the jar even after dense stacking or a resize.
      for(const t of this.tokens){t.x=Math.max(left,Math.min(right,t.x));t.y=Math.max(r-1,Math.min(floor,t.y));}
    }
    draw(){
      const c=this.ctx;c.clearRect(0,0,this.width,this.height);
      for(const t of this.tokens){
        c.save();c.translate(t.x,t.y);c.rotate(t.angle);
        c.shadowColor="rgba(48,69,92,.20)";c.shadowBlur=5;c.shadowOffsetY=2;
        c.beginPath();c.arc(0,0,t.r,0,Math.PI*2);c.fillStyle=COLORS[this.index];c.fill();
        c.shadowColor="transparent";c.lineWidth=2;c.strokeStyle="rgba(255,255,255,.95)";c.stroke();
        c.save();c.beginPath();c.arc(0,0,t.r-2,0,Math.PI*2);c.clip();
        const img=this.image.complete&&this.image.naturalWidth?this.image:this.characterImage;
        if(img.complete&&img.naturalWidth)c.drawImage(img,-t.r*.78,-t.r*.78,t.r*1.56,t.r*1.56);
        else{c.fillStyle="#fff";c.beginPath();c.arc(0,0,t.r*.58,0,Math.PI*2);c.fill();}
        c.restore();c.restore();
      }
    }
    stop(){this.running=false;}
  }
  window.JarPhysics=JarPhysics;
})();