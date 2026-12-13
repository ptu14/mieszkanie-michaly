import{A as He,Aa as Ri,B as H,Ba as Ai,C as O,D as si,Da as Ni,E as Et,F as q,G as X,H as oi,J as ne,K as qe,L as ai,M as Dt,O as ni,P as ri,R as k,S as Xe,T as li,X as ci,Y as di,a as jt,aa as V,b as Gt,ba as j,c as Wt,ca as fi,d as B,da as Rt,e as Ht,ea as hi,f as be,fa as ui,g as Ee,ga as pi,h as yt,ha as mi,i as Ct,ia as vi,ja as gi,k as qt,ka as xi,l as Xt,la as Mi,m as Yt,ma as Si,n as Kt,na as wi,o as Qt,oa as Pi,p as Zt,pa as Ti,q as We,qa as _i,r as le,ra as De,s as bt,sa as yi,t as $t,ta as Ci,u as W,ua as bi,v as Jt,w as ei,x as ti,ya as Ei,z as ii,za as Di}from"./shared.js";function Ui(a,e,t){let i=u=>document.getElementById(u),s=i("appliance"),o=i("show-appliance"),r=i("appliance-toggle"),n=i("appliance-state"),f=a.root.getObjectByName("Thermomix_Front"),l=a.root.getObjectByName("Thermomix_Taca"),m=e.clone();function g(){s.open&&(e.aspect=innerWidth/innerHeight,e.fov=Math.max(52,360/Math.PI*Math.atan(.46/e.aspect)),e.updateProjectionMatrix())}function x(){if(!s.open)return;let u=f.userData.target,y=f.userData.progress,M=l.userData.progress,b=u?y<1?"Podnoszenie frontu":M<1?"Wysuwanie podstawki":"Na blacie":M>0?"Wsuwanie podstawki":y>0?"Opuszczanie frontu":"Schowany w szafce",P=u?"Schowaj":"Wysu\u0144";n.textContent!==b&&(n.textContent=b),r.textContent!==P&&(r.textContent=P)}function h(){o.disabled||(m.copy(e),t.hidden=!0,e.position.set(28.97,1.36,-4.11),e.lookAt(29.88,1.01,-3.32),s.showModal(),g(),x())}return o.disabled=!f||!l,o.onclick=h,r.onclick=()=>{a.toggleDoor({kind:"cabinet",ref:f}),x()},s.onkeydown=u=>{u.code==="KeyE"&&!u.repeat&&r.click()},i("appliance-close").onclick=()=>s.close(),s.onclose=()=>{e.copy(m),e.aspect=innerWidth/innerHeight,e.updateProjectionMatrix(),t.hidden=!1,o.focus({preventScroll:!0})},{show:h,update:x,resize:g,active:()=>s.open}}var Re=class a extends k{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let i=this,s=t.color!==void 0?new ne(t.color):new ne(8355711),o=t.textureWidth||512,r=t.textureHeight||512,n=t.clipBias||0,f=t.shader||a.ReflectorShader,l=t.multisample!==void 0?t.multisample:4,m=new ri,g=new O,x=new O,h=new O,u=new X,y=new O(0,0,-1),M=new Et,b=new O,P=new O,S=new Et,T=new X,E=new q(o,r,{samples:l,type:W}),D=new j({name:f.name!==void 0?f.name:"unspecified",uniforms:V.clone(f.uniforms),fragmentShader:f.fragmentShader,vertexShader:f.vertexShader});D.uniforms.tDiffuse.value=E.texture,D.uniforms.color.value=s,D.uniforms.textureMatrix.value=T,this.material=D,this.onBeforeRender=function(p,R,v){let c=this.getReflectionCamera(v);if(x.setFromMatrixPosition(i.matrixWorld),h.setFromMatrixPosition(v.matrixWorld),u.extractRotation(i.matrixWorld),g.set(0,0,1),g.applyMatrix4(u),b.subVectors(x,h),b.dot(g)>0===!0&&this.forceUpdate===!1)return;b.reflect(g).negate(),b.add(x),u.extractRotation(v.matrixWorld),y.set(0,0,-1),y.applyMatrix4(u),y.add(h),P.subVectors(x,y),P.reflect(g).negate(),P.add(x),c.position.copy(b),c.up.set(0,1,0),c.up.applyMatrix4(u),c.up.reflect(g),c.lookAt(P),c.far=v.far,c.updateMatrixWorld(),c.projectionMatrix.copy(v.projectionMatrix),c.projectionMatrix.elements[8]*=-1,c.projectionMatrix.elements[12]*=-1,T.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),T.multiply(c.projectionMatrix),T.multiply(c.matrixWorldInverse),T.multiply(i.matrixWorld),m.setFromNormalAndCoplanarPoint(g,x),m.applyMatrix4(c.matrixWorldInverse),M.set(m.normal.x,m.normal.y,m.normal.z,m.constant);let d=c.projectionMatrix;c.isOrthographicCamera?(S.x=(Math.sign(M.x)+d.elements[8])/d.elements[0],S.y=(Math.sign(M.y)+d.elements[9])/d.elements[5],S.z=-v.far,S.w=1):(S.x=(Math.sign(M.x)+d.elements[8])/d.elements[0],S.y=(Math.sign(M.y)+d.elements[9])/d.elements[5],S.z=-1,S.w=(1+d.elements[10])/d.elements[14]),M.multiplyScalar(2/M.dot(S)),d.elements[2]=M.x,d.elements[6]=M.y,c.isOrthographicCamera?(d.elements[10]=M.z-n,d.elements[14]=M.w-1):(d.elements[10]=M.z+1-n,d.elements[14]=M.w),i.visible=!1;let F=p.getRenderTarget(),te=p.xr.enabled,ie=p.shadowMap.autoUpdate;p.xr.enabled=!1,p.shadowMap.autoUpdate=!1,p.setRenderTarget(E),p.state.buffers.depth.setMask(!0),p.autoClear===!1&&p.clear(),p.render(R,c),p.xr.enabled=te,p.shadowMap.autoUpdate=ie,p.setRenderTarget(F);let K=v.viewport;K!==void 0&&p.state.viewport(K),i.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return E},this.dispose=function(){E.dispose(),i.material.dispose()},this.getReflectionCamera=function(p){let R=this._reflectionCameras.get(p);return R===void 0&&(R=p.clone(),this._reflectionCameras.set(p,R)),R}}};Re.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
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

		}`};var Ye=class extends qe{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new di;e.deleteAttribute("uv");let t=new Rt({side:Gt}),i=new Rt,s=new mi(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let o=new k(e,t);o.position.set(-.757,13.219,.717),o.scale.set(31.713,28.305,28.591),this.add(o);let r=new li(e,i,6),n=new oi;n.position.set(-10.906,2.009,1.846),n.rotation.set(0,-.195,0),n.scale.set(2.328,7.905,4.651),n.updateMatrix(),r.setMatrixAt(0,n.matrix),n.position.set(-5.607,-.754,-.758),n.rotation.set(0,.994,0),n.scale.set(1.97,1.534,3.955),n.updateMatrix(),r.setMatrixAt(1,n.matrix),n.position.set(6.167,.857,7.803),n.rotation.set(0,.561,0),n.scale.set(3.927,6.285,3.687),n.updateMatrix(),r.setMatrixAt(2,n.matrix),n.position.set(-2.017,.018,6.124),n.rotation.set(0,.333,0),n.scale.set(2.002,4.566,2.064),n.updateMatrix(),r.setMatrixAt(3,n.matrix),n.position.set(2.291,-.756,-2.621),n.rotation.set(0,-.286,0),n.scale.set(1.546,1.552,1.496),n.updateMatrix(),r.setMatrixAt(4,n.matrix),n.position.set(-2.193,-.369,-5.547),n.rotation.set(0,.516,0),n.scale.set(3.875,3.487,2.986),n.updateMatrix(),r.setMatrixAt(5,n.matrix),this.add(r);let f=new k(e,ce(50));f.position.set(-16.116,14.37,8.208),f.scale.set(.1,2.428,2.739),this.add(f);let l=new k(e,ce(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let m=new k(e,ce(17));m.position.set(14.904,12.198,-1.832),m.scale.set(.15,4.265,6.331),this.add(m);let g=new k(e,ce(43));g.position.set(-.462,8.89,14.52),g.scale.set(4.38,5.441,.088),this.add(g);let x=new k(e,ce(20));x.position.set(3.235,11.486,-12.541),x.scale.set(2.5,2,.1),this.add(x);let h=new k(e,ce(100));h.position.set(0,20,0),h.scale.set(1,.1,1),this.add(h)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function ce(a){return new ui({color:0,emissive:16777215,emissiveIntensity:a})}var de={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var I=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Qi=new vi(-1,1,1,-1,0,1),At=class extends ni{constructor(){super(),this.setAttribute("position",new Dt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Dt([0,2,0,0,2,0],2))}},Zi=new At,ee=class{constructor(e){this._mesh=new k(Zi,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Qi)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Ke=class extends I{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof j?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new j({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ee(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ae=class extends I{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let s=e.getContext(),o=e.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let r,n;this.inverse?(r=0,n=1):(r=1,n=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),o.buffers.stencil.setFunc(s.ALWAYS,r,4294967295),o.buffers.stencil.setClear(n),o.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(s.EQUAL,1,4294967295),o.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),o.buffers.stencil.setLocked(!0)}},Qe=class extends I{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Ze=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new H);this._width=i.width,this._height=i.height,t=new q(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:W}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ke(de),this.copyPass.material.blending=B,this.timer=new gi}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let s=0,o=this.passes.length;s<o;s++){let r=this.passes[s];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){let n=this.renderer.getContext(),f=this.renderer.state.buffers.stencil;f.setFunc(n.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),f.setFunc(n.EQUAL,1,4294967295)}this.swapBuffers()}Ae!==void 0&&(r instanceof Ae?i=!0:r instanceof Qe&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new H);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var $e=class extends I{constructor(e,t,i=null,s=null,o=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ne}render(e,t,i){let s=e.autoClear;e.autoClear=!1;let o,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(o=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=s}};var Ne={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new X},cameraProjectionMatrixInverse:{value:new X},cameraWorldMatrix:{value:new X},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new O(-1,-1,-1)},sceneBoxMax:{value:new O(1,1,1)}},vertexShader:`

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
		}`},Ue={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},Je={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function Oi(a=5){let e=Math.floor(a)%2===0?Math.floor(a)+1:Math.floor(a),t=$i(e),i=t.length,s=new Uint8Array(i*4);for(let r=0;r<i;++r){let n=t[r],f=2*Math.PI*n/i,l=new O(Math.cos(f),Math.sin(f),0).normalize();s[r*4]=(l.x*.5+.5)*255,s[r*4+1]=(l.y*.5+.5)*255,s[r*4+2]=127,s[r*4+3]=255}let o=new Xe(s,e,e);return o.wrapS=le,o.wrapT=le,o.needsUpdate=!0,o}function $i(a){let e=Math.floor(a)%2===0?Math.floor(a)+1:Math.floor(a),t=e*e,i=Array(t).fill(0),s=Math.floor(e/2),o=e-1;for(let r=1;r<=t;){if(s===-1&&o===e?(o=e-2,s=0):(o===e&&(o=0),s<0&&(s=e-1)),i[s*e+o]!==0){o-=2,s++;continue}else i[s*e+o]=r++;o++,s--}return i}var Oe={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Nt(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraProjectionMatrixInverse:{value:new X},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Nt(a,e,t){let i=Ji(a,e,t),s="vec3[SAMPLES](";for(let o=0;o<a;o++){let r=i[o];s+=`vec3(${r.x}, ${r.y}, ${r.z})${o<a-1?",":")"}`}return s}function Ji(a,e,t){let i=[];for(let s=0;s<a;s++){let o=2*Math.PI*e*s/a,r=Math.pow(s/(a-1),t);i.push(new O(Math.cos(o),Math.sin(o),r))}return i}var et=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let i,s,o,r=.5*(Math.sqrt(3)-1),n=(e+t)*r,f=Math.floor(e+n),l=Math.floor(t+n),m=(3-Math.sqrt(3))/6,g=(f+l)*m,x=f-g,h=l-g,u=e-x,y=t-h,M,b;u>y?(M=1,b=0):(M=0,b=1);let P=u-M+m,S=y-b+m,T=u-1+2*m,E=y-1+2*m,D=f&255,p=l&255,R=this.perm[D+this.perm[p]]%12,v=this.perm[D+M+this.perm[p+b]]%12,c=this.perm[D+1+this.perm[p+1]]%12,C=.5-u*u-y*y;C<0?i=0:(C*=C,i=C*C*this._dot(this.grad3[R],u,y));let d=.5-P*P-S*S;d<0?s=0:(d*=d,s=d*d*this._dot(this.grad3[v],P,S));let F=.5-T*T-E*E;return F<0?o=0:(F*=F,o=F*F*this._dot(this.grad3[c],T,E)),70*(i+s+o)}noise3d(e,t,i){let s,o,r,n,l=(e+t+i)*.3333333333333333,m=Math.floor(e+l),g=Math.floor(t+l),x=Math.floor(i+l),h=1/6,u=(m+g+x)*h,y=m-u,M=g-u,b=x-u,P=e-y,S=t-M,T=i-b,E,D,p,R,v,c;P>=S?S>=T?(E=1,D=0,p=0,R=1,v=1,c=0):P>=T?(E=1,D=0,p=0,R=1,v=0,c=1):(E=0,D=0,p=1,R=1,v=0,c=1):S<T?(E=0,D=0,p=1,R=0,v=1,c=1):P<T?(E=0,D=1,p=0,R=0,v=1,c=1):(E=0,D=1,p=0,R=1,v=1,c=0);let C=P-E+h,d=S-D+h,F=T-p+h,te=P-R+2*h,ie=S-v+2*h,K=T-c+2*h,ve=P-1+3*h,ge=S-1+3*h,A=T-1+3*h,se=m&255,oe=g&255,ae=x&255,Ve=this.perm[se+this.perm[oe+this.perm[ae]]]%12,Be=this.perm[se+E+this.perm[oe+D+this.perm[ae+p]]]%12,je=this.perm[se+R+this.perm[oe+v+this.perm[ae+c]]]%12,Ge=this.perm[se+1+this.perm[oe+1+this.perm[ae+1]]]%12,Q=.6-P*P-S*S-T*T;Q<0?s=0:(Q*=Q,s=Q*Q*this._dot3(this.grad3[Ve],P,S,T));let Z=.6-C*C-d*d-F*F;Z<0?o=0:(Z*=Z,o=Z*Z*this._dot3(this.grad3[Be],C,d,F));let $=.6-te*te-ie*ie-K*K;$<0?r=0:($*=$,r=$*$*this._dot3(this.grad3[je],te,ie,K));let J=.6-ve*ve-ge*ge-A*A;return J<0?n=0:(J*=J,n=J*J*this._dot3(this.grad3[Ge],ve,ge,A)),32*(s+o+r+n)}noise4d(e,t,i,s){let o=this.grad4,r=this.simplex,n=this.perm,f=(Math.sqrt(5)-1)/4,l=(5-Math.sqrt(5))/20,m,g,x,h,u,y=(e+t+i+s)*f,M=Math.floor(e+y),b=Math.floor(t+y),P=Math.floor(i+y),S=Math.floor(s+y),T=(M+b+P+S)*l,E=M-T,D=b-T,p=P-T,R=S-T,v=e-E,c=t-D,C=i-p,d=s-R,F=v>c?32:0,te=v>C?16:0,ie=c>C?8:0,K=v>d?4:0,ve=c>d?2:0,ge=C>d?1:0,A=F+te+ie+K+ve+ge,se=r[A][0]>=3?1:0,oe=r[A][1]>=3?1:0,ae=r[A][2]>=3?1:0,Ve=r[A][3]>=3?1:0,Be=r[A][0]>=2?1:0,je=r[A][1]>=2?1:0,Ge=r[A][2]>=2?1:0,Q=r[A][3]>=2?1:0,Z=r[A][0]>=1?1:0,$=r[A][1]>=1?1:0,J=r[A][2]>=1?1:0,Bt=r[A][3]>=1?1:0,ct=v-se+l,dt=c-oe+l,ft=C-ae+l,ht=d-Ve+l,ut=v-Be+2*l,pt=c-je+2*l,mt=C-Ge+2*l,vt=d-Q+2*l,gt=v-Z+3*l,xt=c-$+3*l,Mt=C-J+3*l,St=d-Bt+3*l,wt=v-1+4*l,Pt=c-1+4*l,Tt=C-1+4*l,_t=d-1+4*l,xe=M&255,Me=b&255,Se=P&255,we=S&255,Hi=n[xe+n[Me+n[Se+n[we]]]]%32,qi=n[xe+se+n[Me+oe+n[Se+ae+n[we+Ve]]]]%32,Xi=n[xe+Be+n[Me+je+n[Se+Ge+n[we+Q]]]]%32,Yi=n[xe+Z+n[Me+$+n[Se+J+n[we+Bt]]]]%32,Ki=n[xe+1+n[Me+1+n[Se+1+n[we+1]]]]%32,Pe=.6-v*v-c*c-C*C-d*d;Pe<0?m=0:(Pe*=Pe,m=Pe*Pe*this._dot4(o[Hi],v,c,C,d));let Te=.6-ct*ct-dt*dt-ft*ft-ht*ht;Te<0?g=0:(Te*=Te,g=Te*Te*this._dot4(o[qi],ct,dt,ft,ht));let _e=.6-ut*ut-pt*pt-mt*mt-vt*vt;_e<0?x=0:(_e*=_e,x=_e*_e*this._dot4(o[Xi],ut,pt,mt,vt));let ye=.6-gt*gt-xt*xt-Mt*Mt-St*St;ye<0?h=0:(ye*=ye,h=ye*ye*this._dot4(o[Yi],gt,xt,Mt,St));let Ce=.6-wt*wt-Pt*Pt-Tt*Tt-_t*_t;return Ce<0?u=0:(Ce*=Ce,u=Ce*Ce*this._dot4(o[Ki],wt,Pt,Tt,_t)),27*(m+g+x+h+u)}_dot(e,t,i){return e[0]*t+e[1]*i}_dot3(e,t,i,s){return e[0]*t+e[1]*i+e[2]*s}_dot4(e,t,i,s,o){return e[0]*t+e[1]*i+e[2]*s+e[3]*o}};var ze=class a extends I{constructor(e,t,i=512,s=512,o,r,n){super(),this.width=i,this.height=s,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Oi(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new q(this.width,this.height,{type:W,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new j({defines:Object.assign({},Ne.defines),uniforms:V.clone(Ne.uniforms),vertexShader:Ne.vertexShader,fragmentShader:Ne.fragmentShader,blending:B,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new hi,this.normalMaterial.blending=B,this.pdMaterial=new j({defines:Object.assign({},Oe.defines),uniforms:V.clone(Oe.uniforms),vertexShader:Oe.vertexShader,fragmentShader:Oe.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new j({defines:Object.assign({},Ue.defines),uniforms:V.clone(Ue.uniforms),vertexShader:Ue.vertexShader,fragmentShader:Ue.fragmentShader,blending:B}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new j({uniforms:V.clone(de.uniforms),vertexShader:de.vertexShader,fragmentShader:de.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Ct,blendDst:Ee,blendEquation:be,blendSrcAlpha:yt,blendDstAlpha:Ee,blendEquationAlpha:be}),this.blendMaterial=new j({uniforms:V.clone(Je.uniforms),vertexShader:Je.vertexShader,fragmentShader:Je.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Ht,blendSrc:Ct,blendDst:Ee,blendEquation:be,blendSrcAlpha:yt,blendDstAlpha:Ee,blendEquationAlpha:be}),this._fsQuad=new ee(null),this._originalClearColor=new ne,this.setGBuffer(o?o.depthTexture:void 0,o?o.normalTexture:void 0),r!==void 0&&this.updateGtaoMaterial(r),n!==void 0&&this.updatePdMaterial(n)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let s=new ci;s.format=ti,s.type=Jt,this.normalRenderTarget=new q(this.width,this.height,{minFilter:bt,magFilter:bt,type:W,depthTexture:s})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let i=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Nt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,i){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case a.OUTPUT.Off:break;case a.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case a.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case a.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case a.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case a.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case a.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,i,s,o){e.getClearColor(this._originalClearColor);let r=e.getClearAlpha(),n=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,s!=null&&(e.setClearColor(s),e.setClearAlpha(o||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=n,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_renderOverride(e,t,i,s,o){e.getClearColor(this._originalClearColor);let r=e.getClearAlpha(),n=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,s=t.clearColor||s,o=t.clearAlpha||o,s!=null&&(e.setClearColor(s),e.setClearAlpha(o||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=n,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(i){(i.isPoints||i.isLine||i.isLine2)&&i.visible&&(i.visible=!1,t.push(i))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new et,i=e*e*4,s=new Uint8Array(i);for(let r=0;r<e;r++)for(let n=0;n<e;n++){let f=r,l=n;s[(r*e+n)*4]=(t.noise(f,l)*.5+.5)*255,s[(r*e+n)*4+1]=(t.noise(f+e,l)*.5+.5)*255,s[(r*e+n)*4+2]=(t.noise(f,l+e)*.5+.5)*255,s[(r*e+n)*4+3]=(t.noise(f+e,l+e)*.5+.5)*255}let o=new Xe(s,e,e,ei,$t);return o.wrapS=le,o.wrapT=le,o.needsUpdate=!0,o}};ze.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Le={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var tt=class extends I{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(Le.uniforms),this.material=new fi({name:Le.name,uniforms:this.uniforms,vertexShader:Le.vertexShader,fragmentShader:Le.fragmentShader}),this._fsQuad=new ee(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},si.getTransfer(this._outputColorSpace)===ii&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===qt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Xt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Yt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Kt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Zt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===We?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Qt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var U=document.querySelector("canvas"),Lt=document.querySelector("section"),me=document.querySelector("#play"),_,pe,he,w=new pi(69,1,.06,26);w.rotation.order="YXZ";w.position.set(De.x,1.58,De.z);w.rotation.set(De.pitch,De.yaw,0);var Y=new qe,zi,rt=new Set,L=!1,fe,N,Li=document.querySelector("#status"),ue=document.querySelector("#action"),Fi=document.querySelector("#crosshair"),Ii=document.querySelector("#tools"),it=document.querySelector("#interact"),Fe=document.querySelector("#grab"),Ut=document.querySelector("#rotate"),Ot=new xi;Ot.far=2.6;var G=new Mi(new ai,15774811);G.visible=!1;Y.add(G);var z=null,Ft=0,Ie=1.15,ke=!1,re=null,at=!1,st=0,ot=0;function lt(){pe?.active()||he?.active()||(ke=!1,L=!1,rt.clear(),re!==null&&U.hasPointerCapture(re)&&U.releasePointerCapture(re),re=null,_?.held&&ji(),Lt.hidden=!1,Li.hidden=!0,ue.hidden=!0,Fi.hidden=!0,Ii.hidden=!0,G.visible=!1,document.pointerLockElement===U&&document.exitPointerLock())}function ki(a){ke=!1,L=!0,Lt.hidden=!0,Li.hidden=a,ue.hidden=!1,Fi.hidden=!1,Ii.hidden=!1,U.focus({preventScroll:!0}),me.textContent="Wr\xF3\u0107 do spaceru"}function zt(){ke&&document.pointerLockElement!==U&&ki(!1)}function It(){if(!(me.disabled||L||ke||pe?.active()||he?.active())){U.focus({preventScroll:!0}),ke=!0;try{U.requestPointerLock()?.catch(zt)}catch{zt()}}}me.onclick=It;U.addEventListener("click",()=>{L&&!at?Vt():L||It(),at=!1});document.addEventListener("pointerlockerror",zt);document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===U?ki(!0):L&&lt()});window.addEventListener("blur",lt);window.addEventListener("keydown",a=>{if(L){if(a.code==="KeyK"&&!a.repeat)return pe.show();if(a.code==="KeyL"&&!a.repeat&&zi(),a.code==="Escape")return lt();a.repeat||(a.code==="KeyE"&&Vt(),a.code==="KeyG"&&Bi(),a.code==="KeyR"&&Gi(),["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(a.code)&&(a.preventDefault(),rt.add(a.code)))}});window.addEventListener("keyup",a=>rt.delete(a.code));function Vi(a,e){w.rotation.y-=a*.002,w.rotation.x=He.clamp(w.rotation.x-e*.002,-1.48,1.48)}document.addEventListener("mousemove",a=>{L&&document.pointerLockElement===U&&Vi(a.movementX,a.movementY)});U.addEventListener("pointerdown",a=>{!L||document.pointerLockElement||!a.isPrimary||a.button!==0||(U.setPointerCapture(a.pointerId),re=a.pointerId,at=!1,st=a.clientX,ot=a.clientY)});U.addEventListener("pointermove",a=>{a.pointerId===re&&(Math.abs(a.clientX-st)+Math.abs(a.clientY-ot)>2&&(at=!0),Vi(a.clientX-st,a.clientY-ot),st=a.clientX,ot=a.clientY)});U.addEventListener("lostpointercapture",()=>{re=null});function es(a){let e=(...s)=>s.some(o=>rt.has(o))?1:0,t=e("KeyW","ArrowUp")-e("KeyS","ArrowDown"),i=e("KeyD","ArrowRight")-e("KeyA","ArrowLeft");!t&&!i||_.walk(w.position,w.rotation.y,i,t,1.65*a)}function nt(){let a=_.held;if(a){ue.textContent=`${a.userData.label} \xB7 G postaw \xB7 R obr\xF3\u0107 \xB7 K\xF3\u0142ko zmie\u0144 odleg\u0142o\u015B\u0107`,Fe.textContent="G \xB7 Postaw",Fe.disabled=!1,Ut.disabled=!1,it.disabled=!0;return}Fe.textContent="G \xB7 Przenie\u015B",Ut.disabled=!0;let e=z?.kind==="door"||z?.kind==="cabinet";it.disabled=!e;let t=z?.ref.userData,i=t?.linked?t.target?"Schowaj":"Wysu\u0144":t?.target?"Zamknij":"Otw\xF3rz";it.textContent="E \xB7 "+i,Fe.disabled=z?.kind!=="furniture",z?e?ue.textContent=`${t.label||"Drzwi"} \xB7 ${i} \xB7 E / klik`:ue.textContent=`${z.ref.userData.label} \xB7 G przenie\u015B`:ue.textContent="Wyceluj w drzwi, szafk\u0119 lub mebel"}function kt(){if(_.held){nt();return}w.updateMatrixWorld(),Ot.setFromCamera(new H(0,0),w),z=_.pick(Ot),G.visible=!!z,z?.ref.userData.bounds?G.box.copy(z.ref.userData.bounds):z&&G.box.setFromObject(z.ref),nt()}function Vt(){L&&(kt(),_.toggleDoor(z),nt())}function Bi(){if(L){if(_.held)return ji();_.grab(z)&&(Ft=_.held.rotation.y,Ie=1.15,z=null,G.visible=!1,nt())}}function ji(){_.release(),G.material.color.set(15774811),N.shadowMap.needsUpdate=!0,kt()}function Gi(){_.held&&(Ft+=yi,Wi())}function Wi(){if(!_.held)return;let a=w.getWorldDirection(new O).setY(0).normalize(),e=w.position.x+a.x*Ie,t=w.position.z+a.z*Ie,i=_.moveHeld(w.position,e,t,Ft);G.visible=!0,G.material.color.set(i?9167805:16744796),G.box.setFromObject(_.held)}U.addEventListener("wheel",a=>{!L||!_.held||(a.preventDefault(),Ie=He.clamp(Ie-a.deltaY*.002,.5,3))},{passive:!1});it.onclick=Vt;Fe.onclick=Bi;Ut.onclick=Gi;document.querySelector("#reset").onclick=Ci;function ts(){Y.add(...Ai(a=>{let e=new Re(a,{color:16382198,textureWidth:640,textureHeight:640,clipBias:.001,multisample:0}),t=e.onBeforeRender;return e.onBeforeRender=function(i,s,o,...r){o===w&&!s.overrideMaterial&&t.call(this,i,s,o,...r)},e}))}async function is(){N=new wi({canvas:U,antialias:!0,powerPreference:"high-performance"}),N.setPixelRatio(Math.min(devicePixelRatio,1.5)),N.shadowMap.enabled=!0,N.shadowMap.type=jt,N.toneMapping=We,N.toneMappingExposure=1;let a=new Si(N),e=new Ye;Y.environment=a.fromScene(e,.045).texture,Y.environmentIntensity=.25,a.dispose(),e.dispose();let t=new q(innerWidth,innerHeight,{type:W,samples:Math.min(4,N.capabilities.maxSamples)});fe=new Ze(N,t),fe.addPass(new $e(Y,w));let i=new ze(Y,w);i.normalMaterial.side=Wt,i.blendIntensity=.45,i.updateGtaoMaterial({radius:.22,samples:12,thickness:.15,scale:1.2,distanceFallOff:1}),fe.addPass(i),fe.addPass(new tt);function s(){N.setSize(innerWidth,innerHeight,!1),fe.setSize(innerWidth,innerHeight),w.aspect=innerWidth/innerHeight,w.updateProjectionMatrix(),pe?.previewTarget(),he?.resize()}window.addEventListener("resize",s),s();let[o,r]=await Promise.all([bi("./model/"),Pi("./model/")]);_=o;let n=_.spawn();w.position.set(n.x,1.58,n.z),zi=Ti(Y,_,r,!1);let f=Ei(_.root);Y.add(_.root),N.shadowMap.autoUpdate=!1,Ni(N,Y,_),ts();let l=w.clone(),m;pe=Ri(f,{open(){m=L,lt(),l.copy(w)},preview:(h,u)=>Di(w,h,u),close(){w.copy(l),w.aspect=innerWidth/innerHeight,w.updateProjectionMatrix(),m&&It()}}),he=Ui(_,w,Lt),_i&&!pe.active()&&(document.querySelector("#quest")?.setAttribute("href","./vr/?pokaz=thermomix"),he.show()),N.shadowMap.needsUpdate=!0;let g=performance.now(),x=0;N.setAnimationLoop(h=>{let u=He.clamp((h-g)/1e3,0,.12);L&&(es(u),Wi(),h-x>100&&(kt(),x=h)),(_.animate(u)||_.held)&&(N.shadowMap.needsUpdate=!0,he.update()),g=h,fe.render()}),me.disabled=!1,me.textContent="Wejd\u017A do mieszkania"}/OculusBrowser/i.test(navigator.userAgent)&&document.querySelector("#quest")&&!location.search.includes("desktop")?location.replace("./vr/"+location.search):is().catch(a=>{me.textContent="B\u0142\u0105d wczytywania modelu",document.querySelector("#error").textContent=a.message});
