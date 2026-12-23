import {buildStampedePavement} from './stampede-lighting.js';
import {installRoadMicrodetail} from './stampede-surface-detail.js';
export function skyArt(T,t,dome,path,scale,offset,angle=0){
 if(typeof Image==="undefined")return;
 const im=new Image(),tex=new T.Texture(im);tex.colorSpace=T.srgb;tex.wrapS=T.repeat;tex.repeat.set(2,scale);tex.offset.y=offset;
 t.finishReady=new Promise((ok,no)=>{im.onload=()=>{tex.needsUpdate=true;ok()};im.onerror=no;im.src='assets/'+path+'.png'});
 dome.rotation.y=angle;dome.material.map.dispose();dome.material.map=tex;
}
export function finishRoad(T,t,strength,tint){
 const mat=buildStampedePavement(T,t);t.motionSurface(mat,t.totalLength/Math.round(t.totalLength/31));installRoadMicrodetail(mat,mat.userData.stampedeAggregate);
 const before=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.onBeforeCompile=function(s,r){
 before.call(this,s,r);
 if(strength===4.15){
 s.vertexShader='varying vec2 deckCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n deckCoord=uv;');
 s.fragmentShader='varying vec2 deckCoord;\n'+s.fragmentShader;
 }
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 eRoad=normalize(vViewPosition);
 vec3 nRoad=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
 float fRoad=pow(1.-abs(dot(eRoad,nRoad)),4.);
 float noiseRoad=smoothstep(.27,.83,stampedeGrit);
 float bandRoad=sin(vMapUv.x*17.+vMapUv.y*.27+noiseRoad*.32);
 float sheenRoad=pow(abs(bandRoad),8.)*(.08+.82*noiseRoad);
 vec3 tRoad=vec3(${tint});
 outgoingLight=outgoingLight*vec3(.85,.85,.91)+tRoad*${strength.toFixed(3)}*fRoad*(.02+.22*sheenRoad)*(.14+smoothstep(.003,.09,reflectedLight.directDiffuse.r));
 ${strength===4.15?`float wet=pow(.5+.5*cos(23.*vMapUv.x+noiseRoad*.98+.46*sin(vMapUv.y*.54)),6.);
 outgoingLight+=vec3(.65,.29,.124)*(.26+wet)*(.09+noiseRoad)*fRoad;
 float glint=pow(max(0.,sin(vMapUv.x*14.+.66*sin(vMapUv.y*.25)+.85*stampedeGrit)),7.);
 outgoingLight=outgoingLight*.70+vec3(.87,.415,.147)*glint*(.14+noiseRoad)*(.34+.66*fRoad)+vec3(.023,.018,.025)*noiseRoad;
 float d=deckCoord.y*${(t.totalLength/Math.round(t.totalLength/31)).toFixed(6)}-1354.;
 float x=(deckCoord.x-.5)*38.;
 float span=smoothstep(-4.,0.,d)*(1.-smoothstep(130.,134.,d));
 float joist=abs(mod(d+8.,16.)-8.);
 float crossBeam=abs(abs(mod(d+8.,16.)-8.)-abs(x*.4));
 float shade=max(1.-smoothstep(1.08,1.27,joist),1.-smoothstep(.34,.62,crossBeam));
 float ripple=texture2D(stampedeAggregate,deckCoord*vec2(2.,16.)).r;
 float reflection=pow(max(0.,cos(x*.42+1.1*sin(.027*d)+.47*ripple)),6.)*smoothstep(.36,.79,ripple+noiseRoad*.25);
 outgoingLight=diffuseColor.rgb*vec3(.43,.33,.35)+vec3(.04,.017,.017)*noiseRoad;
 outgoingLight+=vec3(1.,.395,.145)*reflection*pow(ripple,2.)*2.28*(.28+.72*fRoad);
 outgoingLight*=mix(vec3(1.),vec3(.29,.33,.43),span*shade);\n`:strength===4.25?`
 float ironWet=texture2D(stampedeAggregate,vMapUv*vec2(2.1,12.)).r;
 float edge=smoothstep(.36,.93,ironWet*.72+noiseRoad*.52);
 float patchIron=texture2D(stampedeAggregate,vMapUv*vec2(.52,1.15)).r;
 edge*=smoothstep(.28,.72,patchIron+.32*sin(vMapUv.y*4.+vMapUv.x*2.));
 float shine=pow(max(0.,cos(vMapUv.x*12.+.45*noiseRoad+1.3*sin(vMapUv.y*.67))),6.);
 outgoingLight=diffuseColor.rgb*vec3(.59,.45,.47)+vec3(1.,.51,.28)*(.029+edge*(.18+shine*1.74)*(.42+fRoad));
 `:''}
 #include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=>cache+tint+strength;return mat
}
export function neonRoad(T,t){
 const m=finishRoad(T,t,.9,'1.,.14,.52'),prior=m.onBeforeCompile;
 m.onBeforeCompile=function(s,r){
 prior.call(this,s,r);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 float along=vMapUv.y;
 float across=vMapUv.x;
 float xNeon=across+.107*(noiseRoad-.5)+.018*sin(along*2.2)+.018*sin(along*17.);
 float gleam=pow(.5+.5*cos(xNeon*31.4+sin(along*.87)),9.);
 vec3 pink=vec3(1.,.004,.37),aqua=vec3(.01,.63,1.),amber=vec3(1.,.46,.049);
 vec3 neon=mix(pink,aqua,smoothstep(.22,.74,.5+.5*sin(7.45*across+along*1.59)));
 neon=mix(neon,amber,.81*smoothstep(.6,1.,sin(12.*across-along*.72)));
 float energy=.34+.66*pow(.5+.5*sin(2.74*along+across*2.),2.);
 outgoingLight=outgoingLight*vec3(.67,.65,.8)+(.07+noiseRoad)*neon*(.05+gleam*1.36)*energy*(.26+.74*fRoad);
 #include <opaque_fragment>`)
 };m.customProgramCacheKey=()=>'vegas-strip-reflection2';return m
}
