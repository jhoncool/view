import { n as e } from "./workspace-ByJ8GJBO.js";
// \0virtual:house/renderer
var t = class extends Map {
	require(e) {
		let t = this.get(e);
		if (t === void 0) throw Error(`Объект сцены не найден: ${e}`);
		return t;
	}
}, n = class n {
	sceneObjects = new t();
	objectInfo = /* @__PURE__ */ new Map();
	roomZoneOutlines = [];
	interiorObstacles = [];
	servicePaths = [];
	guardRuns = [];
	fixtureBounds = [];
	stairBarriers = [];
	stairWcReturn;
	stairWcApron;
	wallJunctions = [];
	serviceSlabClashes;
	doorFittingFocus;
	apronVariant;
	pipeCircuit;
	pipeFocus;
	foundationPassageMesh = null;
	openings = [];
	frameWindowScenario = [];
	framePending;
	frameWallClipped;
	minimumSewerDepth;
	roofCoverVisibility;
	canvas;
	gl;
	program;
	u;
	a;
	layers;
	pointers;
	walkControls;
	keys;
	ruler;
	inputEvents;
	resizeObserver;
	labels;
	hitTargets;
	hitSegments;
	walk;
	requireWalk() {
		if (!this.walk) throw Error("Режим прогулки ещё не включён");
		return this.walk;
	}
	onWalkMove;
	onExitWalk;
	onInteract;
	onInputReset;
	walkCollider;
	onPick;
	onStats;
	labelRoot;
	yaw;
	pitch;
	span;
	target;
	pan;
	clipZ;
	explode;
	frameCount;
	lastFrames;
	visibleLabels;
	pending;
	contextLost;
	viewFit;
	depthUnit;
	minSpan;
	viewWidthRatio;
	homePreset;
	homeView;
	rafId;
	drawCalls = 0;
	triangles = 0;
	vp;
	basis;
	constructor(n, r, i) {
		this.canvas = n, this.onPick = r, this.onStats = i, this.layers = new t(), this.labels = [], this.hitTargets = [], this.hitSegments = [];
		let a = n.getContext("webgl2", {
			antialias: !0,
			alpha: !1,
			preserveDrawingBuffer: !1
		}) || n.getContext("webgl", {
			antialias: !0,
			alpha: !1,
			preserveDrawingBuffer: !1
		});
		if (!a) throw Error("WebGL недоступен. Откройте страницу в браузере с включённым аппаратным ускорением.");
		let o = this.gl = a, s = (e, t) => {
			let n = o.createShader(e);
			if (!n) throw Error("WebGL: createShader");
			if (o.shaderSource(n, t), o.compileShader(n), !o.getShaderParameter(n, o.COMPILE_STATUS)) throw Error(o.getShaderInfoLog(n) ?? "WebGL: compileShader");
			return n;
		}, c = o.createProgram();
		if (!c) throw Error("WebGL: createProgram");
		if (this.program = c, o.attachShader(this.program, s(o.VERTEX_SHADER, "attribute vec3 position;attribute vec3 normal;attribute vec3 tint;uniform mat4 vp;uniform vec3 offset;uniform float edgeDepthOffset;varying vec3 n;varying vec3 t;varying vec3 surfacePoint;varying float h;void main(){vec3 p=position+offset;n=normal;t=tint;surfacePoint=position;h=position.z;gl_Position=vp*vec4(p,1.0);gl_Position.z-=edgeDepthOffset*gl_Position.w;}")), o.attachShader(this.program, s(o.FRAGMENT_SHADER, "precision highp float;varying vec3 n;varying vec3 t;varying vec3 surfacePoint;varying float h;uniform vec4 color;uniform vec3 undersideColor;uniform float clipZ;uniform float lit;uniform float useTint;uniform float stoneGrain;void main(){if(h>clipZ)discard;vec3 nn=normalize(n);float light=mix(1.0,0.60+0.28*abs(dot(nn,normalize(vec3(-0.3,-0.6,1.0))))+0.12*abs(nn.z),lit);vec3 material=mix(nn.z< -0.01?undersideColor:color.rgb,t,useTint);if(stoneGrain>0.5){vec3 grain=floor(surfacePoint*380.0);float speck=fract(sin(dot(grain,vec3(12.9898,78.233,37.719)))*43758.5453);material*=0.976+0.048*speck;}gl_FragColor=vec4(material*light,color.a);}")), o.linkProgram(this.program), !o.getProgramParameter(this.program, o.LINK_STATUS)) throw Error(o.getProgramInfoLog(this.program) ?? "WebGL: linkProgram");
		o.useProgram(this.program), this.u = {};
		for (let e of [
			"vp",
			"offset",
			"color",
			"undersideColor",
			"clipZ",
			"lit",
			"useTint",
			"edgeDepthOffset",
			"stoneGrain"
		]) this.u[e] = o.getUniformLocation(this.program, e);
		this.depthUnit = 1 / (2 ** o.getParameter(o.DEPTH_BITS) - 1), this.a = {
			position: o.getAttribLocation(this.program, "position"),
			normal: o.getAttribLocation(this.program, "normal"),
			tint: o.getAttribLocation(this.program, "tint")
		}, o.enable(o.DEPTH_TEST), o.depthFunc(o.LEQUAL), o.enable(o.BLEND), o.blendFunc(o.SRC_ALPHA, o.ONE_MINUS_SRC_ALPHA), o.clearColor(.941, .949, .925, 1), this.yaw = -.66, this.pitch = .82, this.span = 23500, this.target = [
			6800,
			7600,
			400
		], this.pan = [0, 0], this.clipZ = Infinity, this.explode = 0, this.frameCount = 0, this.lastFrames = [], this.visibleLabels = !0, this.pending = !1, this.contextLost = !1, this.walk = null, this.keys = /* @__PURE__ */ new Set(), n.addEventListener("webglcontextlost", (e) => {
			e.preventDefault(), this.contextLost = !0, this.onStats?.({ error: "Графический контекст потерян. Перезагрузите страницу." });
		}), this.pointers = /* @__PURE__ */ new Map(), this.walkControls = /* @__PURE__ */ new Map(), this.inputEvents = new AbortController();
		let l = this.inputEvents.signal;
		if (this.ruler = new e(this), this.viewFit = this.fitAspect(), this.resizeObserver = new ResizeObserver(() => {
			if (n.clientWidth && n.clientHeight) {
				let e = this.fitAspect();
				this.walk || (this.span = Math.max(this.minSpan ?? 500, Math.min(9e4, this.span * e / this.viewFit))), this.viewFit = e;
			}
			this.request();
		}), this.resizeObserver.observe(n), n.addEventListener("contextmenu", (e) => e.preventDefault()), n.id !== "scene" && matchMedia("(any-pointer: coarse)").matches) {
			let e = n.closest(".viewport")?.querySelector(".scene-help");
			e && (e.textContent = "1 палец — вращать · 2 — масштаб и перенос · касание — выбрать");
		}
		n.addEventListener("pointerdown", (e) => {
			if (e.pointerType !== "mouse" || [
				0,
				1,
				2
			].includes(e.button)) {
				if (e.preventDefault(), this.pointers.set(e.pointerId, {
					x: e.clientX,
					y: e.clientY,
					ox: e.clientX,
					oy: e.clientY,
					button: e.button,
					started: e.timeStamp,
					touch: e.pointerType !== "mouse",
					moved: !1
				}), this.pointers.size > 1) for (let e of this.pointers.values()) e.moved = !0;
				n.setPointerCapture(e.pointerId), e.pointerType === "mouse" && n.focus({ preventScroll: !0 });
			}
		}), n.addEventListener("pointermove", (e) => {
			let t = this.pointers.get(e.pointerId);
			if (!t) return;
			let n = () => {
				let [e, t] = [...this.pointers.values()];
				return {
					x: (e.x + t.x) / 2,
					y: (e.y + t.y) / 2,
					d: Math.hypot(e.x - t.x, e.y - t.y)
				};
			}, r = this.pointers.size > 1 ? n() : null, i = e.clientX - t.x, a = e.clientY - t.y;
			if (t.x = e.clientX, t.y = e.clientY, Math.hypot(t.x - t.ox, t.y - t.oy) > (t.touch ? 8 : 4) && (t.moved = !0), r) {
				let e = n();
				r.d > 8 && e.d > 8 && this.zoom(r.d / e.d, r.x, r.y), this.walk || (this.pan[0] += e.x - r.x, this.pan[1] += e.y - r.y);
			} else if (t.moved) {
				if (this.walk) {
					this.walk.heading += i * .004;
					let e = this.walk.flight ? Math.PI / 2 : 1.3;
					this.walk.tilt = Math.max(-e, Math.min(e, this.walk.tilt - a * .004));
				} else t.button === 1 || t.button === 2 || e.shiftKey ? (this.pan[0] += i, this.pan[1] += a) : (this.yaw -= i * .007, this.pitch = Math.max(.02, Math.min(Math.PI - .02, this.pitch + a * .006)));
			}
			this.request();
		});
		let u = (e) => {
			let t = this.pointers.get(e.pointerId);
			if (!t) return;
			let r = !t.moved && (!t.touch || e.timeStamp - t.started < 450) && t.button === 0 && this.pointers.size === 1 && e.type === "pointerup";
			this.pointers.delete(e.pointerId), n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId), r && this.pick(e.clientX, e.clientY);
		};
		for (let e of [
			"pointerup",
			"pointercancel",
			"lostpointercapture"
		]) n.addEventListener(e, u);
		n.addEventListener("wheel", (e) => {
			e.preventDefault();
			let t = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? n.clientHeight : 1;
			this.zoom(Math.exp(Math.max(-2, Math.min(2, e.deltaY * t * .001))), e.clientX, e.clientY);
		}, { passive: !1 }), n.addEventListener("keydown", (e) => {
			if (this.walk) {
				if (e.key === "Escape") {
					document.fullscreenElement || this.onExitWalk?.();
					return;
				}
				if (!this.walk.flight && e.key.toLowerCase() === "e") {
					this.onInteract?.(), e.preventDefault();
					return;
				}
				([
					"w",
					"a",
					"s",
					"d",
					"ц",
					"ф",
					"ы",
					"в",
					"arrowup",
					"arrowdown",
					"arrowleft",
					"arrowright",
					"shift"
				].includes(e.key.toLowerCase()) || this.walk.flight && ["pageup", "pagedown"].includes(e.key.toLowerCase())) && (this.keys.add(e.key.toLowerCase()), e.preventDefault(), this.request());
				return;
			}
			let t = !0;
			if (e.shiftKey && e.key.startsWith("Arrow")) {
				let t = {
					ArrowLeft: [-40, 0],
					ArrowRight: [40, 0],
					ArrowUp: [0, -40],
					ArrowDown: [0, 40]
				}[e.key];
				t && (this.pan = this.pan.map((e, n) => e + t[n]));
			} else e.key === "ArrowLeft" ? this.yaw -= .12 : e.key === "ArrowRight" ? this.yaw += .12 : e.key === "ArrowUp" ? this.pitch = Math.max(.02, this.pitch - .12) : e.key === "ArrowDown" ? this.pitch = Math.min(Math.PI - .02, this.pitch + .12) : e.key === "+" || e.key === "=" ? this.zoom(.85) : e.key === "-" ? this.zoom(1 / .85) : e.key.toLowerCase() === "r" ? this.home() : t = !1;
			t && (e.preventDefault(), this.request());
		}), n.addEventListener("keyup", (e) => this.keys.delete(e.key.toLowerCase())), n.addEventListener("blur", () => this.keys.clear()), window.addEventListener("blur", () => this.resetInput(), { signal: l }), document.addEventListener("visibilitychange", () => {
			document.hidden && this.resetInput();
		}, { signal: l });
	}
	fitAspect() {
		return Math.max(1, (this.viewWidthRatio ?? 1) * this.canvas.clientHeight / Math.max(1, this.canvas.clientWidth));
	}
	resetInput() {
		this.keys.clear();
		let e = [...this.walkControls.keys()];
		this.walkControls.clear(), this.onInputReset?.(e);
		let t = [...this.pointers.keys()];
		this.pointers.clear();
		for (let e of t) this.canvas.hasPointerCapture(e) && this.canvas.releasePointerCapture(e);
	}
	zoom(e, t, n) {
		if (this.walk) this.walk.fov = Math.max(.65, Math.min(1.6, this.walk.fov * e));
		else {
			let r = this.span;
			if (this.span = Math.max(this.minSpan ?? 500, Math.min(9e4, r * e)), typeof t == "number" && typeof n == "number" && Number.isFinite(t) && Number.isFinite(n)) {
				let e = this.canvas.getBoundingClientRect(), i = r / this.span, a = t - e.left - e.width / 2, o = n - e.top - e.height / 2;
				this.pan = [a - (a - this.pan[0]) * i, o - (o - this.pan[1]) * i];
			}
		}
		this.request();
	}
	home(e = this.homePreset || "foundation") {
		if (this.walk = null, this.resetInput(), this.homePreset = e, this.pan = [0, 0], this.viewFit = this.fitAspect(), this.homeView) {
			let { target: e, yaw: t, pitch: n, span: r } = this.homeView;
			this.target = [...e], this.yaw = t, this.pitch = n, this.span = r * this.viewFit, this.request();
		} else this.yaw = -.66, this.pitch = e === "foundation-stack" ? 1.38 : .82, this.span = e === "floor1" || e === "floor2" ? 22e3 : e === "services3d" ? 3e4 : e === "foundation-stack" ? 25e3 : e === "masonry3d" ? 27e3 : e === "stairs" ? 8800 : e === "detail" ? 3900 : e === "house" ? 27e3 : ["roof", "frame"].includes(e) ? 22500 : 23500, this.span = Math.min(9e4, this.span * this.viewFit), this.target = e === "floor1" ? [
			7800,
			7900,
			1100
		] : e === "floor2" ? [
			7e3,
			7900,
			4200
		] : e === "services3d" ? [
			7500,
			7e3,
			1e3
		] : e === "foundation-stack" ? [
			7200,
			7500,
			-3500
		] : e === "masonry3d" ? [
			6700,
			7600,
			3400
		] : e === "stairs" ? [
			4900,
			7900,
			1300
		] : e === "detail" ? [
			0,
			0,
			-450
		] : e === "house" ? [
			6700,
			7600,
			3400
		] : ["roof", "frame"].includes(e) ? [
			6500,
			7800,
			5500
		] : [
			6800,
			7600,
			-450
		], this.request();
	}
	clear() {
		this.ruler?.enable(!1), this.walk = null, this.homeView = null, this.resetInput();
		let e = this.gl;
		for (let t of this.layers.values()) t.buffer && e.deleteBuffer(t.buffer), t.edgesBuffer && e.deleteBuffer(t.edgesBuffer), t.tintBuffer && e.deleteBuffer(t.tintBuffer);
		this.layers.clear(), this.labels = [], this.hitTargets = [], this.hitSegments = [];
	}
	dispose() {
		this.inputEvents.abort(), this.resizeObserver?.disconnect(), this.rafId && cancelAnimationFrame(this.rafId), this.clear(), this.ruler?.dispose();
		for (let e of this.gl.getAttachedShaders(this.program) || []) this.gl.deleteShader(e);
		this.gl.deleteProgram(this.program), this.contextLost = !0, this.labelRoot && this.labelRoot.replaceChildren(), this.onPick = null, this.onStats = null, this.gl.getExtension("WEBGL_lose_context")?.loseContext();
	}
	addLayer(e, t, n = {}) {
		let r = {
			id: e,
			color: t,
			visible: !0,
			opacity: 1,
			order: 0,
			count: 0,
			edgeCount: 0,
			actualOffset: [
				0,
				0,
				0
			],
			vertices: [],
			edges: [],
			offset: [
				0,
				0,
				0
			],
			...n
		};
		return this.layers.set(e, r), r;
	}
	face(e, t, n = null, r = null) {
		if (t.length < 3 || t.some((e) => e.length !== 3 || e.some((e) => !Number.isFinite(e)))) return;
		let i = t.filter((e, n) => !n || Math.hypot(...e.map((e, r) => e - t[n - 1][r])) > 1e-7);
		if (i.length > 2 && Math.hypot(...i[0].map((e, t) => e - i[i.length - 1][t])) < 1e-7 && i.pop(), i.length < 3) return;
		let a = [], o = null, s = 0;
		for (let e = 1; e < i.length - 1; e++) {
			let t = i[0], n = i[e], r = i[e + 1], c = n.map((e, n) => e - t[n]), l = r.map((e, n) => e - t[n]), u = [
				c[1] * l[2] - c[2] * l[1],
				c[2] * l[0] - c[0] * l[2],
				c[0] * l[1] - c[1] * l[0]
			], d = Math.hypot(...u);
			d <= 1e-6 || (a.push([
				t,
				n,
				r
			]), d > s && (s = d, o = u));
		}
		if (!o) return;
		let c = n;
		(!c || c.some((e) => !Number.isFinite(e)) || Math.hypot(...c) < 1e-12) && (c = o);
		let l = Math.hypot(...c);
		if (c = c.map((e) => e / l), !e.vertices) throw Error("Слой уже передан в WebGL");
		for (let t of a) for (let n of t) e.vertices.push(n[0] / 1e3, n[1] / 1e3, n[2] / 1e3, ...c);
		r && this.hitTargets.push({
			points: i,
			id: r,
			layer: e.id
		});
	}
	line(e, t, n, r = null) {
		if (!e.edges) throw Error("Слой уже передан в WebGL");
		e.edges.push(...t.map((e) => e / 1e3), 0, 0, 1, ...n.map((e) => e / 1e3), 0, 0, 1), r && this.hitSegments.push({
			a: t,
			b: n,
			id: r,
			layer: e.id
		});
	}
	polyline(e, t, n = !1) {
		for (let n = 1; n < t.length; n++) this.line(e, t[n - 1], t[n]);
		n && t.length && this.line(e, t[t.length - 1], t[0]);
	}
	static boxBounds(e) {
		if (e.length !== 6) throw Error("Границы параллелепипеда должны содержать шесть координат");
		let [t, n, r, i, a, o] = e;
		return [
			t,
			n,
			r,
			i,
			a,
			o
		];
	}
	box(e, t, n, r, i, a, o, s = null, c = !0) {
		let l = [
			[
				t,
				n,
				r
			],
			[
				i,
				n,
				r
			],
			[
				i,
				a,
				r
			],
			[
				t,
				a,
				r
			],
			[
				t,
				n,
				o
			],
			[
				i,
				n,
				o
			],
			[
				i,
				a,
				o
			],
			[
				t,
				a,
				o
			]
		];
		for (let [t, n] of [
			[[
				0,
				3,
				2,
				1
			], [
				0,
				0,
				-1
			]],
			[[
				4,
				5,
				6,
				7
			], [
				0,
				0,
				1
			]],
			[[
				0,
				1,
				5,
				4
			], [
				0,
				-1,
				0
			]],
			[[
				1,
				2,
				6,
				5
			], [
				1,
				0,
				0
			]],
			[[
				2,
				3,
				7,
				6
			], [
				0,
				1,
				0
			]],
			[[
				3,
				0,
				4,
				7
			], [
				-1,
				0,
				0
			]]
		]) this.face(e, t.map((e) => l[e]), n, s);
		if (c) for (let [t, n] of [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0],
			[4, 5],
			[5, 6],
			[6, 7],
			[7, 4],
			[0, 4],
			[1, 5],
			[2, 6],
			[3, 7]
		]) this.line(e, l[t], l[n]);
	}
	beam(e, t, n, r, i, a = null, o = null) {
		let s = n.map((e, n) => e - t[n]), c = Math.hypot(...s);
		if (c < .001) return;
		let l = s.map((e) => e / c), u = o || (Math.abs(l[2]) < .95 ? [
			-l[1],
			l[0],
			0
		] : [
			1,
			0,
			0
		]), d = Math.hypot(...u);
		u = u.map((e) => e / d);
		let f = [
			l[1] * u[2] - l[2] * u[1],
			l[2] * u[0] - l[0] * u[2],
			l[0] * u[1] - l[1] * u[0]
		], p = [];
		for (let e of [t, n]) for (let [t, n] of [
			[-1, -1],
			[1, -1],
			[1, 1],
			[-1, 1]
		]) p.push(e.map((e, a) => e + u[a] * t * r / 2 + f[a] * n * i / 2));
		for (let t of [
			[
				0,
				3,
				2,
				1
			],
			[
				4,
				5,
				6,
				7
			],
			[
				0,
				1,
				5,
				4
			],
			[
				1,
				2,
				6,
				5
			],
			[
				2,
				3,
				7,
				6
			],
			[
				3,
				0,
				4,
				7
			]
		]) this.face(e, t.map((e) => p[e]), null, a);
		for (let [t, n] of [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0],
			[4, 5],
			[5, 6],
			[6, 7],
			[7, 4],
			[0, 4],
			[1, 5],
			[2, 6],
			[3, 7]
		]) this.line(e, p[t], p[n]);
	}
	prism(e, t, r, i, a = null) {
		let o = n.triangulate(t);
		for (let n of o) this.face(e, n.map((e) => [...t[e], i]), [
			0,
			0,
			1
		], a), this.face(e, [...n].reverse().map((e) => [...t[e], r]), [
			0,
			0,
			-1
		], a);
		for (let n = 0; n < t.length; n++) {
			let o = t[n], s = t[(n + 1) % t.length];
			this.face(e, [
				[...o, r],
				[...s, r],
				[...s, i],
				[...o, i]
			], null, a);
		}
		this.polyline(e, t.map((e) => [...e, r]), !0), this.polyline(e, t.map((e) => [...e, i]), !0);
	}
	static tubeFaces(e, t, n, r) {
		let i = t.map((t, n) => t - e[n]), a = Math.hypot(...i);
		if (a < 1e-4) return [];
		for (let e = 0; e < 3; e++) i[e] /= a;
		let o = Math.hypot(i[0], i[1]) > 1e-8 ? [
			-i[1],
			i[0],
			0
		] : [
			1,
			0,
			0
		];
		a = Math.hypot(...o), o = o.map((e) => e / a);
		let s = [], c = [
			i[1] * o[2] - i[2] * o[1],
			i[2] * o[0] - i[0] * o[2],
			i[0] * o[1] - i[1] * o[0]
		];
		for (let i = 0; i < r; i++) {
			let a = (e) => o.map((t, r) => n * (t * Math.cos(e) + c[r] * Math.sin(e))), l = a(i / r * 2 * Math.PI), u = a((i + 1) / r * 2 * Math.PI);
			s.push([
				e.map((e, t) => e + l[t]),
				e.map((e, t) => e + u[t]),
				t.map((e, t) => e + u[t]),
				t.map((e, t) => e + l[t])
			]);
		}
		return s;
	}
	tube(e, t, r, i = 6, a = 6, o = null) {
		for (let s of n.tubeFaces(t, r, i, a)) this.face(e, s, null, o);
	}
	rod(e, t, n = 6, r = null) {
		for (let i = 1; i < t.length; i++) this.tube(e, t[i - 1], t[i], n, 6, r);
	}
	ring(e, t, n, r, i) {
		let a = Array.from({ length: 32 }, (e, a) => [
			t + i * Math.cos(a * Math.PI / 16),
			n + i * Math.sin(a * Math.PI / 16),
			r
		]);
		this.polyline(e, a, !0);
	}
	label(e, t, n = null, r = "#34463d") {
		this.labels.push({
			text: e,
			p: t,
			id: n,
			color: r
		});
	}
	commitLayer(e) {
		if (!e.vertices || !e.edges) return;
		let t = this.gl;
		e.buffer && t.deleteBuffer(e.buffer), e.edgesBuffer && t.deleteBuffer(e.edgesBuffer), e.tintBuffer && t.deleteBuffer(e.tintBuffer);
		let n = (e) => {
			if (!e.length) return null;
			let n = t.createBuffer();
			return t.bindBuffer(t.ARRAY_BUFFER, n), t.bufferData(t.ARRAY_BUFFER, e instanceof Float32Array ? e : new Float32Array(e), t.STATIC_DRAW), n;
		};
		e.rulerTriangles = new Float32Array(e.vertices), e.buffer = n(e.rulerTriangles), e.tintBuffer = n(e.faceTints || []), e.faceTints = null, e.rulerEdges = new Float32Array(e.edges), e.featureSegments = null, e.edgesBuffer = n(e.rulerEdges), e.count = e.vertices.length / 6, e.edgeCount = e.edges.length / 6;
		let r = e.count ? e.rulerTriangles : e.rulerEdges, i = [
			Infinity,
			Infinity,
			Infinity
		], a = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let e = 0; e < r.length; e += 6) for (let t = 0; t < 3; t++) i[t] = Math.min(i[t], r[e + t]), a[t] = Math.max(a[t], r[e + t]);
		e.depthCentre = r.length ? i.map((e, t) => (e + a[t]) / 2) : [
			0,
			0,
			0
		], e.vertices = null, e.edges = null;
	}
	commit() {
		for (let e of this.layers.values()) this.commitLayer(e);
		this.request();
	}
	matrix() {
		if (this.walk) return this.walkMatrix();
		let e = this.canvas.clientWidth, t = this.canvas.clientHeight, n = e / Math.max(1, t), r = this.span / 1e3 / 2, i = [
			Math.cos(this.yaw),
			-Math.sin(this.yaw),
			0
		], a = [
			Math.sin(this.yaw) * Math.cos(this.pitch),
			Math.cos(this.yaw) * Math.cos(this.pitch),
			Math.sin(this.pitch)
		], o = [
			Math.sin(this.yaw) * Math.sin(this.pitch),
			Math.cos(this.yaw) * Math.sin(this.pitch),
			-Math.cos(this.pitch)
		];
		this.basis = {
			right: i,
			up: a,
			depth: o
		};
		let s = this.target.map((e) => e / 1e3), c = (e, t) => e.reduce((e, n, r) => e + n * t[r], 0), l = 1 / (r * n), u = 1 / r, d = 1 / 150, f = this.pan[0] * 2 / Math.max(1, e), p = -this.pan[1] * 2 / Math.max(1, t);
		return new Float32Array([
			i[0] * l,
			a[0] * u,
			o[0] * d,
			0,
			i[1] * l,
			a[1] * u,
			o[1] * d,
			0,
			i[2] * l,
			a[2] * u,
			o[2] * d,
			0,
			-c(i, s) * l + f,
			-c(a, s) * u + p,
			-c(o, s) * d,
			1
		]);
	}
	project(e, t = [
		0,
		0,
		0
	]) {
		let n = this.vp, r = e.map((e, n) => e / 1e3 + (t[n] || 0)), i = n[3] * r[0] + n[7] * r[1] + n[11] * r[2] + n[15];
		return i <= 0 ? [
			Infinity,
			Infinity,
			Infinity
		] : [
			((n[0] * r[0] + n[4] * r[1] + n[8] * r[2] + n[12]) / i + 1) * this.canvas.clientWidth / 2,
			(1 - (n[1] * r[0] + n[5] * r[1] + n[9] * r[2] + n[13]) / i) * this.canvas.clientHeight / 2,
			(n[2] * r[0] + n[6] * r[1] + n[10] * r[2] + n[14]) / i
		];
	}
	draw() {
		if (this.contextLost) return;
		this.stepWalk();
		let e = performance.now(), t = this.gl, n = this.canvas, r = Math.min(window.devicePixelRatio || 1, 2), i = Math.max(1, Math.round(n.clientWidth * r)), a = Math.max(1, Math.round(n.clientHeight * r));
		(n.width !== i || n.height !== a) && (n.width = i, n.height = a), t.viewport(0, 0, i, a), t.clear(t.COLOR_BUFFER_BIT | t.DEPTH_BUFFER_BIT), t.useProgram(this.program), this.vp = this.matrix(), t.uniformMatrix4fv(this.u.vp, !1, this.vp), t.uniform1f(this.u.clipZ, Number.isFinite(this.clipZ) ? this.clipZ / 1e3 : 1e3);
		let o = 0, s = 0, c = (e) => {
			t.bindBuffer(t.ARRAY_BUFFER, e), t.enableVertexAttribArray(this.a.position), t.vertexAttribPointer(this.a.position, 3, t.FLOAT, !1, 24, 0), t.enableVertexAttribArray(this.a.normal), t.vertexAttribPointer(this.a.normal, 3, t.FLOAT, !1, 24, 12);
		}, l = [...this.layers.values()].filter((e) => e.visible && e.opacity > .001 && (!e.dependsOn || this.layers.get(e.dependsOn)?.visible && (this.layers.get(e.dependsOn)?.opacity ?? 0) > .001)), u = (e, n = !1) => {
			let r = n ? e.edgesBuffer : e.buffer;
			if (!r || !n && e.showFaces === !1) return;
			c(r);
			let i = !n && e.useTint && e.tintBuffer;
			i ? (t.bindBuffer(t.ARRAY_BUFFER, i), t.enableVertexAttribArray(this.a.tint), t.vertexAttribPointer(this.a.tint, 3, t.FLOAT, !1, 0, 0)) : t.disableVertexAttribArray(this.a.tint), t.uniform1f(this.u.edgeDepthOffset, n && e.alignEdgesToFaces ? 2 * this.depthUnit * ((e.depthPriority || 0) + 1) : 0), t.uniform1f(this.u.stoneGrain, !n && e.stoneGrain ? 1 : 0);
			let a = e.finishOverlay && this.layers.get(e.finishOverlay)?.visible;
			if (t.uniform1f(this.u.useTint, +!!i), e.depthPriority || a) t.enable(t.POLYGON_OFFSET_FILL), t.polygonOffset(+!!a, -(e.depthPriority || 0));
			else if (e.depthBias) {
				t.enable(t.POLYGON_OFFSET_FILL);
				let n = typeof e.depthBias == "number" ? e.depthBias : 1;
				t.polygonOffset(-n, -n);
			} else t.disable(t.POLYGON_OFFSET_FILL);
			t.uniform3fv(this.u.offset, e.actualOffset);
			let l = e.renderColor || e.color, u = n ? l.map((e) => e * .6) : l;
			t.uniform3fv(this.u.undersideColor, !n && e.undersideColor || u), t.uniform4fv(this.u.color, [...u, n ? Math.min(e.edgeAlpha ?? .55, e.opacity) : e.opacity]), t.uniform1f(this.u.lit, +!n), t.drawArrays(n ? t.LINES : t.TRIANGLES, 0, n ? e.edgeCount : e.count), o++, n || (s += e.count / 3);
		}, d = this.walk ? this.walkBasis().forward : this.basis.depth, f = [], p = [];
		for (let e of l) if (e.actualOffset = e.offset.map((t, n) => t / 1e3 + (n === 2 ? (e.explodeOrder || 0) * this.explode / 1e3 : 0)), e.opacity >= .999) f.push(e);
		else {
			let t = d.reduce((t, n, r) => t + n * ((e.depthCentre?.[r] ?? 0) + e.actualOffset[r]), 0);
			p.push({
				layer: e,
				depth: t
			});
		}
		t.depthMask(!0);
		for (let e of f) u(e);
		t.depthMask(!1);
		for (let e of f) e.showEdges !== !1 && u(e, !0);
		p.sort((e, t) => t.depth - e.depth || (e.layer.order || 0) - (t.layer.order || 0));
		for (let { layer: e } of p) u(e), e.showEdges !== !1 && u(e, !0);
		t.depthMask(!0), this.frameCount++;
		let m = performance.now() - e;
		if (this.lastFrames.push(m), this.lastFrames.length > 120 && this.lastFrames.shift(), this.drawCalls = o, this.triangles = s, this.labelRoot) {
			let e = this.visibleLabels ? this.labels.filter((e) => {
				let t = e.layer ? this.layers.get(e.layer) : void 0;
				return (!t || t.visible) && e.p[2] <= this.clipZ;
			}) : [];
			this.labelRoot.replaceChildren(...e.map((e) => {
				let t = e.layer ? this.layers.get(e.layer) : void 0, r = this.project(e.p, t?.actualOffset), i = document.createElement(e.id ? "button" : "span");
				if (i.className = "world-label" + (e.kind === "room" ? " room-label" : ""), e.kind === "foundation-sleeve" && i.classList.add("foundation-sleeve-label"), i.textContent = e.text, e.kind === "room" && e.width_mm !== void 0) {
					let t = this.project([
						e.p[0] - e.width_mm / 2,
						e.p[1],
						e.p[2]
					]), n = this.project([
						e.p[0] + e.width_mm / 2,
						e.p[1],
						e.p[2]
					]);
					i.style.maxWidth = Math.max(70, Math.min(180, Math.hypot(n[0] - t[0], n[1] - t[1]) * .9)) + "px";
				}
				i.style.left = r[0] + "px", i.style.top = r[1] + "px", i.style.color = e.color ?? "", (r[0] < 0 || r[1] < 0 || r[0] > n.clientWidth || r[1] > n.clientHeight) && (i.hidden = !0);
				let a = e.id;
				return a && (i.onclick = () => this.onPick?.(a)), i;
			}));
		}
		this.ruler.active && this.ruler.draw(), this.onStats?.({
			ms: m,
			triangles: s,
			calls: o,
			frames: this.frameCount
		}), this.walk && (this.keys.size || this.walkControls.size) && this.request();
	}
	request() {
		this.pending || this.contextLost || (this.pending = !0, this.rafId = requestAnimationFrame(() => {
			this.pending = !1, this.draw();
		}));
	}
	pick(e, t) {
		if (this.ruler.active) {
			this.ruler.pick(e, t);
			return;
		}
		if (this.walk) {
			this.pickPerspective(e, t);
			return;
		}
		let r = this.canvas.getBoundingClientRect(), i = e - r.left, a = t - r.top, o = null, s = null;
		for (let e of this.hitTargets) {
			let t = this.layers.get(e.layer);
			if (!t?.visible || t.opacity < .01 || t.dependsOn && (!this.layers.get(t.dependsOn)?.visible || (this.layers.get(t.dependsOn)?.opacity ?? 0) < .01)) continue;
			let r = e.points;
			if (Number.isFinite(this.clipZ)) {
				let e = [];
				for (let t = 0; t < r.length; t++) {
					let n = r[t], i = r[(t + 1) % r.length], a = n[2] <= this.clipZ, o = i[2] <= this.clipZ;
					if (a && e.push(n), a !== o) {
						let t = (this.clipZ - n[2]) / (i[2] - n[2]);
						e.push(n.map((e, n) => e + (i[n] - e) * t));
					}
				}
				r = e;
			}
			if (r.length < 3) continue;
			let s = r.map((e) => this.project(e, t.actualOffset));
			if (n.inside([i, a], s)) {
				let n = s.reduce((e, t) => e + t[2], 0) / s.length, r = t.depthPriority || t.depthBias || 0;
				(!o || n < o.depth - 1e-7 || Math.abs(n - o.depth) <= 1e-7 && r > o.priority) && (o = {
					id: e.id,
					depth: n,
					opacity: t.opacity,
					priority: r
				});
			}
		}
		for (let e of this.hitSegments) {
			let t = this.layers.get(e.layer);
			if (!t?.visible || t.opacity < .01 || t.dependsOn && (!this.layers.get(t.dependsOn)?.visible || (this.layers.get(t.dependsOn)?.opacity ?? 0) < .01)) continue;
			let n = e.a, r = e.b;
			if (n[2] > this.clipZ && r[2] > this.clipZ) continue;
			if (n[2] > this.clipZ != r[2] > this.clipZ) {
				let e = (this.clipZ - n[2]) / (r[2] - n[2]), t = n.map((t, n) => t + (r[n] - t) * e);
				n[2] > this.clipZ ? n = t : r = t;
			}
			let o = this.project(n, t.actualOffset), c = this.project(r, t.actualOffset), l = c[0] - o[0], u = c[1] - o[1], d = l * l + u * u, f = d ? Math.max(0, Math.min(1, ((i - o[0]) * l + (a - o[1]) * u) / d)) : 0, p = Math.hypot(i - o[0] - f * l, a - o[1] - f * u), m = o[2] + f * (c[2] - o[2]);
			p <= 6 && (!s || m < s.depth - 1e-6 || Math.abs(m - s.depth) < 1e-6 && p < s.dist) && (s = {
				id: e.id,
				depth: m,
				dist: p
			});
		}
		s && (!o || o.opacity < .3 || s.depth < o.depth) && (o = s), o && this.onPick?.(o.id);
	}
	resetLayer(e, t, n = {}) {
		let r = this.layers.get(e);
		return r && this.ruler.points.some((e) => e.layer === r) && this.ruler.enable(this.ruler.active), r && (r.buffer && this.gl.deleteBuffer(r.buffer), r.edgesBuffer && this.gl.deleteBuffer(r.edgesBuffer), r.tintBuffer && this.gl.deleteBuffer(r.tintBuffer)), this.hitTargets = this.hitTargets.filter((t) => t.layer !== e), this.hitSegments = this.hitSegments.filter((t) => t.layer !== e), this.addLayer(e, t, {
			...r ? {
				visible: r.visible,
				opacity: r.opacity,
				explodeOrder: r.explodeOrder,
				order: r.order,
				depthPriority: r.depthPriority,
				depthBias: r.depthBias
			} : {},
			...n
		});
	}
	enterWalk(e, t = 0) {
		return this.resetInput(), this.walk = {
			position: [...e],
			heading: t,
			tilt: 0,
			fov: 1.15,
			lastTime: performance.now()
		}, this.keys.clear(), this.pan = [0, 0], this.explode = 0, this.clipZ = Infinity, this.request(), this.walk;
	}
	walkBasis() {
		let e = this.walk;
		if (!e) throw Error("Камера обхода выключена");
		let t = e.heading, n = e.tilt;
		return {
			forward: [
				Math.sin(t) * Math.cos(n),
				Math.cos(t) * Math.cos(n),
				Math.sin(n)
			],
			right: [
				Math.cos(t),
				-Math.sin(t),
				0
			],
			up: [
				-Math.sin(t) * Math.sin(n),
				-Math.cos(t) * Math.sin(n),
				Math.cos(n)
			]
		};
	}
	walkMatrix() {
		let e = this.walk;
		if (!e) throw Error("Камера обхода выключена");
		let { forward: t, right: n, up: r } = this.walkBasis(), i = e.position.map((e) => e / 1e3), a = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight), o = 1 / Math.tan(e.fov / 2), s = 180.04 / -179.96, c = (e) => e.reduce((e, t, n) => e + t * i[n], 0);
		return new Float32Array([
			n[0] * o / a,
			r[0] * o,
			-t[0] * s,
			t[0],
			n[1] * o / a,
			r[1] * o,
			-t[1] * s,
			t[1],
			n[2] * o / a,
			r[2] * o,
			-t[2] * s,
			t[2],
			-c(n) * o / a,
			-c(r) * o,
			c(t) * s + -.08001778172927317,
			-c(t)
		]);
	}
	stepWalk() {
		let e = this.walk;
		if (!e) return;
		let t = performance.now(), n = Math.min(.05, (t - e.lastTime) / 1e3);
		e.lastTime = t;
		let r = /* @__PURE__ */ new Set([...this.keys, ...this.walkControls.values()]), i = (...e) => e.some((e) => r.has(e)), a = +i("w", "ц", "arrowup") - i("s", "ы", "arrowdown"), o = +i("d", "в", "arrowright") - i("a", "ф", "arrowleft"), s = e.flight ? +i("pageup") - i("pagedown") : 0, c = e.flight ? e.tilt : 0, l = a * Math.cos(c), u = [
			Math.sin(e.heading) * l + Math.cos(e.heading) * o,
			Math.cos(e.heading) * l - Math.sin(e.heading) * o,
			a * Math.sin(c) + s
		], d = Math.hypot(...u);
		if (d < 1e-6) return;
		let f = n * (e.flight ? 5200 * (e.speed ?? 1) : 2400) * (i("shift") ? 2 : 1);
		if (e.flight) e.position = e.position.map((e, t) => e + u[t] * f / d);
		else {
			let t = Math.max(1, Math.ceil(f / 50));
			for (let n = 0; n < t; n++) for (let n of [0, 1]) {
				let r = [...e.position];
				r[n] += u[n] * f / (d * t), (!this.walkCollider || this.walkCollider(r, e.position)) && (e.position = r);
			}
		}
		this.onWalkMove?.(e);
	}
	pickPerspective(e, t) {
		if (!this.walk) return;
		let n = this.canvas.getBoundingClientRect(), r = (e - n.left) / n.width * 2 - 1, i = 1 - (t - n.top) / n.height * 2, { forward: a, right: o, up: s } = this.walkBasis(), c = Math.tan(this.walk.fov / 2), l = n.width / n.height, u = a.map((e, t) => e + o[t] * r * c * l + s[t] * i * c), d = this.walk.position, f = null, p = (e, t) => e.map((e, n) => e - t[n]), m = (e, t) => [
			e[1] * t[2] - e[2] * t[1],
			e[2] * t[0] - e[0] * t[2],
			e[0] * t[1] - e[1] * t[0]
		], h = (e, t) => e.reduce((e, n, r) => e + n * t[r], 0);
		for (let e of this.hitTargets) {
			let t = this.layers.get(e.layer);
			if (!t?.visible || t.opacity < .05 || t.id === "selection" || t.dependsOn && !this.layers.get(t.dependsOn)?.visible) continue;
			let n = (t.actualOffset || [
				0,
				0,
				0
			]).map((e) => e * 1e3), r = e.points.map((e) => e.map((e, t) => e + n[t]));
			for (let n = 1; n < r.length - 1; n++) {
				let [i, a, o] = [
					r[0],
					r[n],
					r[n + 1]
				], s = p(a, i), c = p(o, i), l = m(u, c), g = h(s, l);
				if (Math.abs(g) < 1e-8) continue;
				let _ = 1 / g, v = p(d, i), y = _ * h(v, l);
				if (y < 0 || y > 1) continue;
				let b = m(v, s), x = _ * h(u, b);
				if (x < 0 || y + x > 1) continue;
				let S = _ * h(c, b), C = t.depthPriority || t.depthBias || 0;
				S > 40 && (!f || S < f.dist - .01 || Math.abs(S - f.dist) <= .01 && C > f.priority) && (f = {
					id: e.id,
					dist: S,
					priority: C
				});
			}
		}
		f && this.onPick?.(f.id);
	}
	async benchmark(e = 90) {
		let t = [], n = null;
		for (let r = 0; r < e && !this.contextLost; r++) await new Promise((e) => requestAnimationFrame((r) => {
			n !== null && t.push(r - n), n = r, this.yaw += .008, this.draw(), e();
		}));
		return t.sort((e, t) => e - t), {
			fps: 1e3 / (t.length ? t.reduce((e, t) => e + t, 0) / t.length : Infinity),
			p95: t[Math.floor(t.length * .95)] || 0,
			triangles: this.triangles,
			drawCalls: this.drawCalls,
			frames: e,
			dpr: Math.min(devicePixelRatio || 1, 2),
			width: this.canvas.width,
			height: this.canvas.height
		};
	}
	static inside(e, t) {
		let n = !1;
		for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
			let a = t[r], o = t[i];
			a[1] > e[1] != o[1] > e[1] && e[0] < (o[0] - a[0]) * (e[1] - a[1]) / (o[1] - a[1]) + a[0] && (n = !n);
		}
		return n;
	}
	static triangulate(e) {
		let t = e.map((e, t) => t), r = [];
		e.reduce((t, n, r) => {
			let i = e[(r + 1) % e.length];
			return t + n[0] * i[1] - i[0] * n[1];
		}, 0) < 0 && t.reverse();
		let i = 0;
		for (; t.length > 3 && i++ < e.length * e.length;) {
			let i = !1;
			for (let a = 0; a < t.length; a++) {
				let o = t[(a + t.length - 1) % t.length], s = t[a], c = t[(a + 1) % t.length], l = e[o], u = e[s], d = e[c];
				if (!((u[0] - l[0]) * (d[1] - l[1]) - (u[1] - l[1]) * (d[0] - l[0]) <= 0) && !t.some((t) => t !== o && t !== s && t !== c && n.inside(e[t], [
					l,
					u,
					d
				]))) {
					r.push([
						o,
						s,
						c
					]), t.splice(a, 1), i = !0;
					break;
				}
			}
			if (!i) throw Error("Контур нельзя триангулировать");
		}
		return t.length === 3 && r.push(t), r;
	}
};
window.SceneIndex = t, window.HouseGL = n;
export { n as HouseGL };
