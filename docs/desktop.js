import{$ as ni,A as H,B as L,C as Jt,D as Ct,E as q,F as X,G as ei,I as re,J as Ge,K as ti,L as Et,N as ii,O as si,Q as k,R as We,S as ai,V as oi,W as ri,Z as V,_ as j,a as It,aa as yt,b as kt,ba as li,c as Vt,ca as ci,d as B,da as di,e as Bt,ea as fi,f as Ce,fa as hi,g as Ee,ga as ui,h as Pt,ha as pi,i as Tt,ia as mi,ja as vi,k as jt,ka as gi,l as Gt,la as xi,m as Wt,ma as Mi,n as Ht,na as He,o as qt,oa as Si,p as Xt,pa as wi,q as Be,qa as Pi,r as le,ra as Ti,s as _t,t as Yt,ta as _i,u as W,v as Qt,w as Kt,x as Zt,y as $t,z as je}from"./shared.js";var ye=class o extends k{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let a=this,i=t.color!==void 0?new re(t.color):new re(8355711),s=t.textureWidth||512,n=t.textureHeight||512,r=t.clipBias||0,h=t.shader||o.ReflectorShader,l=t.multisample!==void 0?t.multisample:4,u=new si,v=new L,T=new L,x=new L,_=new X,D=new L(0,0,-1),M=new Ct,A=new L,S=new L,m=new Ct,g=new X,E=new q(s,n,{samples:l,type:W}),y=new j({name:h.name!==void 0?h.name:"unspecified",uniforms:V.clone(h.uniforms),fragmentShader:h.fragmentShader,vertexShader:h.vertexShader});y.uniforms.tDiffuse.value=E.texture,y.uniforms.color.value=i,y.uniforms.textureMatrix.value=g,this.material=y,this.onBeforeRender=function(f,b,p){let c=this.getReflectionCamera(p);if(T.setFromMatrixPosition(a.matrixWorld),x.setFromMatrixPosition(p.matrixWorld),_.extractRotation(a.matrixWorld),v.set(0,0,1),v.applyMatrix4(_),A.subVectors(T,x),A.dot(v)>0===!0&&this.forceUpdate===!1)return;A.reflect(v).negate(),A.add(T),_.extractRotation(p.matrixWorld),D.set(0,0,-1),D.applyMatrix4(_),D.add(x),S.subVectors(T,D),S.reflect(v).negate(),S.add(T),c.position.copy(A),c.up.set(0,1,0),c.up.applyMatrix4(_),c.up.reflect(v),c.lookAt(S),c.far=p.far,c.updateMatrixWorld(),c.projectionMatrix.copy(p.projectionMatrix),c.projectionMatrix.elements[8]*=-1,c.projectionMatrix.elements[12]*=-1,g.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),g.multiply(c.projectionMatrix),g.multiply(c.matrixWorldInverse),g.multiply(a.matrixWorld),u.setFromNormalAndCoplanarPoint(v,T),u.applyMatrix4(c.matrixWorldInverse),M.set(u.normal.x,u.normal.y,u.normal.z,u.constant);let d=c.projectionMatrix;c.isOrthographicCamera?(m.x=(Math.sign(M.x)+d.elements[8])/d.elements[0],m.y=(Math.sign(M.y)+d.elements[9])/d.elements[5],m.z=-p.far,m.w=1):(m.x=(Math.sign(M.x)+d.elements[8])/d.elements[0],m.y=(Math.sign(M.y)+d.elements[9])/d.elements[5],m.z=-1,m.w=(1+d.elements[10])/d.elements[14]),M.multiplyScalar(2/M.dot(m)),d.elements[2]=M.x,d.elements[6]=M.y,c.isOrthographicCamera?(d.elements[10]=M.z-r,d.elements[14]=M.w-1):(d.elements[10]=M.z+1-r,d.elements[14]=M.w),a.visible=!1;let z=f.getRenderTarget(),te=f.xr.enabled,ie=f.shadowMap.autoUpdate;f.xr.enabled=!1,f.shadowMap.autoUpdate=!1,f.setRenderTarget(E),f.state.buffers.depth.setMask(!0),f.autoClear===!1&&f.clear(),f.render(b,c),f.xr.enabled=te,f.shadowMap.autoUpdate=ie,f.setRenderTarget(z);let Q=p.viewport;Q!==void 0&&f.state.viewport(Q),a.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return E},this.dispose=function(){E.dispose(),a.material.dispose()},this.getReflectionCamera=function(f){let b=this._reflectionCameras.get(f);return b===void 0&&(b=f.clone(),this._reflectionCameras.set(f,b)),b}}};ye.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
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

		}`};var qe=class extends Ge{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new ri;e.deleteAttribute("uv");let t=new yt({side:kt}),a=new yt,i=new fi(16777215,900,28,2);i.position.set(.418,16.199,.3),this.add(i);let s=new k(e,t);s.position.set(-.757,13.219,.717),s.scale.set(31.713,28.305,28.591),this.add(s);let n=new ai(e,a,6),r=new ei;r.position.set(-10.906,2.009,1.846),r.rotation.set(0,-.195,0),r.scale.set(2.328,7.905,4.651),r.updateMatrix(),n.setMatrixAt(0,r.matrix),r.position.set(-5.607,-.754,-.758),r.rotation.set(0,.994,0),r.scale.set(1.97,1.534,3.955),r.updateMatrix(),n.setMatrixAt(1,r.matrix),r.position.set(6.167,.857,7.803),r.rotation.set(0,.561,0),r.scale.set(3.927,6.285,3.687),r.updateMatrix(),n.setMatrixAt(2,r.matrix),r.position.set(-2.017,.018,6.124),r.rotation.set(0,.333,0),r.scale.set(2.002,4.566,2.064),r.updateMatrix(),n.setMatrixAt(3,r.matrix),r.position.set(2.291,-.756,-2.621),r.rotation.set(0,-.286,0),r.scale.set(1.546,1.552,1.496),r.updateMatrix(),n.setMatrixAt(4,r.matrix),r.position.set(-2.193,-.369,-5.547),r.rotation.set(0,.516,0),r.scale.set(3.875,3.487,2.986),r.updateMatrix(),n.setMatrixAt(5,r.matrix),this.add(n);let h=new k(e,ce(50));h.position.set(-16.116,14.37,8.208),h.scale.set(.1,2.428,2.739),this.add(h);let l=new k(e,ce(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new k(e,ce(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let v=new k(e,ce(43));v.position.set(-.462,8.89,14.52),v.scale.set(4.38,5.441,.088),this.add(v);let T=new k(e,ce(20));T.position.set(3.235,11.486,-12.541),T.scale.set(2.5,2,.1),this.add(T);let x=new k(e,ce(100));x.position.set(0,20,0),x.scale.set(1,.1,1),this.add(x)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function ce(o){return new ci({color:0,emissive:16777215,emissiveIntensity:o})}var de={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var F=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Gi=new hi(-1,1,1,-1,0,1),bt=class extends ii{constructor(){super(),this.setAttribute("position",new Et([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Et([0,2,0,0,2,0],2))}},Wi=new bt,ee=class{constructor(e){this._mesh=new k(Wi,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Gi)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Xe=class extends F{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof j?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new j({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ee(this.material)}render(e,t,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var be=class extends F{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,a){let i=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let n,r;this.inverse?(n=0,r=1):(n=1,r=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),s.buffers.stencil.setFunc(i.ALWAYS,n,4294967295),s.buffers.stencil.setClear(r),s.buffers.stencil.setLocked(!0),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(i.EQUAL,1,4294967295),s.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),s.buffers.stencil.setLocked(!0)}},Ye=class extends F{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Qe=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let a=e.getSize(new H);this._width=a.width,this._height=a.height,t=new q(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:W}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Xe(de),this.copyPass.material.blending=B,this.timer=new ui}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),a=!1;for(let i=0,s=this.passes.length;i<s;i++){let n=this.passes[i];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,a),n.needsSwap){if(a){let r=this.renderer.getContext(),h=this.renderer.state.buffers.stencil;h.setFunc(r.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),h.setFunc(r.EQUAL,1,4294967295)}this.swapBuffers()}be!==void 0&&(n instanceof be?a=!0:n instanceof Ye&&(a=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new H);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let a=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(a,i),this.renderTarget2.setSize(a,i);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(a,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Ke=class extends F{constructor(e,t,a=null,i=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=a,this.clearColor=i,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new re}render(e,t,a){let i=e.autoClear;e.autoClear=!1;let s,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=i}};var De={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new X},cameraProjectionMatrixInverse:{value:new X},cameraWorldMatrix:{value:new X},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new L(-1,-1,-1)},sceneBoxMax:{value:new L(1,1,1)}},vertexShader:`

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

		}`},Ze={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function Ci(o=5){let e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=Hi(e),a=t.length,i=new Uint8Array(a*4);for(let n=0;n<a;++n){let r=t[n],h=2*Math.PI*r/a,l=new L(Math.cos(h),Math.sin(h),0).normalize();i[n*4]=(l.x*.5+.5)*255,i[n*4+1]=(l.y*.5+.5)*255,i[n*4+2]=127,i[n*4+3]=255}let s=new We(i,e,e);return s.wrapS=le,s.wrapT=le,s.needsUpdate=!0,s}function Hi(o){let e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=e*e,a=Array(t).fill(0),i=Math.floor(e/2),s=e-1;for(let n=1;n<=t;){if(i===-1&&s===e?(s=e-2,i=0):(s===e&&(s=0),i<0&&(i=e-1)),a[i*e+s]!==0){s-=2,i++;continue}else a[i*e+s]=n++;s++,i--}return a}var Ae={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Dt(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraProjectionMatrixInverse:{value:new X},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Dt(o,e,t){let a=qi(o,e,t),i="vec3[SAMPLES](";for(let s=0;s<o;s++){let n=a[s];i+=`vec3(${n.x}, ${n.y}, ${n.z})${s<o-1?",":")"}`}return i}function qi(o,e,t){let a=[];for(let i=0;i<o;i++){let s=2*Math.PI*e*i/o,n=Math.pow(i/(o-1),t);a.push(new L(Math.cos(s),Math.sin(s),n))}return a}var $e=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let a,i,s,n=.5*(Math.sqrt(3)-1),r=(e+t)*n,h=Math.floor(e+r),l=Math.floor(t+r),u=(3-Math.sqrt(3))/6,v=(h+l)*u,T=h-v,x=l-v,_=e-T,D=t-x,M,A;_>D?(M=1,A=0):(M=0,A=1);let S=_-M+u,m=D-A+u,g=_-1+2*u,E=D-1+2*u,y=h&255,f=l&255,b=this.perm[y+this.perm[f]]%12,p=this.perm[y+M+this.perm[f+A]]%12,c=this.perm[y+1+this.perm[f+1]]%12,P=.5-_*_-D*D;P<0?a=0:(P*=P,a=P*P*this._dot(this.grad3[b],_,D));let d=.5-S*S-m*m;d<0?i=0:(d*=d,i=d*d*this._dot(this.grad3[p],S,m));let z=.5-g*g-E*E;return z<0?s=0:(z*=z,s=z*z*this._dot(this.grad3[c],g,E)),70*(a+i+s)}noise3d(e,t,a){let i,s,n,r,l=(e+t+a)*.3333333333333333,u=Math.floor(e+l),v=Math.floor(t+l),T=Math.floor(a+l),x=1/6,_=(u+v+T)*x,D=u-_,M=v-_,A=T-_,S=e-D,m=t-M,g=a-A,E,y,f,b,p,c;S>=m?m>=g?(E=1,y=0,f=0,b=1,p=1,c=0):S>=g?(E=1,y=0,f=0,b=1,p=0,c=1):(E=0,y=0,f=1,b=1,p=0,c=1):m<g?(E=0,y=0,f=1,b=0,p=1,c=1):S<g?(E=0,y=1,f=0,b=0,p=1,c=1):(E=0,y=1,f=0,b=1,p=1,c=0);let P=S-E+x,d=m-y+x,z=g-f+x,te=S-b+2*x,ie=m-p+2*x,Q=g-c+2*x,pe=S-1+3*x,me=m-1+3*x,N=g-1+3*x,se=u&255,ae=v&255,oe=T&255,Fe=this.perm[se+this.perm[ae+this.perm[oe]]]%12,Ie=this.perm[se+E+this.perm[ae+y+this.perm[oe+f]]]%12,ke=this.perm[se+b+this.perm[ae+p+this.perm[oe+c]]]%12,Ve=this.perm[se+1+this.perm[ae+1+this.perm[oe+1]]]%12,K=.6-S*S-m*m-g*g;K<0?i=0:(K*=K,i=K*K*this._dot3(this.grad3[Fe],S,m,g));let Z=.6-P*P-d*d-z*z;Z<0?s=0:(Z*=Z,s=Z*Z*this._dot3(this.grad3[Ie],P,d,z));let $=.6-te*te-ie*ie-Q*Q;$<0?n=0:($*=$,n=$*$*this._dot3(this.grad3[ke],te,ie,Q));let J=.6-pe*pe-me*me-N*N;return J<0?r=0:(J*=J,r=J*J*this._dot3(this.grad3[Ve],pe,me,N)),32*(i+s+n+r)}noise4d(e,t,a,i){let s=this.grad4,n=this.simplex,r=this.perm,h=(Math.sqrt(5)-1)/4,l=(5-Math.sqrt(5))/20,u,v,T,x,_,D=(e+t+a+i)*h,M=Math.floor(e+D),A=Math.floor(t+D),S=Math.floor(a+D),m=Math.floor(i+D),g=(M+A+S+m)*l,E=M-g,y=A-g,f=S-g,b=m-g,p=e-E,c=t-y,P=a-f,d=i-b,z=p>c?32:0,te=p>P?16:0,ie=c>P?8:0,Q=p>d?4:0,pe=c>d?2:0,me=P>d?1:0,N=z+te+ie+Q+pe+me,se=n[N][0]>=3?1:0,ae=n[N][1]>=3?1:0,oe=n[N][2]>=3?1:0,Fe=n[N][3]>=3?1:0,Ie=n[N][0]>=2?1:0,ke=n[N][1]>=2?1:0,Ve=n[N][2]>=2?1:0,K=n[N][3]>=2?1:0,Z=n[N][0]>=1?1:0,$=n[N][1]>=1?1:0,J=n[N][2]>=1?1:0,Ft=n[N][3]>=1?1:0,rt=p-se+l,nt=c-ae+l,lt=P-oe+l,ct=d-Fe+l,dt=p-Ie+2*l,ft=c-ke+2*l,ht=P-Ve+2*l,ut=d-K+2*l,pt=p-Z+3*l,mt=c-$+3*l,vt=P-J+3*l,gt=d-Ft+3*l,xt=p-1+4*l,Mt=c-1+4*l,St=P-1+4*l,wt=d-1+4*l,ve=M&255,ge=A&255,xe=S&255,Me=m&255,Ii=r[ve+r[ge+r[xe+r[Me]]]]%32,ki=r[ve+se+r[ge+ae+r[xe+oe+r[Me+Fe]]]]%32,Vi=r[ve+Ie+r[ge+ke+r[xe+Ve+r[Me+K]]]]%32,Bi=r[ve+Z+r[ge+$+r[xe+J+r[Me+Ft]]]]%32,ji=r[ve+1+r[ge+1+r[xe+1+r[Me+1]]]]%32,Se=.6-p*p-c*c-P*P-d*d;Se<0?u=0:(Se*=Se,u=Se*Se*this._dot4(s[Ii],p,c,P,d));let we=.6-rt*rt-nt*nt-lt*lt-ct*ct;we<0?v=0:(we*=we,v=we*we*this._dot4(s[ki],rt,nt,lt,ct));let Pe=.6-dt*dt-ft*ft-ht*ht-ut*ut;Pe<0?T=0:(Pe*=Pe,T=Pe*Pe*this._dot4(s[Vi],dt,ft,ht,ut));let Te=.6-pt*pt-mt*mt-vt*vt-gt*gt;Te<0?x=0:(Te*=Te,x=Te*Te*this._dot4(s[Bi],pt,mt,vt,gt));let _e=.6-xt*xt-Mt*Mt-St*St-wt*wt;return _e<0?_=0:(_e*=_e,_=_e*_e*this._dot4(s[ji],xt,Mt,St,wt)),27*(u+v+T+x+_)}_dot(e,t,a){return e[0]*t+e[1]*a}_dot3(e,t,a,i){return e[0]*t+e[1]*a+e[2]*i}_dot4(e,t,a,i,s){return e[0]*t+e[1]*a+e[2]*i+e[3]*s}};var Ne=class o extends F{constructor(e,t,a=512,i=512,s,n,r){super(),this.width=a,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ci(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new q(this.width,this.height,{type:W,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new j({defines:Object.assign({},De.defines),uniforms:V.clone(De.uniforms),vertexShader:De.vertexShader,fragmentShader:De.fragmentShader,blending:B,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new li,this.normalMaterial.blending=B,this.pdMaterial=new j({defines:Object.assign({},Ae.defines),uniforms:V.clone(Ae.uniforms),vertexShader:Ae.vertexShader,fragmentShader:Ae.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new j({defines:Object.assign({},Re.defines),uniforms:V.clone(Re.uniforms),vertexShader:Re.vertexShader,fragmentShader:Re.fragmentShader,blending:B}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new j({uniforms:V.clone(de.uniforms),vertexShader:de.vertexShader,fragmentShader:de.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Tt,blendDst:Ee,blendEquation:Ce,blendSrcAlpha:Pt,blendDstAlpha:Ee,blendEquationAlpha:Ce}),this.blendMaterial=new j({uniforms:V.clone(Ze.uniforms),vertexShader:Ze.vertexShader,fragmentShader:Ze.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Bt,blendSrc:Tt,blendDst:Ee,blendEquation:Ce,blendSrcAlpha:Pt,blendDstAlpha:Ee,blendEquationAlpha:Ce}),this._fsQuad=new ee(null),this._originalClearColor=new re,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),n!==void 0&&this.updateGtaoMaterial(n),r!==void 0&&this.updatePdMaterial(r)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let i=new oi;i.format=Zt,i.type=Qt,this.normalRenderTarget=new q(this.width,this.height,{minFilter:_t,magFilter:_t,type:W,depthTexture:i})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let a=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=a,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=a,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Dt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,a){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case o.OUTPUT.Off:break;case o.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=a.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case o.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=a.texture,this.copyMaterial.blending=B,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,a,i,s){e.getClearColor(this._originalClearColor);let n=e.getClearAlpha(),r=e.autoClear;e.setRenderTarget(a),e.autoClear=!1,i!=null&&(e.setClearColor(i),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=r,e.setClearColor(this._originalClearColor),e.setClearAlpha(n)}_renderOverride(e,t,a,i,s){e.getClearColor(this._originalClearColor);let n=e.getClearAlpha(),r=e.autoClear;e.setRenderTarget(a),e.autoClear=!1,i=t.clearColor||i,s=t.clearAlpha||s,i!=null&&(e.setClearColor(i),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=r,e.setClearColor(this._originalClearColor),e.setClearAlpha(n)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(a){(a.isPoints||a.isLine||a.isLine2)&&a.visible&&(a.visible=!1,t.push(a))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new $e,a=e*e*4,i=new Uint8Array(a);for(let n=0;n<e;n++)for(let r=0;r<e;r++){let h=n,l=r;i[(n*e+r)*4]=(t.noise(h,l)*.5+.5)*255,i[(n*e+r)*4+1]=(t.noise(h+e,l)*.5+.5)*255,i[(n*e+r)*4+2]=(t.noise(h,l+e)*.5+.5)*255,i[(n*e+r)*4+3]=(t.noise(h+e,l+e)*.5+.5)*255}let s=new We(i,e,e,Kt,Yt);return s.wrapS=le,s.wrapT=le,s.needsUpdate=!0,s}};Ne.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ue={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var Je=class extends F{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(Ue.uniforms),this.material=new ni({name:Ue.name,uniforms:this.uniforms,vertexShader:Ue.vertexShader,fragmentShader:Ue.fragmentShader}),this._fsQuad=new ee(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Jt.getTransfer(this._outputColorSpace)===$t&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===jt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Gt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Wt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ht?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Xt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Be?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===qt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var O=document.querySelector("canvas"),Ei=document.querySelector("section"),ue=document.querySelector("button"),w,C=new di(69,1,.06,26);C.rotation.order="YXZ";C.position.set(He.x,1.58,He.z);C.rotation.set(-.23,He.yaw,0);var Y=new Ge,yi,ot=new Set,I=!1,fe,U,bi=document.querySelector("#status"),he=document.querySelector("#action"),Di=document.querySelector("#crosshair"),Ri=document.querySelector("#tools"),et=document.querySelector("#interact"),Oe=document.querySelector("#grab"),Rt=document.querySelector("#rotate"),At=new pi;At.far=2.6;var G=new mi(new ti,15774811);G.visible=!1;Y.add(G);var R=null,Ut=0,Le=1.15,ze=!1,ne=null,st=!1,tt=0,it=0;function Ot(){ze=!1,I=!1,ot.clear(),ne!==null&&O.hasPointerCapture(ne)&&O.releasePointerCapture(ne),ne=null,w?.held&&Li(),Ei.hidden=!1,bi.hidden=!0,he.hidden=!0,Di.hidden=!0,Ri.hidden=!0,G.visible=!1,document.pointerLockElement===O&&document.exitPointerLock()}function Ai(o){ze=!1,I=!0,Ei.hidden=!0,bi.hidden=o,he.hidden=!1,Di.hidden=!1,Ri.hidden=!1,O.focus({preventScroll:!0}),ue.textContent="Wr\xF3\u0107 do spaceru"}function Nt(){ze&&document.pointerLockElement!==O&&Ai(!1)}function Ni(){if(!(ue.disabled||I||ze)){O.focus({preventScroll:!0}),ze=!0;try{O.requestPointerLock()?.catch(Nt)}catch{Nt()}}}ue.onclick=Ni;O.addEventListener("click",()=>{I&&!st?zt():I||Ni(),st=!1});document.addEventListener("pointerlockerror",Nt);document.addEventListener("pointerlockchange",()=>{document.pointerLockElement===O?Ai(!0):I&&Ot()});window.addEventListener("blur",Ot);window.addEventListener("keydown",o=>{if(I){if(o.code==="KeyL"&&!o.repeat&&yi(),o.code==="Escape")return Ot();o.repeat||(o.code==="KeyE"&&zt(),o.code==="KeyG"&&Oi(),o.code==="KeyR"&&zi(),["KeyW","KeyS","KeyA","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(o.code)&&(o.preventDefault(),ot.add(o.code)))}});window.addEventListener("keyup",o=>ot.delete(o.code));function Ui(o,e){C.rotation.y-=o*.002,C.rotation.x=je.clamp(C.rotation.x-e*.002,-1.48,1.48)}document.addEventListener("mousemove",o=>{I&&document.pointerLockElement===O&&Ui(o.movementX,o.movementY)});O.addEventListener("pointerdown",o=>{!I||document.pointerLockElement||!o.isPrimary||o.button!==0||(O.setPointerCapture(o.pointerId),ne=o.pointerId,st=!1,tt=o.clientX,it=o.clientY)});O.addEventListener("pointermove",o=>{o.pointerId===ne&&(Math.abs(o.clientX-tt)+Math.abs(o.clientY-it)>2&&(st=!0),Ui(o.clientX-tt,o.clientY-it),tt=o.clientX,it=o.clientY)});O.addEventListener("lostpointercapture",()=>{ne=null});function Xi(o){let e=(...i)=>i.some(s=>ot.has(s))?1:0,t=e("KeyW","ArrowUp")-e("KeyS","ArrowDown"),a=e("KeyD","ArrowRight")-e("KeyA","ArrowLeft");!t&&!a||w.walk(C.position,C.rotation.y,a,t,1.65*o)}function at(){let o=w.held;if(o){he.textContent=`${o.userData.label} \xB7 G postaw \xB7 R obr\xF3\u0107 \xB7 K\xF3\u0142ko zmie\u0144 odleg\u0142o\u015B\u0107`,Oe.textContent="G \xB7 Postaw",Oe.disabled=!1,Rt.disabled=!1,et.disabled=!0;return}Oe.textContent="G \xB7 Przenie\u015B",Rt.disabled=!0;let e=R?.kind==="door"||R?.kind==="cabinet";et.disabled=!e,et.textContent=e&&R.ref.userData.target?"E \xB7 Zamknij":"E \xB7 Otw\xF3rz",Oe.disabled=R?.kind!=="furniture",R?e?he.textContent=`${R.ref.userData.label||"Drzwi"} \xB7 ${R.ref.userData.target?"Zamknij":"Otw\xF3rz"} \xB7 E / klik`:he.textContent=`${R.ref.userData.label} \xB7 G przenie\u015B`:he.textContent="Wyceluj w drzwi, szafk\u0119 lub mebel"}function Lt(){if(w.held){at();return}C.updateMatrixWorld(),At.setFromCamera(new H(0,0),C),R=w.pick(At),G.visible=!!R,R?.ref.userData.bounds?G.box.copy(R.ref.userData.bounds):R&&G.box.setFromObject(R.ref),at()}function zt(){I&&(Lt(),w.toggleDoor(R),at())}function Oi(){if(I){if(w.held)return Li();w.grab(R)&&(Ut=w.held.rotation.y,Le=1.15,R=null,G.visible=!1,at())}}function Li(){w.release(),G.material.color.set(15774811),U.shadowMap.needsUpdate=!0,Lt()}function zi(){w.held&&(Ut+=Si,Fi())}function Fi(){if(!w.held)return;let o=C.getWorldDirection(new L).setY(0).normalize(),e=C.position.x+o.x*Le,t=C.position.z+o.z*Le,a=w.moveHeld(C.position,e,t,Ut);G.visible=!0,G.material.color.set(a?9167805:16744796),G.box.setFromObject(w.held)}O.addEventListener("wheel",o=>{!I||!w.held||(o.preventDefault(),Le=je.clamp(Le-o.deltaY*.002,.5,3))},{passive:!1});et.onclick=zt;Oe.onclick=Oi;Rt.onclick=zi;document.querySelector("#reset").onclick=wi;function Yi(){Y.add(...Ti(o=>{let e=new ye(o,{color:16382198,textureWidth:640,textureHeight:640,clipBias:.001,multisample:0}),t=e.onBeforeRender;return e.onBeforeRender=function(a,i,s,...n){s===C&&!i.overrideMaterial&&t.call(this,a,i,s,...n)},e}))}async function Qi(){U=new gi({canvas:O,antialias:!0,powerPreference:"high-performance"}),U.setPixelRatio(Math.min(devicePixelRatio,1.5)),U.shadowMap.enabled=!0,U.shadowMap.type=It,U.toneMapping=Be,U.toneMappingExposure=1;let o=new vi(U),e=new qe;Y.environment=o.fromScene(e,.045).texture,Y.environmentIntensity=.25,o.dispose(),e.dispose();let t=new q(innerWidth,innerHeight,{type:W,samples:Math.min(4,U.capabilities.maxSamples)});fe=new Qe(U,t),fe.addPass(new Ke(Y,C));let a=new Ne(Y,C);a.normalMaterial.side=Vt,a.blendIntensity=.45,a.updateGtaoMaterial({radius:.22,samples:12,thickness:.15,scale:1.2,distanceFallOff:1}),fe.addPass(a),fe.addPass(new Je);function i(){U.setSize(innerWidth,innerHeight,!1),fe.setSize(innerWidth,innerHeight),C.aspect=innerWidth/innerHeight,C.updateProjectionMatrix()}window.addEventListener("resize",i),i();let[s,n]=await Promise.all([Pi("./model/"),xi("./model/")]);w=s;let r=w.spawn();C.position.set(r.x,1.58,r.z),yi=Mi(Y,w,n,!1),Y.add(w.root),U.shadowMap.autoUpdate=!1,_i(U,Y,w),Yi(),U.shadowMap.needsUpdate=!0;let h=performance.now(),l=0;U.setAnimationLoop(u=>{let v=je.clamp((u-h)/1e3,0,.12);I&&(Xi(v),Fi(),u-l>100&&(Lt(),l=u)),(w.animate(v)||w.held)&&(U.shadowMap.needsUpdate=!0),h=u,fe.render()}),ue.disabled=!1,ue.textContent="Wejd\u017A do mieszkania"}/OculusBrowser/i.test(navigator.userAgent)&&document.querySelector("#quest")&&!location.search.includes("desktop")?location.replace("./vr/"):Qi().catch(o=>{ue.textContent="B\u0142\u0105d wczytywania modelu",document.querySelector("#error").textContent=o.message});
