import{a as e,d as t,f as n,i as r,m as i,p as a,r as o}from"./index-BqukAVQW.js";import{a as s,c,l,s as u,t as d,u as f}from"./jsxRuntime-CuUAQUWh.js";import{n as p,r as m,t as h}from"./controls-YhYeKFP-.js";import{n as g,r as _}from"./parts-dZ3OrF-T.js";import{n as v,t as y}from"./units-Dpys20j1.js";import{n as b,t as x}from"./geometry-Cr7aryCc.js";import{$ as S,A as C,Cn as w,En as T,Gt as E,H as D,Jt as O,K as k,Sn as A,Ut as j,V as M,X as N,_ as P,b as F,et as I,gn as L,k as ee,l as te,ln as R,mn as z,nn as B,nt as ne,o as V,pn as H,q as re,r as ie,rn as U,rt as ae,u as W,un as G,ut as K,w as q,x as oe,y as J}from"./three.core-DXFxumtQ.js";/* empty css             */var Y={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},X=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},se=new S(-1,1,1,-1,0,1),ce=new class extends V{constructor(){super(),this.setAttribute(`position`,new q([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new q([0,2,0,0,2,0],2))}},Z=class{constructor(e){this._mesh=new D(ce,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,se)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},le=class extends X{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof U?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=H.clone(e.uniforms),this.material=new U({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Z(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},ue=class extends X{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},de=class extends X{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},fe=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new A);this._width=n.width,this._height=n.height,t=new T(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ee}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new le(Y),this.copyPass.material.blending=0,this.timer=new R}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}ue!==void 0&&(r instanceof ue?n=!0:r instanceof de&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new A);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Q={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new A},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new M},cameraProjectionMatrixInverse:{value:new M},cameraWorldMatrix:{value:new M},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new w(-1,-1,-1)},sceneBoxMax:{value:new w(1,1,1)}},vertexShader:`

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
		}`},$={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},pe={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function me(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=he(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new w(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new P(i,t,t);return a.wrapS=O,a.wrapT=O,a.needsUpdate=!0,a}function he(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var ge={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:_e(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new A},cameraProjectionMatrixInverse:{value:new M},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function _e(e,t,n){let r=ve(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function ve(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new w(Math.cos(a),Math.sin(a),o))}return r}var ye=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,M=_-1+3*d,N=v-1+3*d,P=c&255,F=l&255,I=u&255,L=this.perm[P+this.perm[F+this.perm[I]]]%12,ee=this.perm[P+y+this.perm[F+b+this.perm[I+x]]]%12,te=this.perm[P+S+this.perm[F+C+this.perm[I+w]]]%12,R=this.perm[P+1+this.perm[F+1+this.perm[I+1]]]%12,z=.6-g*g-_*_-v*v;z<0?r=0:(z*=z,r=z*z*this._dot3(this.grad3[L],g,_,v));let B=.6-T*T-E*E-D*D;B<0?i=0:(B*=B,i=B*B*this._dot3(this.grad3[ee],T,E,D));let ne=.6-O*O-k*k-A*A;ne<0?a=0:(ne*=ne,a=ne*ne*this._dot3(this.grad3[te],O,k,A));let V=.6-j*j-M*M-N*N;return V<0?o=0:(V*=V,o=V*V*this._dot3(this.grad3[R],j,M,N)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,M=T>D?2:0,N=+(E>D),P=O+k+A+j+M+N,F=+(a[P][0]>=3),I=+(a[P][1]>=3),L=+(a[P][2]>=3),ee=+(a[P][3]>=3),te=+(a[P][0]>=2),R=+(a[P][1]>=2),z=+(a[P][2]>=2),B=+(a[P][3]>=2),ne=+(a[P][0]>=1),V=+(a[P][1]>=1),H=+(a[P][2]>=1),re=+(a[P][3]>=1),ie=w-F+c,U=T-I+c,ae=E-L+c,W=D-ee+c,G=w-te+2*c,K=T-R+2*c,q=E-z+2*c,oe=D-B+2*c,J=w-ne+3*c,Y=T-V+3*c,X=E-H+3*c,se=D-re+3*c,ce=w-1+4*c,Z=T-1+4*c,le=E-1+4*c,ue=D-1+4*c,de=h&255,fe=g&255,Q=_&255,$=v&255,pe=o[de+o[fe+o[Q+o[$]]]]%32,me=o[de+F+o[fe+I+o[Q+L+o[$+ee]]]]%32,he=o[de+te+o[fe+R+o[Q+z+o[$+B]]]]%32,ge=o[de+ne+o[fe+V+o[Q+H+o[$+re]]]]%32,_e=o[de+1+o[fe+1+o[Q+1+o[$+1]]]]%32,ve=.6-w*w-T*T-E*E-D*D;ve<0?l=0:(ve*=ve,l=ve*ve*this._dot4(i[pe],w,T,E,D));let ye=.6-ie*ie-U*U-ae*ae-W*W;ye<0?u=0:(ye*=ye,u=ye*ye*this._dot4(i[me],ie,U,ae,W));let be=.6-G*G-K*K-q*q-oe*oe;be<0?d=0:(be*=be,d=be*be*this._dot4(i[he],G,K,q,oe));let xe=.6-J*J-Y*Y-X*X-se*se;xe<0?f=0:(xe*=xe,f=xe*xe*this._dot4(i[ge],J,Y,X,se));let Se=.6-ce*ce-Z*Z-le*le-ue*ue;return Se<0?p=0:(Se*=Se,p=Se*Se*this._dot4(i[_e],ce,Z,le,ue)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},be=class e extends X{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=me(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new T(this.width,this.height,{type:ee,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new U({defines:Object.assign({},Q.defines),uniforms:H.clone(Q.uniforms),vertexShader:Q.vertexShader,fragmentShader:Q.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new re,this.normalMaterial.blending=0,this.pdMaterial=new U({defines:Object.assign({},ge.defines),uniforms:H.clone(ge.uniforms),vertexShader:ge.vertexShader,fragmentShader:ge.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new U({defines:Object.assign({},$.defines),uniforms:H.clone($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new U({uniforms:H.clone(Y.uniforms),vertexShader:Y.vertexShader,fragmentShader:Y.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new U({uniforms:H.clone(pe.uniforms),vertexShader:pe.vertexShader,fragmentShader:pe.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Z(null),this._originalClearColor=new te,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let e=new F;e.format=J,e.type=L,this.normalRenderTarget=new T(this.width,this.height,{minFilter:N,magFilter:N,type:ee,depthTexture:e})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=+!!this.normalTexture;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=_e(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new ye,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new P(r,e,e,K,z);return i.wrapS=O,i.wrapT=O,i.needsUpdate=!0,i}};be.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var xe=class extends X{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new te}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Se={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},Ce=class extends X{constructor(){super(),this.isOutputPass=!0,this.uniforms=H.clone(Se.uniforms),this.material=new j({name:Se.name,uniforms:this.uniforms,vertexShader:Se.vertexShader,fragmentShader:Se.fragmentShader}),this._fsQuad=new Z(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},W.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};function we(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let[o,s]=n[i],[c,l]=n[a];s>t!=l>t&&e<(c-o)*(t-s)/(l-s)+o&&(r=!r)}return r}function Te(e,t,n,r){return e.rooms.find(e=>e.floor===2===r&&e.outline.some(e=>we(t,n,e)))}function Ee(e,t,n,r){let i=e.rooms.find(e=>e.floor===2).position[2];if(r<1e3){let[[r,i],[a,o],[s]]=e.threshold;if(Math.abs(t-e.entry[0])<=e.width/2&&n>=r&&n<=s)return n>=a?o:i+(o-i)*(n-r)/(a-r);for(let[r,[i,a,o]]of e.ramps)if(we(t,n,r))return i*t+a*n+o}for(let[i,a,,o,s,c]of e.steps)if(t>=i&&t<o&&n>=a&&n<s&&Math.abs(c-r)<=430)return c;if(r>i-430&&e.slab.some(([e,r,i,a])=>t>=e&&t<=i&&n>=r&&n<=a))return i;let a=Te(e,t,n,!1);return a?a.position[2]:we(t,n,e.outline)?r<0?r:0:e.grade}function De(e,t){let n=e.rooms.find(e=>e.key===t),r=e.entry[2]-e.grade,[i,a,o]=n?.position??e.entry,s=n?Ee(e,i,a,o)+r:e.entry[2],c=n?n.target:e.target,l=c?Math.atan2(c[0]-i,c[1]-a):t===`11`?0:Math.PI/2,u=c?Math.atan2(c[2]-s,Math.hypot(c[0]-i,c[1]-a)):-.09;return{eye:new w(i,a,s),yaw:l,pitch:u,fov:73}}function Oe(e,t){let n=new Map,r=e.getAttribute(`position`),i=e=>Math.floor(e/600),a=new G,o=new ie,s=e=>(a.a.fromBufferAttribute(r,e),a.b.fromBufferAttribute(r,e+1),a.c.fromBufferAttribute(r,e+2),a);function c(e){for(let t=i(o.min.x);t<=i(o.max.x);t++)for(let n=i(o.min.y);n<=i(o.max.y);n++){let r=e(t*1e3+n);if(r)return r}}for(let e=0;e<r.count;e+=3)o.setFromPoints([s(e).a,a.b,a.c]),o.max.z<-200||o.min.z>5600||c(t=>{let r=n.get(t);r||n.set(t,r=[]),r.push(e)});return(e,r,i,a)=>(o.min.set(e-105,r-105,i+430),o.max.set(e+105,r+105,i+a+40),c(e=>{for(let r of n.get(e)??[])if(o.intersectsTriangle(s(r)))return t[r/3]}))}function ke(e,t,n,r,i){let a=t.x+n,o=t.y+r,s=e.entry[2]-e.grade,c=t.z-s;if(a<-4e3||a>19e3||o<-6e3||o>18500)return!1;let l=Ee(e,a,o,c);return Math.abs(l-c)>430||i(a,o,l,s)?!1:(t.set(a,o,l+s),!0)}var Ae=(e,t,n)=>Math.max(t,Math.min(n,e)),je=`KeyW KeyA KeyS KeyD ArrowUp ArrowDown ArrowLeft ArrowRight KeyJ KeyL KeyI KeyK PageUp PageDown ShiftLeft ShiftRight`.split(` `);function Me(e,t){let n=([,e])=>e===`glass`===t,r=x({...e,boxes:e.boxes.filter(n),meshes:e.meshes.filter(n),paths:e.paths.filter(n)}),i=new D(r.geo,new k({vertexColors:!0,side:2,transparent:t,opacity:t?.23:1,depthWrite:!t}));return i.castShadow=i.receiveShadow=!t,{mesh:i,ids:r.ids}}function Ne(e,t,n,r){let i=new b({canvas:e,antialias:!0,alpha:!0});i.shadowMap.enabled=!0,i.shadowMap.type=1,i.shadowMap.autoUpdate=!1;let a=new B,o=new I(73,1,12,95e3);o.up.set(0,0,1);let s={element:e,camera:o,meshes:[]},c=new C(16775666,14739442,1.72);c.position.set(0,0,1);let l=new oe(16773335,1.85);l.target.position.set(7e3,8e3,3e3),l.position.set(-6800,-10700,22400),l.castShadow=!0,Object.assign(l.shadow.camera,{left:-14500,right:14500,top:14500,bottom:-14500,near:1e3,far:6e4}),l.shadow.camera.updateProjectionMatrix(),l.shadow.mapSize.set(2048,2048),l.shadow.normalBias=13,l.shadow.bias=-14e-5;let u=new ae(16774628,1.2,5600,0),d=new D(new ne(13e4,13e4),new k({color:new te(`#abb4a1`)}));d.receiveShadow=!0,d.position.set(7e3,8e3,t.grade-1),a.add(d,c,l,l.target,u);let f=new fe(i),p=new be(a,o);p.normalMaterial.side=2,p.updateGtaoMaterial({radius:350,thickness:130,samples:10}),p.updatePdMaterial({depthPhi:65,radius:5,samples:10}),p.blendIntensity=.54,f.renderTarget2.samples=2;let m=new Ce;f.addPass(new xe(a,o)),f.addPass(p),f.addPass(m);let h=new AbortController,g={signal:h.signal},_=new E,v=new Set,y=new Map,x=t.entry[2]-t.grade,S=t.rooms.find(e=>e.floor===2).position[2],T=De(t,n),O,j=1,M=!0,N=0,P=0,F=0,L=``,ee=n,R=[],z,V=new Map;function H(t){ee=t,e.dataset.room=t,r.location(t)}function re(){let{eye:n,yaw:c,pitch:l,fov:d}=T,{x:p,y:m,z:h}=n,g=h-x,_=O?`flight`:g>0&&g<S&&g>10?`stairs`:Te(t,p,m,g>=S)?.key??(g<0?`entry`:`passage`);_!==ee&&H(_),e.dataset.height=String(Math.round(h)),O&&r.altitude(Math.round(h/10)/100),o.position.copy(n),o.fov=Ae(d+(o.aspect<1?32*(1-o.aspect):0),38,110),o.updateProjectionMatrix(),o.lookAt(p+Math.sin(c),m+Math.cos(c),h+Math.tan(l)),u.position.copy(n);let v=``,y=1/0;for(let[e,t]of V){let r=t.getCenter(new w).sub(n),i=r.length(),a=(Math.sin(c)*r.x+Math.cos(c)*r.y)/Math.max(1,i),o=i*(1.65-a);(i<2200||i<3500&&a>.84)&&o<y&&(y=o,v=e)}v!==L&&(L=v,r.near(L)),i.extensions.has(`EXT_color_buffer_float`)?f.render():i.render(a,o),s.guide?.paint(),e.dataset.ready=`true`}function U(e){if(N=0,!M||!z)return;let n=P?Ae(e-P,0,75)/1e3:0;P=e;let r=(...e)=>Number(e.some(e=>v.has(e))),i=r(`KeyW`,`ArrowUp`)-r(`KeyS`,`ArrowDown`),a=r(`KeyD`,`ArrowRight`)-r(`KeyA`,`ArrowLeft`),o=O?r(`PageUp`)-r(`PageDown`):0,s=v.has(`ShiftLeft`)||v.has(`ShiftRight`);T.yaw+=n*1.5*(r(`KeyL`)-r(`KeyJ`)),T.pitch=Ae(T.pitch+n*(r(`KeyI`)-r(`KeyK`)),-1.48,1.48);let c=(O?5200*j:2400)*(s?2:1)*n/Math.max(1,Math.hypot(i,a,o));if(i||a||o){let e=Math.cos(T.yaw),n=Math.sin(T.yaw),r=i*(O?Math.cos(T.pitch):1),s=(r*n+a*e)*c,l=(r*e-a*n)*c;if(O)T.eye.x+=s,T.eye.y+=l,T.eye.z+=c*(o+i*Math.sin(T.pitch));else{let e=Math.ceil(Math.hypot(s,l)/40);for(let n=0;n<e;n++)!ke(t,T.eye,s/e,l/e,z)&&!ke(t,T.eye,s/e,0,z)&&ke(t,T.eye,0,l/e,z)}}re(),v.size?W():P=0}function W(){!N&&M&&(N=requestAnimationFrame(U))}function G(){y.clear(),v.clear(),P=0}function K(e,t){t?v.add(e):v.delete(e),W()}function q(){let t=e.clientWidth,n=e.clientHeight;if(!t||!n)return;let r=Math.min(devicePixelRatio,2,Math.sqrt(165e4/(t*n)));i.setPixelRatio(r),f.setPixelRatio(r),i.setSize(t,n,!1),f.setSize(t,n),o.aspect=t/n,W()}let J=new ResizeObserver(q);J.observe(e),q();function Y(){for(let{mesh:e}of R)e.geometry.dispose(),e.material.dispose(),a.remove(e);R=[]}function X(e){Y(),R=[Me(e,!1),Me(e,!0)],s.meshes=R.map(e=>e.mesh);for(let{mesh:e}of R)a.add(e);let{mesh:t,ids:n}=R[0];if(z=Oe(t.geometry,n),!V.size){let r=t.geometry.getAttribute(`position`),i=new w;n.forEach((t,n)=>{if(!e.cards[t].openable)return;let a=V.get(t);a||V.set(t,a=new ie);for(let e=0;e<3;e++)a.expandByPoint(i.fromBufferAttribute(r,3*n+e))})}i.shadowMap.needsUpdate=!0,W()}function se(t,n){if(s.guide)return s.guide.tap(t,n);let i=e.getBoundingClientRect();_.setFromCamera(new A((t-i.x)*2/i.width-1,1-(n-i.y)*2/i.height),o);let a=_.intersectObjects(R.map(e=>e.mesh),!1)[0];if(a?.faceIndex!=null){let e=R.find(e=>e.mesh===a.object).ids[a.faceIndex];r.use(e)}}function ce(){let[e,t]=[...y.values()];return e.distanceTo(t)}return e.addEventListener(`pointerdown`,t=>{e.focus({preventScroll:!0}),e.setPointerCapture(t.pointerId),y.set(t.pointerId,new A(t.clientX,t.clientY)),F=y.size>1?100:0},g),e.addEventListener(`pointermove`,e=>{let t=y.get(e.pointerId);if(!t)return;let n=e.clientX-t.x,r=e.clientY-t.y,i=y.size>1?ce():0;t.set(e.clientX,e.clientY),i?T.fov=Ae(T.fov+(i-ce())*.18,38,95):(F+=Math.hypot(n,r),T.yaw+=n*.0045,T.pitch=Ae(T.pitch-r*.0045,-1.48,1.48)),W()},g),e.addEventListener(`pointerup`,e=>{y.delete(e.pointerId)&&F<7&&se(e.clientX,e.clientY)},g),e.addEventListener(`lostpointercapture`,e=>y.delete(e.pointerId),g),e.addEventListener(`wheel`,e=>{e.preventDefault(),T.fov=Ae(T.fov+e.deltaY*.04,38,95),W()},{...g,passive:!1}),window.addEventListener(`keydown`,e=>{!M||e.metaKey||e.ctrlKey||e.altKey||e.target instanceof HTMLSelectElement||(e.key===`Escape`?r.exit():((e.code===`KeyE`||e.code===`Space`&&!(e.target instanceof HTMLButtonElement))&&(e.preventDefault(),!e.repeat&&L&&r.use(L)),je.includes(e.code)&&(e.preventDefault(),K(e.code,!0))))},g),window.addEventListener(`keyup`,e=>{je.includes(e.code)&&K(e.code,!1)},g),window.addEventListener(`blur`,G,g),H(n),{load:X,press:K,port:s,visit(n){delete e.dataset.ready,G(),T=De(t,n),H(n),W()},flight(t){delete e.dataset.ready,t&&!O?O={...T,eye:T.eye.clone()}:!t&&O&&(T=O,O=void 0),G(),W()},speed(e){j=e},enable(e){M=e,G(),W()},dispose(){h.abort(),cancelAnimationFrame(N),J.disconnect(),Y(),p.dispose(),m.dispose(),f.dispose(),l.shadow.dispose(),d.geometry.dispose(),d.material.dispose(),i.dispose()}}}var Pe={KeyA:[`Влево`,`←`],KeyW:[`Вперёд`,`↑`],KeyS:[`Назад`,`↓`],KeyD:[`Вправо`,`→`]},Fe={PageUp:[`Выше`,`↥`],PageDown:[`Ниже`,`↧`]};function Ie({data:e,here:t,visit:n}){let[r,i]=c(e.rooms.find(e=>e.key===t)?.floor||1),a=e.rooms.filter(e=>e.floor===r),o=e.outline,s=o.map(e=>e[0]),l=o.map(e=>e[1]);return d(f,{children:[d(`div`,{class:`context`,children:[d(`button`,{"aria-pressed":r===1,onClick:()=>i(1),children:`1 этаж`}),d(`button`,{"aria-pressed":r===2,onClick:()=>i(2),children:`Мансарда`}),d(`button`,{onClick:()=>n(`entry`),children:`К входу`})]}),d(`svg`,{class:`map`,viewBox:[-250,-Math.max(...l)-250,Math.max(...s)+500,Math.max(...l)+500].join(` `),"aria-label":r===1?`План первого этажа`:`План мансарды`,children:a.map(e=>d(`g`,{role:`button`,tabindex:0,"aria-label":e.key+` · `+e.name,"aria-current":e.key===t,onClick:()=>n(e.key),onKeyDown:t=>{[`Enter`,` `].includes(t.key)&&n(e.key)},children:[e.outline.map(e=>d(`polygon`,{points:e.map(([e,t])=>e+`,`+-t).join(` `)})),d(`text`,{x:e.position[0],y:-e.position[1],children:e.key})]}))}),a.map(e=>d(`button`,{"aria-pressed":t===e.key,onClick:()=>n(e.key),children:[e.key,` · `,e.name,` · `,e.area.replace(`.`,`,`),` м²`]}))]})}function Le({r:b,visible:x}){let S=m(`walk`),C=u(null),w=u(null),[T,E]=c(!1),[D,O]=c(``),[k,A]=c(``),j=b.params.get(`room`)||`entry`,[M,N]=c(j),[P,F]=c(``),[I,L]=c(b.page===`flight`),[ee,te]=c(0),[R,z]=c(`1`),[B,ne]=c(!1),[V,H]=c(!1),[re,ie]=c(new Set),[U,ae]=c(!1),W=e(`tour`),G=e(`equipment`),K=e(B?`frame`:``),q=e(V?`pipes-selected`:``),oe=e(U?`units-open`:``),J=e(U?`unit-daily`:``),Y=l(()=>{if(!W||!G||B&&!K||V&&!q||re.size&&(!oe||!J))return;let e=[W,G];K&&(e[0]=g(W,(e,t)=>e.kind!==`lining`&&e.kind!==`roof`&&t!==`roof:returns`&&e.kind!==`roof-edge`&&!K.cards[t]),e.push(K)),q&&e.push(g(q,(e,t)=>!W.cards[t]&&!G.cards[t]));let t=_(...e);return oe&&J?v(t,oe,J,re):t},[W,G,B,K,V,q,re,oe,J]),X=u(()=>{});X.current=()=>T?E(!1):t(`model`);let se=u(e=>{});se.current=e=>{Y?.cards[e]?.openable?(ae(!0),ie(t=>{let n=new Set(t);return n.has(e)?(n.delete(e),n.delete(e+`:secondary`)):n.add(e),n}),A(``)):Y?.cards[e]&&A(e)};function ce(e){O(``),A(``),I&&(w.current?.flight(!1),L(!1)),e===j?w.current?.visit(e):a({room:e}),C.current?.focus({preventScroll:!0})}s(()=>{if(!S)return;let e=Ne(C.current,S,j,{location:N,near:F,altitude:te,use:e=>se.current(e),exit:()=>X.current()});return w.current=e,()=>{e.dispose(),w.current=null}},[S]),s(()=>{let e=C.current;delete e.dataset.ready,Y&&S&&w.current?.load(Y)},[Y,S]),s(()=>w.current?.flight(I),[S,I]),s(()=>w.current?.visit(j),[S,j]),s(()=>w.current?.speed(Number(R)),[S,R]),s(()=>w.current?.enable(x&&!D&&!k),[S,x,D,k]);let Z={entry:`Перед входом`};for(let e of S?.rooms||[])Z[e.key]=e.key+` · `+e.name;let le=S?.rooms.find(e=>e.key===M),ue=Y?.cards[k],de={stairs:`Лестница`,passage:`Проход`,flight:`Полёт`},fe=le?.area.replace(`.`,`,`),Q=P&&W?.cards[P];function $(e){let t=[`entry`,...S.rooms.map(e=>e.key)];ce(t[(Math.max(0,t.indexOf(M))+e+t.length)%t.length])}return d(`main`,{class:`tour`,inert:!x,children:[d(`header`,{children:[d(`button`,{onClick:()=>t(`model`),children:`← Назад`}),d(h,{items:Z[M]?Z:{[M]:de[M]||Z.entry,...Z},label:`Остановка`,value:M,change:ce}),d(`button`,{onClick:()=>O(`plan`),children:`План`})]}),d(`div`,{class:`space`,children:[d(`canvas`,{ref:C,"data-scene":`tour`,tabIndex:0,"aria-label":`Румтур. WASD для движения, E открыть, потяните для поворота`}),(I||fe)&&d(`span`,{class:`walk-status`,children:I?`Z `+ee.toFixed(2).replace(`.`,`,`)+` м`:fe+` м²`}),T&&Y&&w.current&&d(i,{fallback:null,children:d(r,{port:w.current.port,model:Y,exit:()=>E(!1)})}),!T&&ue&&d(o,{uid:k,card:ue,clear:()=>A(``),children:[k.startsWith(`frame-`)&&d(`button`,{onClick:()=>n(`stage/roof?part=`+encodeURIComponent(k)),children:`Каркас`}),ue.kind===`room`&&d(`button`,{onClick:()=>n(`stage/interiors?item=`+k),children:`Отделка`})]})]}),!T&&Q&&!ue&&d(`div`,{class:`context nearby`,children:[d(`span`,{children:Q.title}),d(y,{id:P,ids:re,change:e=>{ae(!0),ie(e)}})]}),d(`nav`,{"aria-label":`Движение`,children:[Object.entries({...Pe,...I?Fe:{}}).map(([e,[t,n]])=>d(`button`,{"aria-label":t,onPointerDown:t=>{t.preventDefault(),t.currentTarget.setPointerCapture(t.pointerId),w.current?.press(e,!0)},onLostPointerCapture:()=>w.current?.press(e,!1),onKeyDown:t=>{[`Enter`,` `].includes(t.key)&&w.current?.press(e,!0)},onKeyUp:()=>w.current?.press(e,!1),children:n})),d(`button`,{onClick:()=>O(`settings`),children:`Ещё`})]}),D&&S&&d(p,{title:D===`plan`?`Помещения`:`Румтур`,hide:()=>O(``),children:D===`plan`?d(Ie,{data:S,here:M,visit:ce}):d(f,{children:[d(`div`,{class:`context`,children:[d(`button`,{onClick:()=>$(-1),children:`← Пред.`}),d(`button`,{onClick:()=>ce(le?.key||j),children:`К точке`}),d(`button`,{onClick:()=>$(1),children:`След. →`})]}),d(`button`,{onClick:()=>{E(!T),O(``)},children:T?`Убрать линейку`:`Линейка`}),d(`button`,{onClick:()=>{L(!I),O(``)},children:I?`Вернуться к прогулке`:`Полёт`}),I&&d(h,{label:`Скорость`,value:R,items:{"0.5":`× 0,5`,1:`× 1`,2:`× 2`},change:z}),d(`button`,{onClick:()=>{ne(!B),O(``)},children:B?`Вернуть покрытие`:`Скрыть покрытие`}),d(`button`,{onClick:()=>{H(!V),O(``)},children:V?`Скрыть трубы`:`Показать трубы`}),P&&d(`button`,{onClick:()=>{A(P),O(``)},children:[W?.cards[P]?.title,` · сведения`]}),d(`p`,{children:`Удерживайте стрелку и ведите вторым пальцем по сцене. Коснитесь двери или окна, чтобы открыть.`}),d(`p`,{children:`WASD или стрелки для движения, Shift для ускорения, E для створки. Поворот мышью или IJKL. В полёте Page Up и Page Down меняют высоту.`}),d(`p`,{children:`Обстановка и арматура приборов условные. Отметка земли принята для просмотра.`})]})})]})}export{Le as default};