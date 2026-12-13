import{A as Ge,Aa as bi,B as H,C as L,Ca as Di,D as ti,E as Et,F as q,G as X,H as ii,J as re,K as We,L as si,M as bt,O as ai,P as oi,R as k,S as He,T as ri,X as ni,Y as li,a as Vt,aa as V,b as Bt,ba as j,c as jt,ca as ci,d as B,da as Dt,e as Gt,ea as di,f as Ce,fa as fi,g as ye,ga as hi,h as _t,ha as ui,i as Ct,ia as pi,ja as mi,k as Wt,ka as vi,l as Ht,la as gi,m as qt,ma as xi,n as Xt,na as Mi,o as Yt,oa as Si,p as Kt,pa as wi,q as je,qa as qe,r as le,ra as Pi,s as yt,sa as Ti,t as Qt,ta as _i,u as W,v as Zt,w as $t,x as Jt,xa as Ci,ya as yi,z as ei,za as Ei}from"./shared.js";var Ee=class o extends k{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let a=this,i=t.color!==void 0?new re(t.color):new re(8355711),s=t.textureWidth||512,n=t.textureHeight||512,r=t.clipBias||0,u=t.shader||o.ReflectorShader,l=t.multisample!==void 0?t.multisample:4,m=new oi,x=new L,P=new L,h=new L,M=new X,D=new L(0,0,-1),w=new Et,A=new L,_=new L,v=new Et,S=new X,y=new q(s,n,{samples:l,type:W}),E=new j({name:u.name!==void 0?u.name:"unspecified",uniforms:V.clone(u.uniforms),fragmentShader:u.fragmentShader,vertexShader:u.vertexShader});E.uniforms.tDiffuse.value=y.texture,E.uniforms.color.value=i,E.uniforms.textureMatrix.value=S,this.material=E,this.onBeforeRender=function(f,b,p){let c=this.getReflectionCamera(p);if(P.setFromMatrixPosition(a.matrixWorld),h.setFromMatrixPosition(p.matrixWorld),M.extractRotation(a.matrixWorld),x.set(0,0,1),x.applyMatrix4(M),A.subVectors(P,h),A.dot(x)>0===!0&&this.forceUpdate===!1)return;A.reflect(x).negate(),A.add(P),M.extractRotation(p.matrixWorld),D.set(0,0,-1),D.applyMatrix4(M),D.add(h),_.subVectors(P,D),_.reflect(x).negate(),_.add(P),c.position.copy(A),c.up.set(0,1,0),c.up.applyMatrix4(M),c.up.reflect(x),c.lookAt(_),c.far=p.far,c.updateMatrixWorld(),c.projectionMatrix.copy(p.projectionMatrix),c.projectionMatrix.elements[8]*=-1,c.projectionMatrix.elements[12]*=-1,S.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),S.multiply(c.projectionMatrix),S.multiply(c.matrixWorldInverse),S.multiply(a.matrixWorld),m.setFromNormalAndCoplanarPoint(x,P),m.applyMatrix4(c.matrixWorldInverse),w.set(m.normal.x,m.normal.y,m.normal.z,m.constant);let d=c.projectionMatrix;c.isOrthographicCamera?(v.x=(Math.sign(w.x)+d.elements[8])/d.elements[0],v.y=(Math.sign(w.y)+d.elements[9])/d.elements[5],v.z=-p.far,v.w=1):(v.x=(Math.sign(w.x)+d.elements[8])/d.elements[0],v.y=(Math.sign(w.y)+d.elements[9])/d.elements[5],v.z=-1,v.w=(1+d.elements[10])/d.elements[14]),w.multiplyScalar(2/w.dot(v)),d.elements[2]=w.x,d.elements[6]=w.y,c.isOrthographicCamera?(d.elements[10]=w.z-r,d.elements[14]=w.w-1):(d.elements[10]=w.z+1-r,d.elements[14]=w.w),a.visible=!1;let F=f.getRenderTarget(),te=f.xr.enabled,ie=f.shadowMap.autoUpdate;f.xr.enabled=!1,f.shadowMap.autoUpdate=!1,f.setRenderTarget(y),f.state.buffers.depth.setMask(!0),f.autoClear===!1&&f.clear(),f.render(b,c),f.xr.enabled=te,f.shadowMap.autoUpdate=ie,f.setRenderTarget(F);let K=p.viewport;K!==void 0&&f.state.viewport(K),a.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return y},this.dispose=function(){y.dispose(),a.material.dispose()},this.getReflectionCamera=function(f){let b=this._reflectionCameras.get(f);return b===void 0&&(b=f.clone(),this._reflectionCameras.set(f,b)),b}}};Ee.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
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

		}`};var Xe=class extends We{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new li;e.deleteAttribute("uv");let t=new Dt({side:Bt}),a=new Dt,i=new ui(16777215,900,28,2);i.position.set(.418,16.199,.3),this.add(i);let s=new k(e,t);s.position.set(-.757,13.219,.717),s.scale.set(31.713,28.305,28.591),this.add(s);let n=new ri(e,a,6),r=new ii;r.position.set(-10.906,2.009,1.846),r.rotation.set(0,-.195,0),r.scale.set(2.328,7.905,4.651),r.updateMatrix(),n.setMatrixAt(0,r.matrix),r.position.set(-5.607,-.754,-.758),r.rotation.set(0,.994,0),r.scale.set(1.97,1.534,3.955),r.updateMatrix(),n.setMatrixAt(1,r.matrix),r.position.set(6.167,.857,7.803),r.rotation.set(0,.561,0),r.scale.set(3.927,6.285,3.687),r.updateMatrix(),n.setMatrixAt(2,r.matrix),r.position.set(-2.017,.018,6.124),r.rotation.set(0,.333,0),r.scale.set(2.002,4.566,2.064),r.updateMatrix(),n.setMatrixAt(3,r.matrix),r.position.set(2.291,-.756,-2.621),r.rotation.set(0,-.286,0),r.scale.set(1.546,1.552,1.496),r.updateMatrix(),n.setMatrixAt(4,r.matrix),r.position.set(-2.193,-.369,-5.547),r.rotation.set(0,.516,0),r.scale.set(3.875,3.487,2.986),r.updateMatrix(),n.setMatrixAt(5,r.matrix),this.add(n);let u=new k(e,ce(50));u.position.set(-16.116,14.37,8.208),u.scale.set(.1,2.428,2.739),this.add(u);let l=new k(e,ce(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let m=new k(e,ce(17));m.position.set(14.904,12.198,-1.832),m.scale.set(.15,4.265,6.331),this.add(m);let x=new k(e,ce(43));x.position.set(-.462,8.89,14.52),x.scale.set(4.38,5.441,.088),this.add(x);let P=new k(e,ce(20));P.position.set(3.235,11.486,-12.541),P.scale.set(2.5,2,.1),this.add(P);let h=new k(e,ce(100));h.position.set(0,20,0),h.scale.set(1,.1,1),this.add(h)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function ce(o){return new fi({color:0,emissive:16777215,emissiveIntensity:o})}var de={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var I=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Xi=new pi(-1,1,1,-1,0,1),Rt=class extends ai{constructor(){super(),this.setAttribute("position",new bt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new bt([0,2,0,0,2,0],2))}},Yi=new Rt,ee=class{constructor(e){this._mesh=new k(Yi,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Xi)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Ye=class extends I{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof j?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new j({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ee(this.material)}render(e,t,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var be=class extends I{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,a){let i=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let n,r;this.inverse?(n=0,r=1):(n=1,r=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),s.buffers.stencil.setFunc(i.ALWAYS,n,4294967295),s.buffers.stencil.setClear(r),s.buffers.stencil.setLocked(!0),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(i.EQUAL,1,4294967295),s.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),s.buffers.stencil.setLocked(!0)}},Ke=class extends I{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Qe=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let a=e.getSize(new H);this._width=a.width,this._height=a.height,t=new q(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:W}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ye(de),this.copyPass.material.blending=B,this.timer=new mi}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),a=!1;for(let i=0,s=this.passes.length;i<s;i++){let n=this.passes[i];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,a),n.needsSwap){if(a){let r=this.renderer.getContext(),u=this.renderer.state.buffers.stencil;u.setFunc(r.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),u.setFunc(r.EQUAL,1,4294967295)}this.swapBuffers()}be!==void 0&&(n instanceof be?a=!0:n instanceof Ke&&(a=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new H);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let a=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(a,i),this.renderTarget2.setSize(a,i);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(a,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Ze=class extends I{constructor(e,t,a=null,i=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=a,this.clearColor=i,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new re}render(e,t,a){let i=e.autoClear;e.autoClear=!1;let s,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=i}};var De={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new X},cameraProjectionMatrixInverse:{value:new X},cameraWorldMatrix:{value:new X},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new L(-1,-1,-1)},sceneBoxMax:{value:new L(1,1,1)}},vertexShader:`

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
		}`},Re={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},$e={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function Ri(o=5){let e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=Ki(e),a=t.length,i=new Uint8Array(a*4);for(let n=0;n<a;++n){let r=t[n],u=2*Math.PI*r/a,l=new L(Math.cos(u),Math.sin(u),0).normalize();i[n*4]=(l.x*.5+.5)*255,i[n*4+1]=(l.y*.5+.5)*255,i[n*4+2]=127,i[n*4+3]=255}let s=new He(i,e,e);return s.wrapS=le,s.wrapT=le,s.needsUpdate=!0,s}function Ki(o){let e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=e*e,a=Array(t).fill(0),i=Math.floor(e/2),s=e-1;for(let n=1;n<=t;){if(i===-1&&s===e?(s=e-2,i=0):(s===e&&(s=0),i<0&&(i=e-1)),a[i*e+s]!==0){s-=2,i++;continue}else a[i*e+s]=n++;s++,i--}return a}var Ae={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:At(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraProjectionMatrixInverse:{value:new X},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function At(o,e,t){let a=Qi(o,e,t),i="vec3[SAMPLES](";for(let s=0;s<o;s++){let n=a[s];i+=`vec3(${n.x}, ${n.y}, ${n.z})${s<o-1?",":")"}`}return i}function Qi(o,e,t){let a=[];for(let i=0;i<o;i++){let s=2*Math.PI*e*i/o,n=Math.pow(i/(o-1),t);a.push(new L(Math.cos(s),Math.sin(s),n))}return a}var Je=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let a,i,s,n=.5*(Math.sqrt(3)-1),r=(e+t)*n,u=Math.floor(e+r),l=Math.floor(t+r),m=(3-Math.sqrt(3))/6,x=(u+l)*m,P=u-x,h=l-x,M=e-P,D=t-h,w,A;M>D?(w=1,A=0):(w=0,A=1);let _=M-w+m,v=D-A+m,S=M-1+2*m,y=D-1+2*m,E=u&255,f=l&255,b=this.perm[E+this.perm[f]]%12,p=this.perm[E+w+this.perm[f+A]]%12,c=this.perm[E+1+this.perm[f+1]]%12,C=.5-M*M-D*D;C<0?a=0:(C*=C,a=C*C*this._dot(this.grad3[b],M,D));let d=.5-_*_-v*v;d<0?i=0:(d*=d,i=d*d*this._dot(this.grad3[p],_,v));let F=.5-S*S-y*y;return F<0?s=0:(F*=F,s=F*F*this._dot(this.grad3[c],S,y)),70*(a+i+s)}noise3d(e,t,a){let i,s,n,r,l=(e+t+a)*.3333333333333333,m=Math.floor(e+l),x=Math.floor(t+l),P=Math.floor(a+l),h=1/6,M=(m+x+P)*h,D=m-M,w=x-M,A=P-M,_=e-D,v=t-w,S=a-A,y,E,f,b,p,c;_>=v?v>=S?(y=1,E=0,f=0,b=1,p=1,c=0):_>=S?(y=1,E=0,f=0,b=1,p=0,c=1):(y=0,E=0,f=1,b=1,p=0,c=1):v<S?(y=0,E=0,f=1,b=0,p=1,c=1):_<S?(y=0,E=1,f=0,b=0,p=1,c=1):(y=0,E=1,f=0,b=1,p=1,c=0);let C=_-y+h,d=v-E+h,F=S-f+h,te=_-b+2*h,ie=v-p+2*h,K=S-c+2*h,pe=_-1+3*h,me=v-1+3*h,N=S-1+3*h,se=m&255,ae=x&255,oe=P&255,Ie=this.perm[se+this.perm[ae+this.perm[oe]]]%12,ke=this.perm[se+y+this.perm[ae+E+this.perm[oe+f]]]%12,Ve=this.perm[se+b+this.perm[ae+p+this.perm[oe+c]]]%12,Be=this.perm[se+1+this.perm[ae+1+this.perm[oe+1]]]%12,Q=.6-_*_-v*v-S*S;Q<0?i=0:(Q*=Q,i=Q*Q*this._dot3(this.grad3[Ie],_,v,S));let Z=.6-C*C-d*d-F*F;Z<0?s=0:(Z*=Z,s=Z*Z*this._dot3(this.grad3[ke],C,d,F));let $=.6-te*te-ie*ie-K*K;$<0?n=0:($*=$,n=$*$*this._dot3(this.grad3[Ve],te,ie,K));let J=.6-pe*pe-me*me-N*N;return J<0?r=0:(J*=J,r=J*J*this._dot3(this.grad3[Be],pe,me,N)),32*(i+s+n+r)}noise4d(e,t,a,i){let s=this.grad4,n=this.simplex,r=this.perm,u=(Math.sqrt(5)-1)/4,l=(5-Math.sqrt(5))/20,m,x,P,h,M,D=(e+t+a+i)*u,w=Math.floor(e+D),A=Math.floor(t+D),_=Math.floor(a+D),v=Math.floor(i+D),S=(w+A+_+v)*l,y=w-S,E=A-S,f=_-S,b=v-S,p=e-y,c=t-E,C=a-f,d=i-b,F=p>c?32:0,te=p>C?16:0,ie=c>C?8:0,K=p>d?4:0,pe=c>d?2:0,me=C>d?1:0,N=F+te+ie+K+pe+me,se=n[N][0]>=3?1:0,ae=n[N][1]>=3?1:0,oe=n[N][2]>=3?1:0,Ie=n[N][3]>=3?1:0,ke=n[N][0]>=2?1:0,Ve=n[N][1]>=2?1:0,Be=n[N][2]>=2?1:0,Q=n[N][3]>=2?1:0,Z=n[N][0]>=1?1:0,$=n[N][1]>=1?1:0,J=n[N][2]>=1?1:0,kt=n[N][3]>=1?1:0,lt=p-se+l,ct=c-ae+l,dt=C-oe+l,ft=d-Ie+l,ht=p-ke+2*l,ut=c-Ve+2*l,pt=C-Be+2*l,mt=d-Q+2*l,vt=p-Z+3*l,gt=c-$+3*l,xt=C-J+3*l,Mt=d-kt+3*l,St=p-1+4*l,wt=c-1+4*l,Pt=C-1+4*l,Tt=d-1+4*l,ve=w&255,ge=A&255,xe=_&255,Me=v&255,ji=r[ve+r[ge+r[xe+r[Me]]]]%32,Gi=r[ve+se+r[ge+ae+r[xe+oe+r[Me+Ie]]]]%32,Wi=r[ve+ke+r[ge+Ve+r[xe+Be+r[Me+Q]]]]%32,Hi=r[ve+Z+r[ge+$+r[xe+J+r[Me+kt]]]]%32,qi=r[ve+1+r[ge+1+r[xe+1+r[Me+1]]]]%32,Se=.6-p*p-c*c-C*C-d*d;Se<0?m=0:(Se*=Se,m=Se*Se*this._dot4(s[ji],p,c,C,d));let we=.6-lt*lt-ct*ct-dt*dt-ft*ft;we<0?x=0:(we*=we,x=we*we*this._dot4(s[Gi],lt,ct,dt,ft));let Pe=.6-ht*ht-ut*ut-pt*pt-mt*mt;Pe<0?P=0:(Pe*=Pe,P=Pe*Pe*this._dot4(s[Wi],ht,ut,pt,mt));let Te=.6-vt*vt-gt*gt-xt*xt-Mt*Mt;Te<0?h=0:(Te*=Te,h=Te*Te*this._dot4(s[Hi],vt,gt,xt,Mt));let _e=.6-St*St-wt*wt-Pt*Pt-Tt*Tt;return _e<0?M=0:(_e*=_e,M=_e*_e*this._dot4(s[qi],St,wt,Pt,Tt)),27*(m+x+P+h+M)}_dot(e,t,a){return e[0]*t+e[1]*a}_dot3(e,t,a,i){return e[0]*t+e[1]*a+e[2]*i}_dot4(e,t,a,i,s){return e[0]*t+e[1]*a+e[2]*i+e[3]*s}};var Ne=class o extends I{constructor(e,t,a=512,i=512,s,n,r){super(),this.width=a,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ri(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new q(this.width,this.height,{type:W,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new j({defines:Object.assign({},De.defines),uniforms:V.clone(De.uniforms),vertexShader:De.vertexShader,fragmentShader:De.fragmentShader,blending:B,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new di,this.normalMaterial.blending=B,this.pdMaterial=new j({defines:Object.assign({},Ae.defines),uniforms:V.clone(Ae.uniforms),vertexShader:Ae.vertexShader,fragmentShader:Ae.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new j({defines:Object.assign({},Re.defines),uniforms:V.clone(Re.uniforms),vertexShader:Re.vertexShader,fragmentShader:Re.fragmentShader,blending:B}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new j({uniforms:V.clone(de.uniforms),vertexShader:de.vertexShader,fragmentShader:de.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Ct,blendDst:ye,blendEquation:Ce,blendSrcAlpha:_t,blendDstAlpha:ye,blendEquationAlpha:Ce}),this.blendMaterial=new j({uniforms:V.clone($e.uniforms),vertexShader:$e.vertexShader,fragmentShader:$e.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Gt,blendSrc:Ct,blendDst:ye,blendEquation:Ce,blendSrcAlpha:_t,blendDstAlpha:ye,blendEquationAlpha:Ce}),this._fsQuad=new ee(null),this._originalClearColor=new re,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),n!==void 0&&this.updateGtaoMaterial(n),r!==void 0&&this.updatePdMaterial(r)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let i=new ni;i.format=Jt,i.type=Zt,this.normalRenderTarget=new q(this.width,this.height,{minFilter:yt,magFilter:yt,type:W,depthTexture:i})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let a=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=a,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=a,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=At(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,a){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case o.OUTPUT.Off:break;case o.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=a.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=a.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,a,i,s){e.getClearColor(this._originalClearColor);let n=e.getClearAlpha(),r=e.autoClear;e.setRenderTarget(a),e.autoClear=!1,i!=null&&(e.setClearColor(i),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=r,e.setClearColor(this._originalClearColor),e.setClearAlpha(n)}_renderOverride(e,t,a,i,s){e.getClearColor(this._originalClearColor);let n=e.getClearAlpha(),r=e.autoClear;e.setRenderTarget(a),e.autoClear=!1,i=t.clearColor||i,s=t.clearAlpha||s,i!=null&&(e.setClearColor(i),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=r,e.setClearColor(this._originalClearColor),e.setClearAlpha(n)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(a){(a.isPoints||a.isLine||a.isLine2)&&a.visible&&(a.visible=!1,t.push(a))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Je,a=e*e*4,i=new Uint8Array(a);for(let n=0;n<e;n++)for(let r=0;r<e;r++){let u=n,l=r;i[(n*e+r)*4]=(t.noise(u,l)*.5+.5)*255,i[(n*e+r)*4+1]=(t.noise(u+e,l)*.5+.5)*255,i[(n*e+r)*4+2]=(t.noise(u,l+e)*.5+.5)*255,i[(n*e+r)*4+3]=(t.noise(u+e,l+e)*.5+.5)*255}let s=new He(i,e,e,$t,Qt);return s.wrapS=le,s.wrapT=le,s.needsUpdate=!0,s}};Ne.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ue={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var et=class extends I{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(Ue.uniforms),this.material=new ci({name:Ue.name,uniforms:this.uniforms,vertexShader:Ue.vertexShader,fragmentShader:Ue.fragmentShader}),this._fsQuad=new ee(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ti.getTransfer(this._outputColorSpace)===ei&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Wt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ht?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===qt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Xt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Kt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===je?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Yt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var O=document.querySelector("canvas"),Ai=document.querySelector("section"),ue=document.querySelector("#play"),T,Le,g=new hi(69,1,.06,26);g.rotation.order="YXZ";g.position.set(qe.x,1.58,qe.z);g.rotation.set(-.23,qe.yaw,0);var Y=new We,Ni,rt=new Set,z=!1,fe,U,Ui=document.querySelector("#status"),he=document.querySelector("#action"),Oi=document.querySelector("#crosshair"),Li=document.querySelector("#tools"),tt=document.querySelector("#interact"),Oe=document.querySelector("#grab"),Nt=document.querySelector("#rotate"),Ut=new vi;Ut.far=2.6;var G=new gi(new si,15774811);G.visible=!1;Y.add(G);var R=null,Lt=0,ze=1.15,Fe=!1,ne=null,at=!1,it=0,st=0;function nt(){Le?.active()||(Fe=!1,z=!1,rt.clear(),ne!==null&&O.hasPointerCapture(ne)&&O.releasePointerCapture(ne),ne=null,T?.held&&ki(),Ai.hidden=!1,Ui.hidden=!0,he.hidden=!0,Oi.hidden=!0,Li.hidden=!0,G.visible=!1,document.pointerLockElement===O&&document.exitPointerLock())}function zi(o){Fe=!1,z=!0,Ai.hidden=!0,Ui.hidden=o,he.hidden=!1,Oi.hidden=!1,Li.hidden=!1,O.focus({preventScroll:!0}),ue.textContent="Wr\xF3\u0107 do spaceru"}function Ot(){Fe&&document.pointerLockElement!==O&&zi(!1)}function zt(){if(!(ue.disabled||z||Fe||Le?.active())){O.focus({preventScroll:!0}),Fe=!0;try{O.requestPointerLock()?.catch(Ot)}catch{Ot()}}}ue.onclick=zt;O.addEventListener("click",()=>{z&&!at?It():z||zt(),at=!1});document.addEventListener("pointerlockerror",Ot);document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===O?zi(!0):z&&nt()});window.addEventListener("blur",nt);window.addEventListener("keydown",o=>{if(z){if(o.code==="KeyK"&&!o.repeat)return Le.show();if(o.code==="KeyL"&&!o.repeat&&Ni(),o.code==="Escape")return nt();o.repeat||(o.code==="KeyE"&&It(),o.code==="KeyG"&&Ii(),o.code==="KeyR"&&Vi(),["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(o.code)&&(o.preventDefault(),rt.add(o.code)))}});window.addEventListener("keyup",o=>rt.delete(o.code));function Fi(o,e){g.rotation.y-=o*.002,g.rotation.x=Ge.clamp(g.rotation.x-e*.002,-1.48,1.48)}document.addEventListener("mousemove",o=>{z&&document.pointerLockElement===O&&Fi(o.movementX,o.movementY)});O.addEventListener("pointerdown",o=>{!z||document.pointerLockElement||!o.isPrimary||o.button!==0||(O.setPointerCapture(o.pointerId),ne=o.pointerId,at=!1,it=o.clientX,st=o.clientY)});O.addEventListener("pointermove",o=>{o.pointerId===ne&&(Math.abs(o.clientX-it)+Math.abs(o.clientY-st)>2&&(at=!0),Fi(o.clientX-it,o.clientY-st),it=o.clientX,st=o.clientY)});O.addEventListener("lostpointercapture",()=>{ne=null});function Zi(o){let e=(...i)=>i.some(s=>rt.has(s))?1:0,t=e("KeyW","ArrowUp")-e("KeyS","ArrowDown"),a=e("KeyD","ArrowRight")-e("KeyA","ArrowLeft");!t&&!a||T.walk(g.position,g.rotation.y,a,t,1.65*o)}function ot(){let o=T.held;if(o){he.textContent=`${o.userData.label} \xB7 G postaw \xB7 R obr\xF3\u0107 \xB7 K\xF3\u0142ko zmie\u0144 odleg\u0142o\u015B\u0107`,Oe.textContent="G \xB7 Postaw",Oe.disabled=!1,Nt.disabled=!1,tt.disabled=!0;return}Oe.textContent="G \xB7 Przenie\u015B",Nt.disabled=!0;let e=R?.kind==="door"||R?.kind==="cabinet";tt.disabled=!e,tt.textContent=e&&R.ref.userData.target?"E \xB7 Zamknij":"E \xB7 Otw\xF3rz",Oe.disabled=R?.kind!=="furniture",R?e?he.textContent=`${R.ref.userData.label||"Drzwi"} \xB7 ${R.ref.userData.target?"Zamknij":"Otw\xF3rz"} \xB7 E / klik`:he.textContent=`${R.ref.userData.label} \xB7 G przenie\u015B`:he.textContent="Wyceluj w drzwi, szafk\u0119 lub mebel"}function Ft(){if(T.held){ot();return}g.updateMatrixWorld(),Ut.setFromCamera(new H(0,0),g),R=T.pick(Ut),G.visible=!!R,R?.ref.userData.bounds?G.box.copy(R.ref.userData.bounds):R&&G.box.setFromObject(R.ref),ot()}function It(){z&&(Ft(),T.toggleDoor(R),ot())}function Ii(){if(z){if(T.held)return ki();T.grab(R)&&(Lt=T.held.rotation.y,ze=1.15,R=null,G.visible=!1,ot())}}function ki(){T.release(),G.material.color.set(15774811),U.shadowMap.needsUpdate=!0,Ft()}function Vi(){T.held&&(Lt+=Pi,Bi())}function Bi(){if(!T.held)return;let o=g.getWorldDirection(new L).setY(0).normalize(),e=g.position.x+o.x*ze,t=g.position.z+o.z*ze,a=T.moveHeld(g.position,e,t,Lt);G.visible=!0,G.material.color.set(a?9167805:16744796),G.box.setFromObject(T.held)}O.addEventListener("wheel",o=>{!z||!T.held||(o.preventDefault(),ze=Ge.clamp(ze-o.deltaY*.002,.5,3))},{passive:!1});tt.onclick=It;Oe.onclick=Ii;Nt.onclick=Vi;document.querySelector("#reset").onclick=Ti;function $i(){Y.add(...bi(o=>{let e=new Ee(o,{color:16382198,textureWidth:640,textureHeight:640,clipBias:.001,multisample:0}),t=e.onBeforeRender;return e.onBeforeRender=function(a,i,s,...n){s===g&&!i.overrideMaterial&&t.call(this,a,i,s,...n)},e}))}async function Ji(){U=new Mi({canvas:O,antialias:!0,powerPreference:"high-performance"}),U.setPixelRatio(Math.min(devicePixelRatio,1.5)),U.shadowMap.enabled=!0,U.shadowMap.type=Vt,U.toneMapping=je,U.toneMappingExposure=1;let o=new xi(U),e=new Xe;Y.environment=o.fromScene(e,.045).texture,Y.environmentIntensity=.25,o.dispose(),e.dispose();let t=new q(innerWidth,innerHeight,{type:W,samples:Math.min(4,U.capabilities.maxSamples)});fe=new Qe(U,t),fe.addPass(new Ze(Y,g));let a=new Ne(Y,g);a.normalMaterial.side=jt,a.blendIntensity=.45,a.updateGtaoMaterial({radius:.22,samples:12,thickness:.15,scale:1.2,distanceFallOff:1}),fe.addPass(a),fe.addPass(new et);function i(){U.setSize(innerWidth,innerHeight,!1),fe.setSize(innerWidth,innerHeight),g.aspect=innerWidth/innerHeight,g.updateProjectionMatrix(),Le?.previewTarget()}window.addEventListener("resize",i),i();let[s,n]=await Promise.all([_i("./model/"),Si("./model/")]);T=s;let r=T.spawn();g.position.set(r.x,1.58,r.z),Ni=wi(Y,T,n,!1);let u=Ci(T.root);Y.add(T.root),U.shadowMap.autoUpdate=!1,Di(U,Y,T),$i();let l=g.clone(),m;Le=Ei(u,{open(){m=z,nt(),l.copy(g)},preview:(h,M)=>yi(g,h,M),close(){g.copy(l),g.aspect=innerWidth/innerHeight,g.updateProjectionMatrix(),m&&zt()}}),U.shadowMap.needsUpdate=!0;let x=performance.now(),P=0;U.setAnimationLoop(h=>{let M=Ge.clamp((h-x)/1e3,0,.12);z&&(Zi(M),Bi(),h-P>100&&(Ft(),P=h)),(T.animate(M)||T.held)&&(U.shadowMap.needsUpdate=!0),x=h,fe.render()}),ue.disabled=!1,ue.textContent="Wejd\u017A do mieszkania"}/OculusBrowser/i.test(navigator.userAgent)&&document.querySelector("#quest")&&!location.search.includes("desktop")?location.replace("./vr/"+location.search):Ji().catch(o=>{ue.textContent="B\u0142\u0105d wczytywania modelu",document.querySelector("#error").textContent=o.message});
