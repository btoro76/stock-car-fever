export function evergreen(T,t,trees,dx=1.41,dz=-.86,alpine=false){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=4096;
 const c=sheet.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,4096,4096);
 c.setTransform(2,0,0,2,2460,2048);
 let seed=437;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [x,z,H,broad] of trees){
   c.save();c.translate(x,z);c.rotate(Math.atan2(dz,dx));c.scale(Math.hypot(dx,dz),1);
   c.fillStyle='#182247b0';c.fillRect(0,-.22,H,.44);
   if(alpine){
 c.globalAlpha=.76;
   c.strokeStyle='#000827ef';c.lineWidth=.24;
   for(let i=0;i<29;i++){
    const t=.16+i*.028,k=(1-t)*H*.26;
    for(const d of [-1,1]){
     c.beginPath();c.moveTo(H*t,0);c.lineTo(H*(t-.06),k*d);c.stroke();
     for(let j=0;j<8;j++){
       const y=r(),xx=H*(t-y*.06);
       c.beginPath();c.moveTo(xx,k*d*y);c.lineTo(xx-.85,k*d*(y+.1));c.stroke()
     }
    }
   }
 }
 if(alpine)c.globalAlpha=.48;
   c.fillStyle=alpine?'#0d193845':'#0d193881';
   for(let n=0;n<18;n++){
     const u=.31+.65*r(),w=(broad?.27:.16)*H*(1.3-u)*(r()>.5?1:-1);
     c.strokeStyle='#172445aa';c.lineWidth=.25;c.beginPath();c.moveTo(u*H,0);c.lineTo((u-.09)*H,w);c.stroke();
     for(let j=0;j<16;j++){const a=r();c.fillRect((u-.09*a)*H-.8*r(),a*w,.47,.35)}
   }
   for(let i=0;i<34;i++){
    const f=.23+.76*r(),w=H*(broad?.33*Math.sin((f-.23)*4):.22*(1.12-f))*(.55+.55*r());
    c.beginPath();c.moveTo(H*f,0);c.lineTo(H*(f-.05),w);c.lineTo(H*(f-.048),-w);c.fill();
    for(let j=0;j<5;j++)c.fillRect(H*(f-.05*r()),(r()*2-1)*w,.68,.62)
   }
   c.restore()
 }
 const oc=new T.Texture(sheet);oc.flipY=false;oc.needsUpdate=true;
 const paving=t.group.children[0].material,prior=paving.onBeforeCompile;
 paving.onBeforeCompile=function(s,r){
   prior.call(this,s,r);s.uniforms.woods={value:oc};
   s.fragmentShader='uniform sampler2D woods;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
    float spill=texture2D(woods,(wp.xz+vec2(1230.,1024.))/2048.).r;
    float g=texture2D(stampedeAggregate,vMapUv*vec2(1.6,8.13)).r;
    outgoingLight=(outgoingLight*(1.45+.97*(g-.5))+vec3(.059,.044,.024)*g)*mix(vec3(.155,.214,.34),vec3(1.),spill);
    #include <opaque_fragment>`);
 };
}