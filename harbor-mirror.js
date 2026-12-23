// Planar reflection about y=-2. Clip everything below the harbor surface.
export function mirror(T,mesh,sceneRoot){
 let target,cam,busy=false;
 const sampler={value:null},ready={value:0},mat=mesh.material,prior=mat.onBeforeCompile;
 mat.onBeforeCompile=function(s,r){
 prior.call(this,s,r);s.uniforms.mirrorTex=sampler;s.uniforms.liveMirror=ready;
 s.vertexShader='varying vec4 mirrorClip;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmirrorClip=gl_Position;');
 s.fragmentShader='uniform sampler2D mirrorTex;uniform float liveMirror;varying vec4 mirrorClip;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 xy=mirrorClip.xy/mirrorClip.w*.5+.5;
 xy.x=1.-xy.x;
 vec2 delta=vec2((swash-.5)*.014,(noise-.5)*.073);
 vec3 sheen=texture2D(mirrorTex,xy+delta).rgb*.56+texture2D(mirrorTex,xy+delta*.62).rgb*.29+texture2D(mirrorTex,xy+delta*1.3).rgb*.15;
 float fresnel=pow(1.-clamp(reflected.y,0.,1.),2.);
 outgoingLight=mix(outgoingLight,vec3(.002,.012,.039)+sheen*vec3(.91,.96,1.1)*(.45+.46*fresnel)*(.64+.8*fine)+moonshine*vec3(.25,.39,.56)*smoothstep(.59,.86,noise),liveMirror);
 #include <opaque_fragment>`)
 };
 mat.customProgramCacheKey=()=>'harbor-reflection-2';
 mesh.onBeforeRender=(renderer,scene,camera)=>{
 if(busy||!camera.isPerspectiveCamera||camera.position.y< -1.9)return;
 if(!target){
 let source;scene.traverse(b=>{if(b.isDirectionalLight&&b.shadow?.map)source=b.shadow.map});
 if(!source)return;
 target=new source.constructor(896,504);cam=camera.clone();sampler.value=target.texture;
 mat.addEventListener('dispose',()=>target.dispose())
 }
 const pos=camera.position,aim=camera.getWorldDirection(new T.Vec()),up=new T.Vec(0,1,0).applyQuaternion(camera.quaternion);
 cam.position.set(pos.x,-4-pos.y,pos.z);aim.y*=-1;up.y*=-1;cam.up.copy(up);cam.lookAt(aim.add(cam.position));cam.updateMatrixWorld();
 cam.projectionMatrix.copy(camera.projectionMatrix);
 const e=cam.matrixWorld.elements,P=cam.projectionMatrix.elements;
 const a=e[1],b=e[5],c=e[9],d=e[13]+2;
 const k=2/(a*(Math.sign(a)+P[8])/P[0]+b*(Math.sign(b)+P[9])/P[5]-c+d*(1+P[10])/P[14]);
 P[2]=a*k;P[6]=b*k;P[10]=c*k+1;P[14]=d*k;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 const last=renderer.getRenderTarget(),sh=renderer.shadowMap.autoUpdate;
 busy=true;mesh.visible=false;renderer.shadowMap.autoUpdate=false;
 try{renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam);ready.value=1;sceneRoot.userData.harborMirror=true}
 finally{renderer.setRenderTarget(last);mesh.visible=true;renderer.shadowMap.autoUpdate=sh;busy=false}
 };
}
