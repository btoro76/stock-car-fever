// Clip at each lake level. Suppress recursive reflection passes.
let reflecting=false;
export function mirror(T,mesh,sceneRoot){
 let target,cam,busy=false;const level=mesh.position.y;
 const sampler={value:null},ready={value:0},mat=mesh.material,prior=mat.onBeforeCompile;
 mat.onBeforeCompile=function(s,r){
 prior.call(this,s,r);s.uniforms.mirrorTex=sampler;s.uniforms.liveMirror=ready;
 s.vertexShader='varying vec4 mirrorClip;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmirrorClip=gl_Position;');
 s.fragmentShader='uniform sampler2D mirrorTex;uniform float liveMirror;varying vec4 mirrorClip;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 xy=mirrorClip.xy/mirrorClip.w*.5+.5;
 xy.x=1.-xy.x;
 vec2 q=shoreUV*1.55;
 float chop=sin(q.x+sin(q.y*3.)+tide)+sin(q.y*12.+tide*2.+3.*sin(q.x*.4));
 vec2 delta=vec2(.0014,.005)*chop;
 vec3 sheen=texture2D(mirrorTex,xy+delta).rgb;
 outgoingLight=mix(mix(vec3(.003,.147,.22),vec3(.03,.68,.62),smoothstep(.51,1.02,length(shoreUV/vec2(202.,286.))))*(1.+.13*chop),sheen,(.36+.32*step(1.,${level.toFixed(2)}))*liveMirror);
  #include <opaque_fragment>`)
 };
 mat.customProgramCacheKey=()=>'glacier-reflection-'+level;
 mesh.onBeforeRender=(renderer,scene,camera)=>{
 if(busy||reflecting||!camera.isPerspectiveCamera||camera.position.y<level+.02)return;
 if(level>0&&camera.position.distanceTo(mesh.position)>325){ready.value=0;return}
 if(!target){
 let source;scene.traverse(b=>{if(b.isDirectionalLight&&b.shadow?.map)source=b.shadow.map});
 if(!source)return;
 target=new source.constructor(896,504);cam=camera.clone();sampler.value=target.texture;
 mat.addEventListener('dispose',()=>target.dispose())
 }
 const pos=camera.position,aim=camera.getWorldDirection(new T.Vec()),up=new T.Vec(0,1,0).applyQuaternion(camera.quaternion);
 cam.position.set(pos.x,2*level-pos.y,pos.z);aim.y*=-1;up.y*=-1;cam.up.copy(up);cam.lookAt(aim.add(cam.position));cam.updateMatrixWorld();
 cam.projectionMatrix.copy(camera.projectionMatrix);
 const e=cam.matrixWorld.elements,P=cam.projectionMatrix.elements;
 const a=e[1],b=e[5],c=e[9],d=e[13]-level;
 const k=2/(a*(Math.sign(a)+P[8])/P[0]+b*(Math.sign(b)+P[9])/P[5]-c+d*(1+P[10])/P[14]);
 P[2]=a*k;P[6]=b*k;P[10]=c*k+1;P[14]=d*k;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 const last=renderer.getRenderTarget(),sh=renderer.shadowMap.autoUpdate;
 reflecting=true;busy=true;mesh.visible=false;renderer.shadowMap.autoUpdate=false;
 try{renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam);ready.value=1;sceneRoot.userData.harborMirror=true}
 finally{renderer.setRenderTarget(last);mesh.visible=true;renderer.shadowMap.autoUpdate=sh;busy=false;reflecting=false}
 };
}
