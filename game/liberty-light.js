export function harborSky(T){
 const m=new T.Basic({side:T.back,depthWrite:false,fog:false});
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 ray;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nray=position;');
 s.fragmentShader=`
 varying vec3 ray;
 float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float cloudNoise(vec2 p){
 vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash21(a),hash21(a+vec2(1,0)),u.x),mix(hash21(a+vec2(0,1)),hash21(a+vec2(1)),u.x),u.y);}
 float air(vec2 p){return .48*cloudNoise(p)+.26*cloudNoise(p*2.13)+.15*cloudNoise(p*4.7)+.08*cloudNoise(p*9.89)+.03*cloudNoise(p*26.);}
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 dir=normalize(ray);
 vec3 luna=normalize(vec3(-.485,.325,-1.));
 vec3 eyeRay=mat3(viewMatrix)*dir;
 vec3 eyeMoon=mat3(viewMatrix)*luna;
 float r=length(dir-luna),alt=max(.0,dir.y);
 if(eyeMoon.z<-.22)r=length(eyeRay.xy/eyeRay.z-eyeMoon.xy/eyeMoon.z)*.89;
 vec3 dusk=mix(vec3(.84,.242,.128),vec3(.064,.042,.161),smoothstep(.00,.21,alt));
 dusk=mix(dusk,vec3(.001,.003,.021),smoothstep(.16,.6,alt));
 vec2 skyUV=dir.xz/(alt+.18);
 float streaks=air(skyUV*2.6);
 float wisps=air(skyUV*vec2(4.,7.)+streaks*.97);
 dusk+=smoothstep(.42,.737,streaks+.33*(wisps-.46))*(.52+exp(-r*3.))*mix(vec3(1.09,.415,.174),vec3(.127,.178,.38),smoothstep(.052,.38,alt));
 dusk+=smoothstep(.53,.72,wisps)*.10*vec3(1.,.49,.47);
 vec2 stars=dir.xz/(alt+.72)*420.;
 float illumination=hash21(floor(stars));
 dusk+=step(.993,illumination)*smoothstep(.04,.29,alt)*(1.-smoothstep(.04,.29,length(fract(stars)-.5)))*vec3(.58,.7,1.);
 dusk+=vec3(.23,.52,1.)*(.31*exp(-6.*r)+.54*exp(-max(0.,r-.055)*46.));
 vec2 q=(dir.xy-luna.xy)*17.;
 float maria=air(q*3.+vec2(21.,17.))+.14*air(q*16.);
 float lunar=.59+.52*smoothstep(.36,.71,maria)+.11*cloudNoise(q*72.);
 dusk=mix(dusk,vec3(.93,.984,1.)*lunar,1.-smoothstep(.056,.0577,r));
 outgoingLight=dusk;
 #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>'liberty-night-sky1';return m
}
export function boulevard(pavement,t){
 const prior=pavement.onBeforeCompile,key=pavement.customProgramCacheKey();
 pavement.onBeforeCompile=function(s,r){
 prior.call(this,s,r);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 // Longitudinal light stations are locked to the lamp rows on both banks.
 vec2 coords=vMapUv;
 float crossRoad=(coords.x-.5)*27.5;
 float station=coords.y*${(96/Math.round(t.totalLength/31)).toFixed(8)};
 float along=(fract(station+.5)-.5)*32.69;
 float across=abs(crossRoad);
 float lightDist=length(vec2(along,(across-12.5)*.93));
 float lampPower=exp(-.009*lightDist*lightDist);
 vec3 warm=vec3(1.,.67,.32);
 vec3 cool=vec3(.36,.59,1.);
 float speck=smoothstep(.33,.76,stampedeGrit);
 float shine=pow(max(0.,1.-abs(across-9.2+1.45*(stampedeGrit-.5))*.28),3.);
 float mid=pow(max(0.,1.-abs(crossRoad+3.6)*.21),3.);
 outgoingLight*=vec3(.51,.65,1.04);
 outgoingLight+=diffuseColor.rgb*(warm*6.8*lampPower+cool*.30);
 vec2 pGrain=vec2(vMapUv.x*1.14,vMapUv.y*6.14);
 float asphaltChip=texture2D(stampedeAggregate,pGrain).r;
 outgoingLight*=.84+.37*asphaltChip;
 outgoingLight+=vec3(1.,.53,.154)*pow(asphaltChip,4.)*(.17+4.20*lampPower)*(.23+.54*shine);
 outgoingLight+=warm*shine*(.17+lampPower*1.46)*(.16+1.28*speck)+cool*mid*speck*.17;
 #include <opaque_fragment>`);
 };
 pavement.customProgramCacheKey=()=>key+'-liberty-night-4';pavement.needsUpdate=true
}

// Screen-stable wavelets break the reflected bands of harbor and pier light.
export function harborWater(material,updates){
 const tick={value:0};updates.push(time=>tick.value=time);
 material.onBeforeCompile=s=>{
 s.uniforms.waterClock=tick;
 s.vertexShader='varying vec3 basinPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbasinPoint=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=`
 varying vec3 basinPoint;
 uniform float waterClock;
 float rnd(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float rill(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 a=floor(p);return mix(mix(rnd(a),rnd(a+vec2(1,0)),u.x),mix(rnd(a+vec2(0,1)),rnd(a+vec2(1)),u.x),u.y);}
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 port=basinPoint.xz;
 float tick=waterClock*.47;
 float broad=rill(port*.15+tick*.23);
 float fine=rill(port*vec2(.6,3.)+vec2(broad,tick)+3.*broad);
 float swash=rill(port*vec2(.74,1.39)-tick+broad*2.);
 float noise=fine*.5+swash*.5;
 vec3 reflected=reflect(normalize(basinPoint-cameraPosition),vec3(0.,1.,0.));
 float bearing=atan(reflected.x,reflected.z);
 float column=bearing*26.+(noise-.5)*2.9;
 float lampId=floor(column);
 vec3 strip=mix(vec3(.23,.51,1.),vec3(1.,.56,.19),step(.48,rnd(vec2(lampId,12.))));
 float ripple=pow(max(0.,1.-abs(fract(column)-.5)*2.),4.);
 float broken=smoothstep(.35,.85,rill(vec2(lampId,reflected.y*70.+fine*6.)));
 float moonshine=pow(max(0.,dot(normalize(reflected.xz),normalize(vec2(-.485,-1.)))),78.);
 float path=1.-smoothstep(.13,.72,reflected.y);
 outgoingLight=vec3(.004,.022,.073)*(.29+noise*1.4)+vec3(.03,.103,.22)*pow(noise,4.);
 outgoingLight+=path*strip*broken*(.11+1.22*ripple)*(.13+swash)*smoothstep(.33,.69,noise);
 outgoingLight+=vec3(.46,.75,1.)*path*moonshine*smoothstep(.47,.8,noise);
 #include <opaque_fragment>`)
 };material.customProgramCacheKey=()=>'harbor-moonwater'
}
