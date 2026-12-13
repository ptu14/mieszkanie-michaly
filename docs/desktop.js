import{A as qe,Aa as Ni,B as q,Ba as Ui,C as L,Ca as Oi,D as ai,Da as Li,E as At,Ea as zi,F as X,G as Y,Ga as Fi,H as ni,J as ne,K as Xe,L as ri,M as Nt,O as li,P as ci,R as I,S as Ye,T as di,X as fi,Y as hi,a as Wt,aa as V,b as Ht,ba as j,c as qt,ca as ui,d as B,da as Ut,e as Xt,ea as pi,f as Ee,fa as mi,g as De,ga as vi,h as Et,ha as gi,i as Dt,ia as xi,ja as Mi,k as Yt,ka as Si,l as Kt,la as wi,m as Qt,ma as Pi,n as Zt,na as Ti,o as $t,oa as _i,p as Jt,pa as yi,q as He,qa as bi,r as de,ra as Re,s as Rt,sa as Ci,t as ei,ta as Ei,u as H,ua as Di,v as ti,w as ii,x as si,ya as Ri,z as oi,za as Ai}from"./shared.js";function ki(s,e,t){let i=d=>document.getElementById(d),o=i("appliance"),a=i("show-appliance"),r=i("appliance-toggle"),n=i("appliance-state"),h=s.root.getObjectByName("Thermomix_Front"),l=s.root.getObjectByName("Thermomix_Taca"),p=e.clone();function g(){o.open&&(e.aspect=innerWidth/innerHeight,e.fov=Math.max(52,360/Math.PI*Math.atan(.46/e.aspect)),e.updateProjectionMatrix())}function M(){if(!o.open)return;let d=h.userData.target,x=h.userData.progress,S=l.userData.progress,C=d?x<1?"Otwieranie frontu":S<1?"Wysuwanie podstawki":"Na blacie":S>0?"Wsuwanie podstawki":x>0?"Zamykanie frontu":"Schowany w szafce",T=d?"Schowaj":"Wysu\u0144";n.textContent!==C&&(n.textContent=C),r.textContent!==T&&(r.textContent=T)}function m(){a.disabled||(p.copy(e),t.hidden=!0,e.position.set(28.97,1.36,-4.11),e.lookAt(29.88,1.01,-3.32),o.showModal(),g(),M())}return a.disabled=!h||!l,a.onclick=m,r.onclick=()=>{s.toggleDoor({kind:"cabinet",ref:h}),M()},o.onkeydown=d=>{d.code==="KeyE"&&!d.repeat&&r.click()},i("appliance-close").onclick=()=>o.close(),o.onclose=()=>{e.copy(p),e.aspect=innerWidth/innerHeight,e.updateProjectionMatrix(),t.hidden=!1,a.focus({preventScroll:!0})},{show:m,update:M,resize:g,active:()=>o.open}}var Ae=class s extends I{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let i=this,o=t.color!==void 0?new ne(t.color):new ne(8355711),a=t.textureWidth||512,r=t.textureHeight||512,n=t.clipBias||0,h=t.shader||s.ReflectorShader,l=t.multisample!==void 0?t.multisample:4,p=new ci,g=new L,M=new L,m=new L,d=new Y,x=new L(0,0,-1),S=new At,C=new L,T=new L,w=new At,_=new Y,E=new X(a,r,{samples:l,type:H}),D=new j({name:h.name!==void 0?h.name:"unspecified",uniforms:V.clone(h.uniforms),fragmentShader:h.fragmentShader,vertexShader:h.vertexShader});D.uniforms.tDiffuse.value=E.texture,D.uniforms.color.value=o,D.uniforms.textureMatrix.value=_,this.material=D,this.onBeforeRender=function(u,R,v){let c=this.getReflectionCamera(v);if(M.setFromMatrixPosition(i.matrixWorld),m.setFromMatrixPosition(v.matrixWorld),d.extractRotation(i.matrixWorld),g.set(0,0,1),g.applyMatrix4(d),C.subVectors(M,m),C.dot(g)>0===!0&&this.forceUpdate===!1)return;C.reflect(g).negate(),C.add(M),d.extractRotation(v.matrixWorld),x.set(0,0,-1),x.applyMatrix4(d),x.add(m),T.subVectors(M,x),T.reflect(g).negate(),T.add(M),c.position.copy(C),c.up.set(0,1,0),c.up.applyMatrix4(d),c.up.reflect(g),c.lookAt(T),c.far=v.far,c.updateMatrixWorld(),c.projectionMatrix.copy(v.projectionMatrix),c.projectionMatrix.elements[8]*=-1,c.projectionMatrix.elements[12]*=-1,_.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),_.multiply(c.projectionMatrix),_.multiply(c.matrixWorldInverse),_.multiply(i.matrixWorld),p.setFromNormalAndCoplanarPoint(g,M),p.applyMatrix4(c.matrixWorldInverse),S.set(p.normal.x,p.normal.y,p.normal.z,p.constant);let f=c.projectionMatrix;c.isOrthographicCamera?(w.x=(Math.sign(S.x)+f.elements[8])/f.elements[0],w.y=(Math.sign(S.y)+f.elements[9])/f.elements[5],w.z=-v.far,w.w=1):(w.x=(Math.sign(S.x)+f.elements[8])/f.elements[0],w.y=(Math.sign(S.y)+f.elements[9])/f.elements[5],w.z=-1,w.w=(1+f.elements[10])/f.elements[14]),S.multiplyScalar(2/S.dot(w)),f.elements[2]=S.x,f.elements[6]=S.y,c.isOrthographicCamera?(f.elements[10]=S.z-n,f.elements[14]=S.w-1):(f.elements[10]=S.z+1-n,f.elements[14]=S.w),i.visible=!1;let F=u.getRenderTarget(),te=u.xr.enabled,ie=u.shadowMap.autoUpdate;u.xr.enabled=!1,u.shadowMap.autoUpdate=!1,u.setRenderTarget(E),u.state.buffers.depth.setMask(!0),u.autoClear===!1&&u.clear(),u.render(R,c),u.xr.enabled=te,u.shadowMap.autoUpdate=ie,u.setRenderTarget(F);let K=v.viewport;K!==void 0&&u.state.viewport(K),i.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return E},this.dispose=function(){E.dispose(),i.material.dispose()},this.getReflectionCamera=function(u){let R=this._reflectionCameras.get(u);return R===void 0&&(R=u.clone(),this._reflectionCameras.set(u,R)),R}}};Ae.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};var Ke=class extends Xe{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new hi;e.deleteAttribute("uv");let t=new Ut({side:Ht}),i=new Ut,o=new gi(16777215,900,28,2);o.position.set(.418,16.199,.3),this.add(o);let a=new I(e,t);a.position.set(-.757,13.219,.717),a.scale.set(31.713,28.305,28.591),this.add(a);let r=new di(e,i,6),n=new ni;n.position.set(-10.906,2.009,1.846),n.rotation.set(0,-.195,0),n.scale.set(2.328,7.905,4.651),n.updateMatrix(),r.setMatrixAt(0,n.matrix),n.position.set(-5.607,-.754,-.758),n.rotation.set(0,.994,0),n.scale.set(1.97,1.534,3.955),n.updateMatrix(),r.setMatrixAt(1,n.matrix),n.position.set(6.167,.857,7.803),n.rotation.set(0,.561,0),n.scale.set(3.927,6.285,3.687),n.updateMatrix(),r.setMatrixAt(2,n.matrix),n.position.set(-2.017,.018,6.124),n.rotation.set(0,.333,0),n.scale.set(2.002,4.566,2.064),n.updateMatrix(),r.setMatrixAt(3,n.matrix),n.position.set(2.291,-.756,-2.621),n.rotation.set(0,-.286,0),n.scale.set(1.546,1.552,1.496),n.updateMatrix(),r.setMatrixAt(4,n.matrix),n.position.set(-2.193,-.369,-5.547),n.rotation.set(0,.516,0),n.scale.set(3.875,3.487,2.986),n.updateMatrix(),r.setMatrixAt(5,n.matrix),this.add(r);let h=new I(e,fe(50));h.position.set(-16.116,14.37,8.208),h.scale.set(.1,2.428,2.739),this.add(h);let l=new I(e,fe(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let p=new I(e,fe(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let g=new I(e,fe(43));g.position.set(-.462,8.89,14.52),g.scale.set(4.38,5.441,.088),this.add(g);let M=new I(e,fe(20));M.position.set(3.235,11.486,-12.541),M.scale.set(2.5,2,.1),this.add(M);let m=new I(e,fe(100));m.position.set(0,20,0),m.scale.set(1,.1,1),this.add(m)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function fe(s){return new mi({color:0,emissive:16777215,emissiveIntensity:s})}var he={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var k=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},os=new xi(-1,1,1,-1,0,1),Ot=class extends li{constructor(){super(),this.setAttribute("position",new Nt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Nt([0,2,0,0,2,0],2))}},as=new Ot,ee=class{constructor(e){this._mesh=new I(as,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,os)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Qe=class extends k{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof j?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new j({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ee(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ne=class extends k{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let o=e.getContext(),a=e.state;a.buffers.color.setMask(!1),a.buffers.depth.setMask(!1),a.buffers.color.setLocked(!0),a.buffers.depth.setLocked(!0);let r,n;this.inverse?(r=0,n=1):(r=1,n=0),a.buffers.stencil.setTest(!0),a.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),a.buffers.stencil.setFunc(o.ALWAYS,r,4294967295),a.buffers.stencil.setClear(n),a.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),a.buffers.color.setLocked(!1),a.buffers.depth.setLocked(!1),a.buffers.color.setMask(!0),a.buffers.depth.setMask(!0),a.buffers.stencil.setLocked(!1),a.buffers.stencil.setFunc(o.EQUAL,1,4294967295),a.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),a.buffers.stencil.setLocked(!0)}},Ze=class extends k{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var $e=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new q);this._width=i.width,this._height=i.height,t=new X(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:H}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Qe(he),this.copyPass.material.blending=B,this.timer=new Mi}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let o=0,a=this.passes.length;o<a;o++){let r=this.passes[o];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){let n=this.renderer.getContext(),h=this.renderer.state.buffers.stencil;h.setFunc(n.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),h.setFunc(n.EQUAL,1,4294967295)}this.swapBuffers()}Ne!==void 0&&(r instanceof Ne?i=!0:r instanceof Ze&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new q);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(i,o),this.renderTarget2.setSize(i,o);for(let a=0;a<this.passes.length;a++)this.passes[a].setSize(i,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Je=class extends k{constructor(e,t,i=null,o=null,a=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=o,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ne}render(e,t,i){let o=e.autoClear;e.autoClear=!1;let a,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(a=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(a),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=o}};var Ue={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new q},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new Y},cameraProjectionMatrixInverse:{value:new Y},cameraWorldMatrix:{value:new Y},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new L(-1,-1,-1)},sceneBoxMax:{value:new L(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Oe={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},et={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Ii(s=5){let e=Math.floor(s)%2===0?Math.floor(s)+1:Math.floor(s),t=ns(e),i=t.length,o=new Uint8Array(i*4);for(let r=0;r<i;++r){let n=t[r],h=2*Math.PI*n/i,l=new L(Math.cos(h),Math.sin(h),0).normalize();o[r*4]=(l.x*.5+.5)*255,o[r*4+1]=(l.y*.5+.5)*255,o[r*4+2]=127,o[r*4+3]=255}let a=new Ye(o,e,e);return a.wrapS=de,a.wrapT=de,a.needsUpdate=!0,a}function ns(s){let e=Math.floor(s)%2===0?Math.floor(s)+1:Math.floor(s),t=e*e,i=Array(t).fill(0),o=Math.floor(e/2),a=e-1;for(let r=1;r<=t;){if(o===-1&&a===e?(a=e-2,o=0):(a===e&&(a=0),o<0&&(o=e-1)),i[o*e+a]!==0){a-=2,o++;continue}else i[o*e+a]=r++;a++,o--}return i}var Le={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Lt(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new q},cameraProjectionMatrixInverse:{value:new Y},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Lt(s,e,t){let i=rs(s,e,t),o="vec3[SAMPLES](";for(let a=0;a<s;a++){let r=i[a];o+=`vec3(${r.x}, ${r.y}, ${r.z})${a<s-1?",":")"}`}return o}function rs(s,e,t){let i=[];for(let o=0;o<s;o++){let a=2*Math.PI*e*o/s,r=Math.pow(o/(s-1),t);i.push(new L(Math.cos(a),Math.sin(a),r))}return i}var tt=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let i,o,a,r=.5*(Math.sqrt(3)-1),n=(e+t)*r,h=Math.floor(e+n),l=Math.floor(t+n),p=(3-Math.sqrt(3))/6,g=(h+l)*p,M=h-g,m=l-g,d=e-M,x=t-m,S,C;d>x?(S=1,C=0):(S=0,C=1);let T=d-S+p,w=x-C+p,_=d-1+2*p,E=x-1+2*p,D=h&255,u=l&255,R=this.perm[D+this.perm[u]]%12,v=this.perm[D+S+this.perm[u+C]]%12,c=this.perm[D+1+this.perm[u+1]]%12,b=.5-d*d-x*x;b<0?i=0:(b*=b,i=b*b*this._dot(this.grad3[R],d,x));let f=.5-T*T-w*w;f<0?o=0:(f*=f,o=f*f*this._dot(this.grad3[v],T,w));let F=.5-_*_-E*E;return F<0?a=0:(F*=F,a=F*F*this._dot(this.grad3[c],_,E)),70*(i+o+a)}noise3d(e,t,i){let o,a,r,n,l=(e+t+i)*.3333333333333333,p=Math.floor(e+l),g=Math.floor(t+l),M=Math.floor(i+l),m=1/6,d=(p+g+M)*m,x=p-d,S=g-d,C=M-d,T=e-x,w=t-S,_=i-C,E,D,u,R,v,c;T>=w?w>=_?(E=1,D=0,u=0,R=1,v=1,c=0):T>=_?(E=1,D=0,u=0,R=1,v=0,c=1):(E=0,D=0,u=1,R=1,v=0,c=1):w<_?(E=0,D=0,u=1,R=0,v=1,c=1):T<_?(E=0,D=1,u=0,R=0,v=1,c=1):(E=0,D=1,u=0,R=1,v=1,c=0);let b=T-E+m,f=w-D+m,F=_-u+m,te=T-R+2*m,ie=w-v+2*m,K=_-c+2*m,ge=T-1+3*m,xe=w-1+3*m,A=_-1+3*m,se=p&255,oe=g&255,ae=M&255,Be=this.perm[se+this.perm[oe+this.perm[ae]]]%12,je=this.perm[se+E+this.perm[oe+D+this.perm[ae+u]]]%12,Ge=this.perm[se+R+this.perm[oe+v+this.perm[ae+c]]]%12,We=this.perm[se+1+this.perm[oe+1+this.perm[ae+1]]]%12,Q=.6-T*T-w*w-_*_;Q<0?o=0:(Q*=Q,o=Q*Q*this._dot3(this.grad3[Be],T,w,_));let Z=.6-b*b-f*f-F*F;Z<0?a=0:(Z*=Z,a=Z*Z*this._dot3(this.grad3[je],b,f,F));let $=.6-te*te-ie*ie-K*K;$<0?r=0:($*=$,r=$*$*this._dot3(this.grad3[Ge],te,ie,K));let J=.6-ge*ge-xe*xe-A*A;return J<0?n=0:(J*=J,n=J*J*this._dot3(this.grad3[We],ge,xe,A)),32*(o+a+r+n)}noise4d(e,t,i,o){let a=this.grad4,r=this.simplex,n=this.perm,h=(Math.sqrt(5)-1)/4,l=(5-Math.sqrt(5))/20,p,g,M,m,d,x=(e+t+i+o)*h,S=Math.floor(e+x),C=Math.floor(t+x),T=Math.floor(i+x),w=Math.floor(o+x),_=(S+C+T+w)*l,E=S-_,D=C-_,u=T-_,R=w-_,v=e-E,c=t-D,b=i-u,f=o-R,F=v>c?32:0,te=v>b?16:0,ie=c>b?8:0,K=v>f?4:0,ge=c>f?2:0,xe=b>f?1:0,A=F+te+ie+K+ge+xe,se=r[A][0]>=3?1:0,oe=r[A][1]>=3?1:0,ae=r[A][2]>=3?1:0,Be=r[A][3]>=3?1:0,je=r[A][0]>=2?1:0,Ge=r[A][1]>=2?1:0,We=r[A][2]>=2?1:0,Q=r[A][3]>=2?1:0,Z=r[A][0]>=1?1:0,$=r[A][1]>=1?1:0,J=r[A][2]>=1?1:0,Gt=r[A][3]>=1?1:0,ht=v-se+l,ut=c-oe+l,pt=b-ae+l,mt=f-Be+l,vt=v-je+2*l,gt=c-Ge+2*l,xt=b-We+2*l,Mt=f-Q+2*l,St=v-Z+3*l,wt=c-$+3*l,Pt=b-J+3*l,Tt=f-Gt+3*l,_t=v-1+4*l,yt=c-1+4*l,bt=b-1+4*l,Ct=f-1+4*l,Me=S&255,Se=C&255,we=T&255,Pe=w&255,Ji=n[Me+n[Se+n[we+n[Pe]]]]%32,es=n[Me+se+n[Se+oe+n[we+ae+n[Pe+Be]]]]%32,ts=n[Me+je+n[Se+Ge+n[we+We+n[Pe+Q]]]]%32,is=n[Me+Z+n[Se+$+n[we+J+n[Pe+Gt]]]]%32,ss=n[Me+1+n[Se+1+n[we+1+n[Pe+1]]]]%32,Te=.6-v*v-c*c-b*b-f*f;Te<0?p=0:(Te*=Te,p=Te*Te*this._dot4(a[Ji],v,c,b,f));let _e=.6-ht*ht-ut*ut-pt*pt-mt*mt;_e<0?g=0:(_e*=_e,g=_e*_e*this._dot4(a[es],ht,ut,pt,mt));let ye=.6-vt*vt-gt*gt-xt*xt-Mt*Mt;ye<0?M=0:(ye*=ye,M=ye*ye*this._dot4(a[ts],vt,gt,xt,Mt));let be=.6-St*St-wt*wt-Pt*Pt-Tt*Tt;be<0?m=0:(be*=be,m=be*be*this._dot4(a[is],St,wt,Pt,Tt));let Ce=.6-_t*_t-yt*yt-bt*bt-Ct*Ct;return Ce<0?d=0:(Ce*=Ce,d=Ce*Ce*this._dot4(a[ss],_t,yt,bt,Ct)),27*(p+g+M+m+d)}_dot(e,t,i){return e[0]*t+e[1]*i}_dot3(e,t,i,o){return e[0]*t+e[1]*i+e[2]*o}_dot4(e,t,i,o,a){return e[0]*t+e[1]*i+e[2]*o+e[3]*a}};var ze=class s extends k{constructor(e,t,i=512,o=512,a,r,n){super(),this.width=i,this.height=o,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ii(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new X(this.width,this.height,{type:H,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new j({defines:Object.assign({},Ue.defines),uniforms:V.clone(Ue.uniforms),vertexShader:Ue.vertexShader,fragmentShader:Ue.fragmentShader,blending:B,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new pi,this.normalMaterial.blending=B,this.pdMaterial=new j({defines:Object.assign({},Le.defines),uniforms:V.clone(Le.uniforms),vertexShader:Le.vertexShader,fragmentShader:Le.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new j({defines:Object.assign({},Oe.defines),uniforms:V.clone(Oe.uniforms),vertexShader:Oe.vertexShader,fragmentShader:Oe.fragmentShader,blending:B}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new j({uniforms:V.clone(he.uniforms),vertexShader:he.vertexShader,fragmentShader:he.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Dt,blendDst:De,blendEquation:Ee,blendSrcAlpha:Et,blendDstAlpha:De,blendEquationAlpha:Ee}),this.blendMaterial=new j({uniforms:V.clone(et.uniforms),vertexShader:et.vertexShader,fragmentShader:et.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Xt,blendSrc:Dt,blendDst:De,blendEquation:Ee,blendSrcAlpha:Et,blendDstAlpha:De,blendEquationAlpha:Ee}),this._fsQuad=new ee(null),this._originalClearColor=new ne,this.setGBuffer(a?a.depthTexture:void 0,a?a.normalTexture:void 0),r!==void 0&&this.updateGtaoMaterial(r),n!==void 0&&this.updatePdMaterial(n)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let o=new fi;o.format=si,o.type=ti,this.normalRenderTarget=new X(this.width,this.height,{minFilter:Rt,magFilter:Rt,type:H,depthTexture:o})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let i=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Lt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,i){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case s.OUTPUT.Off:break;case s.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,i,o,a){e.getClearColor(this._originalClearColor);let r=e.getClearAlpha(),n=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,o!=null&&(e.setClearColor(o),e.setClearAlpha(a||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=n,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_renderOverride(e,t,i,o,a){e.getClearColor(this._originalClearColor);let r=e.getClearAlpha(),n=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,o=t.clearColor||o,a=t.clearAlpha||a,o!=null&&(e.setClearColor(o),e.setClearAlpha(a||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=n,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(i){(i.isPoints||i.isLine||i.isLine2)&&i.visible&&(i.visible=!1,t.push(i))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new tt,i=e*e*4,o=new Uint8Array(i);for(let r=0;r<e;r++)for(let n=0;n<e;n++){let h=r,l=n;o[(r*e+n)*4]=(t.noise(h,l)*.5+.5)*255,o[(r*e+n)*4+1]=(t.noise(h+e,l)*.5+.5)*255,o[(r*e+n)*4+2]=(t.noise(h,l+e)*.5+.5)*255,o[(r*e+n)*4+3]=(t.noise(h+e,l+e)*.5+.5)*255}let a=new Ye(o,e,e,ii,ei);return a.wrapS=de,a.wrapT=de,a.needsUpdate=!0,a}};ze.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Fe={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var it=class extends k{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(Fe.uniforms),this.material=new ui({name:Fe.name,uniforms:this.uniforms,vertexShader:Fe.vertexShader,fragmentShader:Fe.fragmentShader}),this._fsQuad=new ee(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ai.getTransfer(this._outputColorSpace)===oi&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Yt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Kt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Qt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Zt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Jt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===He?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===$t&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var O=document.querySelector("canvas"),kt=document.querySelector("section"),ve=document.querySelector("#play"),y,me,pe,P=new vi(69,1,.06,26);P.rotation.order="YXZ";P.position.set(Re.x,1.58,Re.z);P.rotation.set(Re.pitch,Re.yaw,0);var W=new Xe,Vi,ct=new Set,z=!1,ue,N,Bi=document.querySelector("#status"),re=document.querySelector("#action"),ji=document.querySelector("#crosshair"),Gi=document.querySelector("#tools"),st=document.querySelector("#interact"),ke=document.querySelector("#grab"),zt=document.querySelector("#rotate"),Wi=document.querySelector("#electric"),Hi=document.querySelector("#show-electric"),qi=document.querySelector("#legend"),ce=Oi();qi.querySelector("ul").innerHTML=[["TM2",{name:"Tablica mieszkaniowa i jej pion",color:"#f4f1ea"}],...Object.entries(Ui)].map(([s,{name:e,color:t}])=>`<li><i style="background:${t}"></i><b>${s}</b> ${e}</li>`).join("");W.add(ce.group);var nt=new Si;nt.far=2.6;var G=new wi(new ri,15774811);G.visible=!1;W.add(G);var U=null,It=0,Ie=1.15,Ve=!1,le=null,rt=!1,ot=0,at=0;function dt(){me?.active()||pe?.active()||(Ve=!1,z=!1,ct.clear(),le!==null&&O.hasPointerCapture(le)&&O.releasePointerCapture(le),le=null,y?.held&&Qi(),kt.hidden=!1,Bi.hidden=!0,re.hidden=!0,ji.hidden=!0,Gi.hidden=!0,G.visible=!1,document.pointerLockElement===O&&document.exitPointerLock())}function Xi(s){Ve=!1,z=!0,kt.hidden=!0,Bi.hidden=s,re.hidden=!1,ji.hidden=!1,Gi.hidden=!1,O.focus({preventScroll:!0}),ve.textContent="Wr\xF3\u0107 do spaceru"}function Ft(){Ve&&document.pointerLockElement!==O&&Xi(!1)}function Vt(){if(!(ve.disabled||z||Ve||me?.active()||pe?.active())){O.focus({preventScroll:!0}),Ve=!0;try{O.requestPointerLock()?.catch(Ft)}catch{Ft()}}}ve.onclick=Vt;O.addEventListener("click",()=>{z&&!rt?Bt():z||Vt(),rt=!1});document.addEventListener("pointerlockerror",Ft);document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===O?Xi(!0):z&&dt()});window.addEventListener("blur",dt);window.addEventListener("keydown",s=>{if(z){if(s.code==="KeyK"&&!s.repeat)return me.show();if(s.code==="KeyL"&&!s.repeat&&Vi(),s.code==="KeyX"&&!s.repeat&&jt(),s.code==="Escape")return dt();s.repeat||(s.code==="KeyE"&&Bt(),s.code==="KeyG"&&Ki(),s.code==="KeyR"&&Zi(),["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(s.code)&&(s.preventDefault(),ct.add(s.code)))}});window.addEventListener("keyup",s=>ct.delete(s.code));function Yi(s,e){P.rotation.y-=s*.002,P.rotation.x=qe.clamp(P.rotation.x-e*.002,-1.48,1.48)}document.addEventListener("mousemove",s=>{z&&document.pointerLockElement===O&&Yi(s.movementX,s.movementY)});O.addEventListener("pointerdown",s=>{!z||document.pointerLockElement||!s.isPrimary||s.button!==0||(O.setPointerCapture(s.pointerId),le=s.pointerId,rt=!1,ot=s.clientX,at=s.clientY)});O.addEventListener("pointermove",s=>{s.pointerId===le&&(Math.abs(s.clientX-ot)+Math.abs(s.clientY-at)>2&&(rt=!0),Yi(s.clientX-ot,s.clientY-at),ot=s.clientX,at=s.clientY)});O.addEventListener("lostpointercapture",()=>{le=null});function ls(s){let e=(...o)=>o.some(a=>ct.has(a))?1:0,t=e("KeyW","ArrowUp")-e("KeyS","ArrowDown"),i=e("KeyD","ArrowRight")-e("KeyA","ArrowLeft");!t&&!i||y.walk(P.position,P.rotation.y,i,t,1.65*s)}function lt(){let s=y.held;if(s){re.textContent=`${s.userData.label} \xB7 G postaw \xB7 R obr\xF3\u0107 \xB7 K\xF3\u0142ko zmie\u0144 odleg\u0142o\u015B\u0107`,ke.textContent="G \xB7 Postaw",ke.disabled=!1,zt.disabled=!1,st.disabled=!0;return}ke.textContent="G \xB7 Przenie\u015B",zt.disabled=!0;let e=U?.kind==="door"||U?.kind==="cabinet";st.disabled=!e;let t=U?.ref.userData,i=t?.linked?t.target?"Schowaj":"Wysu\u0144":t?.target?"Zamknij":"Otw\xF3rz";st.textContent="E \xB7 "+i,ke.disabled=U?.kind!=="furniture";let o=!U&&ce.visible?ce.pick(nt.ray):null;o?re.textContent=Li(o):U?e?re.textContent=`${t.label||"Drzwi"} \xB7 ${i} \xB7 E / klik`:re.textContent=`${U.ref.userData.label} \xB7 G przenie\u015B`:re.textContent="Wyceluj w drzwi, szafk\u0119 lub mebel"}function ft(){if(y.held){lt();return}P.updateMatrixWorld(),nt.setFromCamera(new q(0,0),P),U=y.pick(nt),G.visible=!!U,U?.ref.userData.bounds?G.box.copy(U.ref.userData.bounds):U&&G.box.setFromObject(U.ref),lt()}function Bt(){z&&(ft(),y.toggleDoor(U),lt())}function Ki(){if(z){if(y.held)return Qi();y.grab(U)&&(It=y.held.rotation.y,Ie=1.15,U=null,G.visible=!1,lt())}}function Qi(){y.release(),G.material.color.set(15774811),N.shadowMap.needsUpdate=!0,ft()}function Zi(){y.held&&(It+=Ci,$i())}function $i(){if(!y.held)return;let s=P.getWorldDirection(new L).setY(0).normalize(),e=P.position.x+s.x*Ie,t=P.position.z+s.z*Ie,i=y.moveHeld(P.position,e,t,It);G.visible=!0,G.material.color.set(i?9167805:16744796),G.box.setFromObject(y.held)}O.addEventListener("wheel",s=>{!z||!y.held||(s.preventDefault(),Ie=qe.clamp(Ie-s.deltaY*.002,.5,3))},{passive:!1});st.onclick=Bt;ke.onclick=Ki;zt.onclick=Zi;document.querySelector("#reset").onclick=Ei;function jt(){let s=ce.toggle();Wi.setAttribute("aria-pressed",s),Hi.setAttribute("aria-pressed",s),qi.hidden=!s,z&&ft()}Wi.onclick=jt;Hi.onclick=jt;function cs(){W.add(...zi(s=>{let e=new Ae(s,{color:16382198,textureWidth:640,textureHeight:640,clipBias:.001,multisample:0}),t=e.onBeforeRender;return e.onBeforeRender=function(i,o,a,...r){a===P&&!o.overrideMaterial&&t.call(this,i,o,a,...r)},e}))}async function ds(){N=new Ti({canvas:O,antialias:!0,powerPreference:"high-performance"}),N.setPixelRatio(Math.min(devicePixelRatio,1.5)),N.shadowMap.enabled=!0,N.shadowMap.type=Wt,N.toneMapping=He,N.toneMappingExposure=1;let s=new Pi(N),e=new Ke;W.environment=s.fromScene(e,.045).texture,W.environmentIntensity=.25,s.dispose(),e.dispose();let t=new X(innerWidth,innerHeight,{type:H,samples:Math.min(4,N.capabilities.maxSamples)});ue=new $e(N,t),ue.addPass(new Je(W,P));let i=new ze(W,P);i.normalMaterial.side=qt,i.blendIntensity=.45,i.updateGtaoMaterial({radius:.22,samples:12,thickness:.15,scale:1.2,distanceFallOff:1});let o=i.render.bind(i);i.render=(...d)=>{let x=ce.group.visible;ce.group.visible=!1,o(...d),ce.group.visible=x},ue.addPass(i),ue.addPass(new it);function a(){N.setSize(innerWidth,innerHeight,!1),ue.setSize(innerWidth,innerHeight),P.aspect=innerWidth/innerHeight,P.updateProjectionMatrix(),me?.previewTarget(),pe?.resize()}window.addEventListener("resize",a),a();let[r,n]=await Promise.all([Di("./model/"),_i("./model/")]);y=r;let h=y.spawn();P.position.set(h.x,1.58,h.z),Vi=yi(W,y,n,!1);let l=Ri(y.root);W.add(y.root),N.shadowMap.autoUpdate=!1,Fi(N,W,y),cs();let p=P.clone(),g;me=Ni(l,{open(){g=z,dt(),p.copy(P)},preview:(d,x)=>Ai(P,d,x),close(){P.copy(p),P.aspect=innerWidth/innerHeight,P.updateProjectionMatrix(),g&&Vt()}}),pe=ki(y,P,kt),bi&&!me.active()&&(document.querySelector("#quest")?.setAttribute("href","./vr/?pokaz=thermomix"),pe.show()),N.shadowMap.needsUpdate=!0;let M=performance.now(),m=0;N.setAnimationLoop(d=>{let x=qe.clamp((d-M)/1e3,0,.12);z&&(ls(x),$i(),d-m>100&&(ft(),m=d)),(y.animate(x)||y.held)&&(N.shadowMap.needsUpdate=!0,pe.update()),M=d,ue.render()}),ve.disabled=!1,ve.textContent="Wejd\u017A do mieszkania"}/OculusBrowser/i.test(navigator.userAgent)&&document.querySelector("#quest")&&!location.search.includes("desktop")?location.replace("./vr/"+location.search):ds().catch(s=>{ve.textContent="B\u0142\u0105d wczytywania modelu",document.querySelector("#error").textContent=s.message});
