// \0rolldown/runtime.js
var e = Object.defineProperty, t = (t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
}, n = class {
	constructor(e, t) {
		this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), this.svg.setAttribute("class", "ruler-overlay"), this.svg.setAttribute("aria-label", "Точки измерения"), this.svg.innerHTML = "<line/>" + ["А", "Б"].map((e, t) => `<g data-handle="${t}" aria-label="Точка ${e}"><circle class="hit" r="16"/><circle class="dot" r="5"/><text x="10" y="-10">${e}</text></g>`).join(""), e.append(this.svg);
		for (let e of this.svg.querySelectorAll("g")) {
			let n = null;
			e.onpointerdown = (t) => {
				n === null && t.button === 0 && (t.preventDefault(), t.stopPropagation(), n = t.pointerId, e.setPointerCapture(n), e.classList.add("moving"));
			}, e.onpointermove = (r) => {
				n === r.pointerId && t(+e.dataset.handle, r);
			}, e.onpointerup = (r) => {
				n === r.pointerId && (t(+e.dataset.handle, r), e.releasePointerCapture(n));
			}, e.onlostpointercapture = e.onpointercancel = () => {
				n = null, e.classList.remove("moving");
			};
		}
	}
	draw(e, t = -1) {
		let n = this.svg.querySelectorAll("g"), r = this.svg.firstElementChild;
		n.forEach((n, i) => {
			let a = e[i];
			n.style.display = a ? "" : "none", a && (n.querySelector("text").textContent = (i ? "Б" : "А") + (i === t ? " · 90°" : ""), n.setAttribute("transform", `translate(${a[0]} ${a[1]})`), r.setAttribute("x" + (i + 1), a[0]), r.setAttribute("y" + (i + 1), a[1]));
		}), r.style.display = e[0] && e[1] ? "" : "none";
	}
};
function r(e, t, n, r) {
	let i = r[0] - n[0], a = r[1] - n[1], o = i * i + a * a;
	return o ? Math.max(0, Math.min(1, ((e - n[0]) * i + (t - n[1]) * a) / o)) : 0;
}
function i(e, t, n) {
	let r = n.map((e, n) => e - t[n]), i = r.reduce((e, t) => e + t * t, 0);
	if (i < 1e-12) return null;
	let a = r.reduce((n, r, i) => n + (e[i] - t[i]) * r, 0) / i;
	if (a < 0 || a > 1) return null;
	let o = t.map((e, t) => e + a * r[t]);
	return Math.hypot(...o.map((t, n) => t - e[n])) > 1e-6 ? o : null;
}
function a(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	for (let n of e) {
		let [e, r] = n, i = e.map((e, t) => e === r[t] ? -1 : t).filter((e) => e >= 0);
		if (i.length !== 1) continue;
		let a = i[0], o = a + ":" + e.filter((e, t) => t !== a).join(",");
		t.has(o) || t.set(o, {
			axis: a,
			intervals: []
		}), t.get(o).intervals.push(e[a] < r[a] ? {
			lo: e,
			hi: r,
			edge: n
		} : {
			lo: r,
			hi: e,
			edge: n
		});
	}
	for (let { axis: e, intervals: r } of t.values()) {
		r.sort((t, n) => t.lo[e] - n.lo[e]);
		for (let t = 0; t < r.length;) {
			let i = t++, a = r[i].lo, o = r[i].hi;
			for (; t < r.length && r[t].lo[e] <= o[e];) r[t].hi[e] > o[e] && (o = r[t].hi), t++;
			if (t - i > 1) {
				let e = [a, o];
				for (let a = i; a < t; a++) n.set(r[a].edge, e);
			}
		}
	}
	return n;
}
function o(e) {
	return e.length === 2 ? e.findIndex((t, n) => {
		if (!t.perpendicularEdge) return !1;
		let r = i(e[1 - n].p, ...t.perpendicularEdge);
		return r && Math.hypot(...r.map((e, n) => e - t.p[n])) < 1e-5;
	}) : -1;
}
function s() {
	return "<button type=\"button\" class=\"ruler-toggle\" aria-pressed=\"false\">Линейка</button><select hidden class=\"ruler-mode\" aria-label=\"Режим линейки\"><option value=\"free\">Свободная</option><option value=\"snap\">Привязка к краям</option><option value=\"perpendicular\">Перпендикуляр к краю · 90°</option></select><button type=\"button\" class=\"ruler-reset\" hidden>Сбросить</button><output hidden aria-live=\"polite\"></output>";
}
var c = class {
	constructor(e) {
		this.g = e, this.points = [], this.active = !1;
		let t = e.canvas.parentElement;
		this.panel = document.createElement("div"), this.panel.className = "ruler-panel", this.panel.innerHTML = s(), this.handles = new n(t, (e, t) => this.pick(t.clientX, t.clientY, e)), t.append(this.panel), this.button = this.panel.querySelector(".ruler-toggle"), this.mode = this.panel.querySelector("select"), this.reset = this.panel.querySelector(".ruler-reset"), this.output = this.panel.querySelector("output"), this.button.onclick = () => this.enable(!this.active), this.reset.onclick = () => this.enable(!0), this.mode.onchange = () => {
			if (this.mode.value === "perpendicular" && this.points.length === 2 && o(this.points) < 0) {
				let t = this.points.pop(), [n, r] = e.project(t.p, t.layer.actualOffset);
				if (this.available(t.layer) && Number.isFinite(n + r)) {
					let e = this.hit(n, r, this.points[0]);
					e && this.points.push(e);
				}
			}
			this.describe(), this.draw();
		}, this.enable(!1);
	}
	enable(e) {
		let t = this.active && !e && this.g.canvas.id === "scene" && this.panel.contains(document.activeElement);
		this.active = e, this.points = [], this.button.setAttribute("aria-pressed", String(e)), t && document.querySelector("#camera-angles > summary")?.focus(), this.output.hidden = this.reset.hidden = this.mode.hidden = !e, this.g.canvas.parentElement.classList.toggle("measuring", e), this.describe(), this.draw();
	}
	dispose() {
		this.panel.remove(), this.handles.svg.remove();
	}
	ray(e, t) {
		let n = this.g, r = n.canvas, i = e - r.clientWidth / 2, a = r.clientHeight / 2 - t;
		if (n.walk) {
			let { forward: e, right: t, up: o } = n.walkBasis(), s = 2 * Math.tan(n.walk.fov / 2) / r.clientHeight;
			return {
				o: n.walk.position,
				d: e.map((e, n) => e + s * (i * t[n] + a * o[n]))
			};
		}
		let { right: o, up: s, depth: c } = n.basis, l = n.span / r.clientHeight;
		return {
			o: n.target.map((e, t) => e + l * ((i - n.pan[0]) * o[t] + (a + n.pan[1]) * s[t]) - 15e4 * c[t]),
			d: c
		};
	}
	surface(e, t) {
		let n = this.g, { o: r, d: i } = this.ray(e, t), a = null;
		for (let e of n.layers.values()) {
			if (!this.available(e) || [
				"guides",
				"selection",
				"dimensions",
				"rebarChecks",
				"rebarSelected",
				"frame-checks",
				"stairChecks"
			].includes(e.id)) continue;
			let t = (e.actualOffset || [
				0,
				0,
				0
			]).map((e) => e * 1e3), o = r.map((e, n) => e - t[n]), s = e.rulerTriangles;
			for (let t = 0; s && t < s.length; t += 18) {
				let r = s[t] * 1e3, c = s[t + 1] * 1e3, l = s[t + 2] * 1e3, u = s[t + 6] * 1e3 - r, d = s[t + 7] * 1e3 - c, f = s[t + 8] * 1e3 - l, p = s[t + 12] * 1e3 - r, m = s[t + 13] * 1e3 - c, h = s[t + 14] * 1e3 - l, g = i[1] * h - i[2] * m, _ = i[2] * p - i[0] * h, v = i[0] * m - i[1] * p, y = u * g + d * _ + f * v;
				if (Math.abs(y) < 1e-9) continue;
				let b = o[0] - r, x = o[1] - c, S = o[2] - l, C = (b * g + x * _ + S * v) / y;
				if (C < 0 || C > 1) continue;
				let w = x * f - S * d, T = S * u - b * f, E = b * d - x * u, D = (i[0] * w + i[1] * T + i[2] * E) / y;
				if (D < 0 || C + D > 1) continue;
				let O = (p * w + m * T + h * E) / y;
				O < (n.walk ? 40 : 0) || a && O >= a.t || o[2] + O * i[2] > n.clipZ + .002 || (a = {
					t: O,
					layer: e,
					p: o.map((e, t) => e + O * i[t]),
					index: t
				});
			}
		}
		return a;
	}
	segments(e) {
		if (e.featureSegments) return e.featureSegments;
		let t = e.rulerEdges, n = [], r = (e, t) => [
			e[t] * 1e3,
			e[t + 1] * 1e3,
			e[t + 2] * 1e3
		];
		for (let e = 0; t && e < t.length; e += 12) n.push([r(t, e), r(t, e + 6)]);
		if (!n.length) {
			let t = e.rulerTriangles, i = /* @__PURE__ */ new Map();
			for (let e = 0; t && e < t.length; e += 18) {
				let n = [
					t[e + 3],
					t[e + 4],
					t[e + 5]
				];
				for (let [a, o] of [
					[e, e + 6],
					[e + 6, e + 12],
					[e + 12, e]
				]) {
					let e = r(t, a), s = r(t, o), c = [e.join(","), s.join(",")].sort().join("/"), l = i.get(c);
					l ? Math.abs(n.reduce((e, t, n) => e + t * l.normal[n], 0)) > .99999 && (l.boundary = !1) : i.set(c, {
						a: e,
						b: s,
						normal: n,
						boundary: !0
					});
				}
			}
			for (let { a: e, b: t, boundary: r } of i.values()) r && n.push([e, t]);
		}
		return e.featureSegments = n, e.rulerRuns = null, n;
	}
	candidate(e, t, n, i, a, o) {
		let s = this.g, c = s.clipZ;
		if (i[2] > c && a[2] > c) return null;
		if (i[2] > c != a[2] > c) {
			let e = (c - i[2]) / (a[2] - i[2]), t = i.map((t, n) => t + e * (a[n] - t));
			i[2] > c ? i = t : a = t;
		}
		let l = n.actualOffset, u = s.project(i, l), d = s.project(a, l);
		if (!Number.isFinite(u[0] + d[0])) return null;
		let f = r(e, t, u, d), p = o ? "край" : "стержень";
		if (o) {
			let n = Math.hypot(u[0] - e, u[1] - t), r = Math.hypot(d[0] - e, d[1] - t);
			Math.min(n, r) <= 7 && (f = n < r ? 0 : 1, p = "вершина");
		}
		let m = u[0] + f * (d[0] - u[0]), h = u[1] + f * (d[1] - u[1]), g = Math.hypot(m - e, h - t);
		if (g > (o ? 12 : 5)) return null;
		let _ = u[2] + f * (d[2] - u[2]);
		if (s.walk) {
			let e = s.walkBasis().forward, t = (t) => t.reduce((t, n, r) => t + (n + (l?.[r] || 0) * 1e3 - s.walk.position[r]) * e[r], 0), n = t(i), r = t(a);
			f = f * n / ((1 - f) * r + f * n);
		}
		return {
			layer: n,
			p: i.map((e, t) => e + f * (a[t] - e)),
			kind: p,
			miss: g,
			depth: _,
			sx: m,
			sy: h,
			edge: [i, a],
			edgePixels: Math.hypot(u[0] - d[0], u[1] - d[1])
		};
	}
	visibleHit(e) {
		let t = this.surface(e.sx, e.sy);
		return !t || t.layer.opacity < .3 || e.depth <= this.g.project(t.p, t.layer.actualOffset)[2] + 1e-5;
	}
	hit(e, t, n) {
		let r = this.g, o = this.surface(e, t), s = this.mode.value !== "free", c = this.mode.value === "perpendicular" && n, l = [], u = /* @__PURE__ */ new Set();
		if (s) {
			o && u.add(o.layer);
			for (let [n, r] of [
				[-8, 0],
				[8, 0],
				[0, -8],
				[0, 8]
			]) {
				let i = this.surface(e + n, t + r);
				i && u.add(i.layer);
			}
			for (let r of u) for (let i of this.segments(r)) {
				let o = this.candidate(e, t, r, ...i, !0);
				o && (n && (r.rulerRuns ??= a(r.featureSegments), o.edge = r.rulerRuns.get(i) || o.edge), l.push(o));
			}
		}
		for (let { a: n, b: i, layer: a } of r.hitSegments) {
			let o = r.layers.get(a);
			if (!this.available(o)) continue;
			let c = this.candidate(e, t, o, n, i, s);
			c && l.push(c);
		}
		let d = (e) => Math.round(e * 2);
		if (l.sort((e, t) => Number(t.kind === "вершина") - Number(e.kind === "вершина") || d(e.miss) - d(t.miss) || e.depth - t.depth || e.miss - t.miss), n && s) {
			let a = [];
			for (let o of l) {
				if (o.edgePixels < 1) continue;
				let s = i(n.p, ...o.edge);
				if (!s || s[2] > r.clipZ + .002) continue;
				let [l, u, d] = r.project(s, o.layer.actualOffset), f = Math.hypot(l - e, u - t);
				!Number.isFinite(f) || !c && f > 16 || a.push({
					hit: o,
					foot: s,
					sx: l,
					sy: u,
					depth: d,
					distance: f
				});
			}
			a.sort((e, t) => d(e.hit.miss) - d(t.hit.miss) || d(e.distance) - d(t.distance) || e.depth - t.depth || e.distance - t.distance);
			for (let e of a) {
				let t = {
					layer: e.hit.layer,
					p: e.foot,
					kind: "край",
					perpendicularEdge: e.hit.edge,
					sx: e.sx,
					sy: e.sy,
					depth: e.depth
				};
				if (this.visibleHit(e.hit) && this.visibleHit(t)) return t;
			}
			if (c) return null;
		}
		for (let e of l) if (this.visibleHit(e)) return e;
		return o && (o.kind = "поверхность"), o;
	}
	pick(e, t, n) {
		if (!this.active || n === void 0 && this.points.length === 2) return;
		let r = n ?? this.points.length, a = this.points[1 - r], s = this.g.canvas.getBoundingClientRect(), c = this.mode.value !== "free" && o(this.points) === 1 - r, l = this.hit(e - s.left, t - s.top, c ? null : a);
		if (!l) this.mode.value === "perpendicular" && a ? this.output.textContent = "Укажите край, на который попадает перпендикуляр." : n === void 0 && (this.output.textContent = "Укажите видимую поверхность или стержень.");
		else {
			if (c) {
				let e = i(l.p, ...a.perpendicularEdge);
				if (e && this.available(a.layer) && e[2] <= this.g.clipZ + .002) {
					let [t, n, r] = this.g.project(e, a.layer.actualOffset);
					if (Number.isFinite(t + n) && this.visibleHit({
						sx: t,
						sy: n,
						depth: r
					})) a.p = e;
					else if (this.mode.value === "perpendicular") return;
				} else if (this.mode.value === "perpendicular") return;
			}
			this.points[r] = l, this.describe(), this.draw();
		}
	}
	describe() {
		let e = this.mode.value === "perpendicular";
		if (this.output.removeAttribute("title"), this.g.walk && this.points.length < 2) this.output.textContent = this.points.length ? e ? "Выберите край стены" : "Укажите точку Б" : "Укажите точку А";
		else if (!this.points.length) this.output.textContent = e ? "Укажите точку А, затем край стены." : "Укажите точки А и Б. Концы отрезка можно перетаскивать.";
		else if (this.points.length === 1) this.output.textContent = `А · ${this.points[0].kind}. ${e ? "Выберите край для перпендикуляра." : "Укажите точку Б."}`;
		else {
			let [e, t] = this.points, n = t.p.map((t, n) => t - e.p[n]), r = (e) => Math.round(e).toLocaleString("ru-RU"), i = o(this.points);
			if (this.g.walk) {
				this.output.textContent = `≈ ${r(Math.hypot(...n))} мм${i >= 0 ? " · 90°" : ""} · в плане ${r(Math.hypot(...n.slice(0, 2)))} мм`, this.output.title = n.map((e, t) => "Δ" + "XYZ"[t] + " " + r(e) + " мм").join(" / ");
				return;
			}
			this.output.textContent = `По модели ≈ ${r(Math.hypot(...n))} мм${i >= 0 ? " · 90°" : ""} · в плане ${r(Math.hypot(...n.slice(0, 2)))} мм · ${n.map((e, t) => "Δ" + "XYZ"[t] + " " + r(e)).join(" / ")} мм · А: ${e.kind}, Б: ${t.kind}`;
		}
	}
	available(e) {
		let t = this.g;
		return e?.visible && e.opacity > .001 && (!e.dependsOn || t.layers.get(e.dependsOn)?.visible && t.layers.get(e.dependsOn).opacity > .001);
	}
	draw() {
		this.handles.draw(this.points.map(({ layer: e, p: t }) => {
			if (!this.available(e) || t[2] > this.g.clipZ + .002) return null;
			let n = this.g.project(t, e.actualOffset);
			return Number.isFinite(n[0]) ? n : null;
		}), o(this.points));
	}
};
// web/ui/resources.ts
function l(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	function r(e, n) {
		return t.has(e) || t.set(e, n().then(() => {
			t.set(e, void 0);
		}).catch((n) => {
			throw t.delete(e), n;
		})), t.get(e);
	}
	async function i(e) {
		let t = await fetch(e);
		if (!t.ok) throw Error(`${t.status} ${t.url}`);
		return t;
	}
	return {
		drawings: n,
		load(t, a, o, s) {
			let c = t.map((t) => r(t, async () => {
				if (Object.hasOwn(e, t)) return e[t]();
				if (!a[t]) throw Error("Unknown viewer resource: " + t);
				o(await (await i(a[t])).json());
			}));
			s?.endsWith(".svg") && c.push(r(s, async () => {
				n.set(s, await (await i(s)).text());
			}));
			let l = c.filter(Boolean);
			return l.length ? Promise.all(l) : void 0;
		}
	};
}
// \0virtual:house/workspace
var u = /* @__PURE__ */ t({}), d, f, p, m, h, g, _, v, y = l({
	renderer: async () => {
		d = (await import("./renderer-Ch1_y40T.js")).HouseGL;
	},
	floor: async () => {
		f = (await import("./floor-CJ9sA6Jb.js")).FloorGeometry;
	},
	rebar: async () => {
		p = (await import("./rebar-BXOVUPmX.js")).RebarLayout;
	},
	"materials-ui": async () => {
		m = (await import("./materials-ui-DbCTrtBW.js")).renderMaterialsPage;
	},
	"services-ui": async () => {
		h = (await import("./services-ui-BX1NICLq.js")).renderServicesPage;
	},
	"roof-ui": async () => {
		g = (await import("./roof-ui-CG5GeHRV.js")).renderRoofPage;
	},
	"sheets-ui": async () => {
		_ = (await import("./sheets-ui-L7-fDbg-.js")).renderSheetsPage;
	},
	"masonry-ui": async () => {
		v = (await import("./masonry-ui-CJhVPk-C.js")).renderMasonryPage;
	}
}), b = null;
function x(e) {
	let t = y?.drawings.get(e);
	if (!t && e?.startsWith("data:image/svg+xml;base64,")) {
		let n = Uint8Array.from(atob(e.split(",")[1]), (e) => e.charCodeAt(0));
		t = new TextDecoder().decode(n);
	}
	if (!t) return null;
	let n = new DOMParser().parseFromString(t, "image/svg+xml"), r = document.importNode(n.documentElement, !0);
	return r.classList.add("typeset-sheet"), r;
}
var S = class {
	constructor(e, t, r, { sites: i = [], crop: c = !1, onChange: l = null, sourceImage: u = null } = {}) {
		this.host = e, this.bar = t, this.rev = ff.revisions[r], this.key = r, this.sites = i, this.onChange = l, this.points = [], this.active = !1;
		let [d, f, p, m, h, g] = this.rev.registration;
		this.matrix = new DOMMatrix([
			p,
			m,
			h,
			g,
			d,
			f
		]), this.inverse = this.matrix.inverse();
		let _ = this.rev.viewBox, [, , v, y] = _, b = I.foundation.slab.render_polygon_mm.map((e) => e.map(Number)), S = (e) => e.map((t, n) => [t, e[(n + 1) % e.length]]);
		if (this.segments = S(b), r.startsWith("house_1")) for (let e of I.floor1.walls) {
			let t = e.bounds_mm.map(Number), n = e.axis, r = t[n], i = t[n + 2], a = I.floor1.openings.filter((t) => t.wall_id === e.id).map((e) => e.bounds_mm.map(Number)).sort((e, t) => e[n] - t[n]), o = (e, r) => {
				if (r <= e) return;
				let i = [...t];
				i[n] = e, i[n + 2] = r;
				let [a, o, s, c] = i;
				this.segments.push(...S([
					[a, o],
					[s, o],
					[s, c],
					[a, c]
				]));
			}, s = r;
			for (let e of a) o(s, Math.min(i, e[n])), s = Math.max(s, e[n + 3]);
			o(s, i);
		}
		else this.segments.push(...I.foundation.plinth.boundary_edges_mm.map((e) => e.map((e) => e.map(Number))));
		this.bounds = r === "house_2:10" ? [
			11800,
			2450,
			15200,
			16200
		] : [
			-800,
			-950,
			15400,
			16500
		], r === "house_2:10" && (this.segments = this.segments.filter(([e, t]) => e[0] >= 11800 && t[0] >= 11800)), this.runs = a(this.segments);
		let C = (v - 1600) / 2, [w, E, D, O] = {
			"house_1:4": [
				280,
				55,
				990,
				970
			],
			"house_1:6": [
				200,
				130,
				1100,
				920
			],
			"house_2:7": [
				102,
				67,
				855,
				825
			],
			"house_2:10": [
				900,
				105,
				615,
				690
			],
			"embeds:1": [
				96,
				85,
				863,
				820
			]
		}[r];
		this.crop = [
			C + w,
			58 + E,
			D,
			O
		], this.full = _, this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), this.svg.classList.add("sheet-art"), this.svg.setAttribute("role", "img"), this.svg.setAttribute("aria-label", "Редакция листа без дуги");
		let ee = x(u || this.rev.image);
		this.svg.innerHTML = ee ? "<g class=\"plan-sites\"></g>" : `<image x="0" y="0" width="${v}" height="${y}" href="${u || this.rev.image}"/><g class="plan-sites"></g>`, ee && (ee.setAttribute("width", v), ee.setAttribute("height", y), this.svg.prepend(ee));
		let te = document.createElement("div");
		te.className = "sheet-scroll", e.before(te), te.append(e), this.scroll = te, T(te, e), e.append(this.svg), this.handles = new n(e, (e, t) => this.pick(t, e)), t.innerHTML = s() + "<button type=\"button\" class=\"sheet-zoom\"></button><button type=\"button\" class=\"zoom-minus\" aria-label=\"Уменьшить масштаб\">−</button><button type=\"button\" class=\"zoom-plus\" aria-label=\"Увеличить масштаб\">+</button>", this.toggle = t.querySelector(".ruler-toggle"), this.mode = t.querySelector("select"), this.reset = t.querySelector(".ruler-reset"), this.out = t.querySelector("output"), this.level = 1, this.plus = t.querySelector(".zoom-plus"), this.minus = t.querySelector(".zoom-minus"), this.plus.onclick = () => this.magnify(1.5), this.minus.onclick = () => this.magnify(1 / 1.5), this.zoom = t.querySelector(".sheet-zoom"), this.zoom.onclick = () => this.frame(!this.cropped), this.toggle.onclick = () => this.enable(!this.active), this.reset.onclick = () => {
			this.points = [], this.refresh();
		}, this.mode.onchange = () => {
			if (this.mode.value === "perpendicular" && this.points.length === 2 && o(this.points) < 0) {
				let [e, t] = this.screen(this.points.pop().p);
				this.pick({
					clientX: e,
					clientY: t
				}, 1);
			}
			this.refresh();
		}, this.svg.onpointerdown = (e) => {
			this.down = [e.clientX, e.clientY];
		}, this.svg.onpointercancel = () => {
			this.down = null;
		}, this.svg.onpointerup = (e) => {
			this.active && this.down && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5 && this.points.length < 2 && this.pick(e, this.points.length), this.down = null;
		}, this.observer = new ResizeObserver(() => this.draw()), this.observer.observe(e), this.frame(c), this.enable(!1);
	}
	frame(e) {
		this.cropped = e;
		let t = e ? this.crop : this.full;
		this.svg.setAttribute("viewBox", t.join(" ")), this.svg.style.aspectRatio = t[2] + "/" + t[3], this.zoom.textContent = e ? "Весь лист" : "Область плана", this.level = 1, this.magnify(1);
	}
	magnify(e) {
		let t = this.level, n = this.scroll, r = (n.scrollLeft + n.clientWidth / 2) / (this.host.offsetWidth || 1), i = (n.scrollTop + n.clientHeight / 2) / (this.host.offsetHeight || 1);
		this.level = Math.max(1, Math.min(3.375, t * e)), this.host.style.width = 100 * this.level + "%", this.plus.disabled = this.level >= 3.375, this.minus.disabled = this.level <= 1, t !== this.level && (n.scrollLeft = r * this.host.offsetWidth - n.clientWidth / 2, n.scrollTop = i * this.host.offsetHeight - n.clientHeight / 2), this.draw();
	}
	dispose() {
		this.observer.disconnect();
	}
	enable(e) {
		this.active = e, this.toggle.setAttribute("aria-pressed", String(e)), this.host.classList.toggle("measuring", e), this.mode.hidden = this.reset.hidden = this.out.hidden = !e, this.refresh();
	}
	sheetPoint(e) {
		return new DOMPoint(...e).matrixTransform(this.matrix);
	}
	screen(e) {
		let t = this.svg.getScreenCTM();
		if (!t) return [0, 0];
		let n = this.sheetPoint(e).matrixTransform(t);
		return [n.x, n.y];
	}
	pick(e, t) {
		if (!this.active) return;
		let n = new DOMPoint(e.clientX, e.clientY).matrixTransform(this.svg.getScreenCTM().inverse()).matrixTransform(this.inverse), [a, s, c, l] = this.bounds;
		if (n.x < a || n.x > c || n.y < s || n.y > l) {
			this.out.textContent = "Укажите точку внутри области плана.";
			return;
		}
		let u = {
			p: [n.x, n.y],
			kind: "свободно"
		}, d = this.points[1 - t];
		if (this.mode.value !== "free") {
			let n = o(this.points) === 1 - t, a = n ? null : d, s = this.mode.value === "perpendicular" && a, c = null, l = null, f = (t, n, r, i, a) => {
				let o = this.screen(t), s = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
				s <= i && (!c || r < c.rank || r === c.rank && s < c.dist) && (c = {
					p: t,
					kind: n,
					rank: r,
					dist: s,
					site: a
				});
			};
			for (let e of this.sites) f([+e.x_mm, +e.y_mm], e.label, 0, 11, e);
			for (let t of this.segments) {
				let [n, o] = t;
				f(n, "вершина", 1, 7), f(o, "вершина", 1, 7);
				let c = r(e.clientX, e.clientY, this.screen(n), this.screen(o)), u = n.map((e, t) => e + c * (o[t] - e));
				if (f(u, "край", 2, 11), !a) continue;
				let d = this.screen(u), p = Math.hypot(d[0] - e.clientX, d[1] - e.clientY);
				if (p > 11) continue;
				let m = this.runs.get(t) || t, h = i(a.p, ...m);
				if (!h) continue;
				let g = this.screen(h), _ = Math.hypot(g[0] - e.clientX, g[1] - e.clientY);
				!s && _ > 16 || (!l || p < l.miss || p === l.miss && _ < l.distance) && (l = {
					p: h,
					kind: "край",
					perpendicularEdge: m,
					miss: p,
					distance: _
				});
			}
			if (s && !l) {
				this.out.textContent = "Укажите край, на который попадает перпендикуляр.";
				return;
			}
			if (l && (s || !c?.site) ? u = l : c && (u = c), n) {
				let e = i(u.p, ...d.perpendicularEdge);
				if (e) d.p = e;
				else if (this.mode.value === "perpendicular") return;
			}
		}
		this.points[t] = u, this.refresh();
	}
	refresh() {
		let [e, t] = this.points, n = this.mode.value === "perpendicular", r = o(this.points);
		this.out.textContent = e && t ? `А–Б ≈ ${U(Math.hypot(...e.p.map((e, n) => e - t.p[n])), 0)} мм${r >= 0 ? " · 90°" : ""} · А: ${e.kind}, Б: ${t.kind}` : e ? n ? "Выберите край для перпендикуляра." : "Укажите точку Б." : n ? "Укажите точку А, затем край стены." : "Укажите точки А и Б на плане.", this.draw(), this.onChange && this.onChange(this.points);
	}
	draw() {
		if (!this.handles) return;
		let e = this.host.getBoundingClientRect();
		this.handles.draw(this.active ? this.points.map(({ p: t }) => {
			let [n, r] = this.screen(t);
			return [n - e.left, r - e.top];
		}) : [], o(this.points));
	}
	markSites() {
		let e = this.svg.querySelector(".plan-sites");
		e.innerHTML = this.sites.map((e) => {
			let { x: t, y: n } = this.sheetPoint([+e.x_mm, +e.y_mm]);
			return `<circle cx="${t}" cy="${n}" r="4.7" fill="none" stroke="${e.proposal ? "var(--drawing-proposed-site)" : "var(--drawing-existing-site)"}" stroke-width="1.6"/>` + (e.proposal ? `<text x="${t + 8}" y="${n - 8}" fill="var(--drawing-proposed-text)" font-size="11">В1*</text>` : "");
		}).join("");
	}
}, C = class {
	constructor(e, t, r) {
		this.host = e, this.img = r, this.bar = t, this.points = [], this.scale = 0, this.closed = !1, this.wall = [], e.classList.add("measuring"), this.handles = new n(e, (e, t) => this.pick(e, t)), this.handles.draw([]), this.guide = document.createElementNS("http://www.w3.org/2000/svg", "path"), this.guide.setAttribute("class", "scan-wall-guide"), this.handles.svg.append(this.guide), t.innerHTML = "<label>Режим <select class=\"scan-mode\"><option value=\"free\">Свободная</option><option value=\"snap\">Привязка к штрихам</option><option disabled value=\"perpendicular\">Перпендикуляр к стене · 90°</option></select></label><label class=\"scan-length\">Подписанный размер, мм <input type=\"number\" min=\"0.001\" step=\"any\" inputmode=\"decimal\"></label><button class=\"scan-apply\" disabled>Применить масштаб</button><button class=\"scan-reset\">Сбросить точки</button><button class=\"scan-wall-reset\" hidden>Выбрать другую стену</button><button class=\"scan-calibrate\" hidden>Задать масштаб заново</button><output aria-live=\"polite\"></output>", this.mode = t.querySelector("select"), this.input = t.querySelector("input"), this.out = t.querySelector("output"), this.apply = t.querySelector(".scan-apply");
		let i = t.querySelector(".scan-calibrate"), a = this.mode.querySelector("[value=perpendicular]"), o = t.querySelector(".scan-wall-reset");
		this.mode.onchange = () => {
			(this.wall.length || this.mode.value === "perpendicular") && (this.points = []), this.wall = [], o.hidden = this.mode.value !== "perpendicular", this.refresh();
		}, o.onclick = () => {
			this.wall = [], this.points = [], this.refresh();
		}, this.apply.onclick = () => {
			let e = this.input.valueAsNumber, t = this.distance();
			e > 0 && Number.isFinite(e) && t > 0 && (this.scale = e / t, a.disabled = !1, this.points = [], this.input.closest("label").hidden = this.apply.hidden = !0, i.hidden = !1, this.refresh());
		}, i.onclick = () => {
			this.mode.value = "free", a.disabled = !0, this.wall = [], o.hidden = !0, this.scale = 0, this.points = [], this.input.value = "", this.input.closest("label").hidden = this.apply.hidden = !1, i.hidden = !0, this.refresh();
		}, t.querySelector(".scan-reset").onclick = () => {
			this.points = [], this.refresh();
		}, this.input.oninput = () => this.refresh(), r.onpointerdown = (e) => {
			this.down = [e.clientX, e.clientY];
		}, r.onpointercancel = () => {
			this.down = null;
		}, r.onpointerup = (e) => {
			this.down && this.points.length < 2 && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5 && this.pick(this.points.length, e), this.down = null;
		}, r.draggable = !1, this.observer = new ResizeObserver(() => this.draw()), this.observer.observe(e), r.decode().then(() => {
			if (this.closed) return;
			let e = document.createElement("canvas");
			e.width = r.naturalWidth, e.height = r.naturalHeight;
			let t = e.getContext("2d");
			t.drawImage(r, 0, 0), this.ink = t.getImageData(0, 0, e.width, e.height).data;
		}).catch(() => {
			this.mode.querySelector("[value=snap]").disabled = !0;
		}), this.refresh();
	}
	dispose() {
		this.closed = !0, this.observer.disconnect(), this.ink = null;
	}
	distance() {
		let [e, t] = this.points;
		return e && t ? Math.hypot(e[0] - t[0], e[1] - t[1]) : 0;
	}
	pick(e, t) {
		let n = this.img, a = n.getBoundingClientRect(), o = n.naturalWidth / a.width, s = (t.clientX - a.left) * o, c = (t.clientY - a.top) * o;
		if (!(!o || s < 0 || c < 0 || s > n.naturalWidth || c > n.naturalHeight)) {
			if (this.mode.value === "snap" && this.ink) {
				let e = Math.min(70, 9 * o), t = e * e, r = s, i = c, a = n.naturalWidth, l = n.naturalHeight;
				for (let n = Math.max(0, Math.floor(i - e)); n < Math.min(l, i + e + 1); n++) for (let o = Math.max(0, Math.floor(r - e)); o < Math.min(a, r + e + 1); o++) {
					let e = (o - r) ** 2 + (n - i) ** 2;
					e < t && this.ink[(n * a + o) * 4] < 135 && (t = e, s = o, c = n);
				}
			}
			if (this.mode.value === "perpendicular") {
				if (this.wall.length < 2) (!this.wall.length || Math.hypot(s - this.wall[0][0], c - this.wall[0][1]) >= 5 * o) && this.wall.push([s, c]);
				else if (e === 0) {
					let e = i([s, c], ...this.wall);
					if (!e) {
						this.out.textContent = "Перпендикуляр выходит за выбранный участок стены.";
						return;
					}
					this.points = [[s, c], e];
				} else {
					let [e, t] = this.wall, i = r(s, c, e, t), a = e.map((e, n) => e + i * (t[n] - e)), o = this.points[0].map((e, t) => e + a[t] - this.points[1][t]);
					if (o[0] < 0 || o[0] > n.naturalWidth || o[1] < 0 || o[1] > n.naturalHeight) return;
					this.points = [o, a];
				}
			} else this.points[e] = [s, c];
			this.refresh();
		}
	}
	draw() {
		let e = this.img, t = this.host.getBoundingClientRect(), n = e.getBoundingClientRect(), r = n.width / e.naturalWidth, i = ([e, i]) => [n.left - t.left + e * r, n.top - t.top + i * r], a = this.wall.map(i), o = a.map(([e, t]) => `M${e - 4} ${t}h8 M${e} ${t - 4}v8`).join(" ");
		this.guide.setAttribute("d", o + (a.length === 2 ? ` M${a[0]} L${a[1]}` : "")), this.handles.draw(this.points.map(i), a.length === 2 ? 1 : -1);
	}
	refresh() {
		this.apply.disabled = !(this.input.valueAsNumber > 0 && this.distance() > 0);
		let e = this.distance() * this.scale;
		if (this.out.textContent = this.scale ? this.points.length === 2 ? `А–Б ≈ ${U(e, 0)} мм по скану. Концы можно перетаскивать.` : "Укажите две точки в той же проекции." : "Укажите оба конца известного размера и введите число с листа.", this.mode.value === "perpendicular") {
			let t = [
				"Отметьте начало прямого участка стены.",
				"Отметьте конец этого участка.",
				"Укажите точку А, от которой измерять до стены."
			];
			this.out.textContent = this.points.length === 2 ? `А–Б ≈ ${U(e, 0)} мм по скану · 90°. Точка Б сдвигает мерку вдоль стены.` : t[this.wall.length];
		}
		this.draw();
	}
};
function w(e) {
	let t = document.createElement("div"), n = document.createElement("div");
	t.className = "slab-sheet-scale", t.innerHTML = "<button type=\"button\" aria-label=\"Уменьшить лист\">−</button><output>100 %</output><button type=\"button\" aria-label=\"Увеличить лист\">+</button>", n.className = "slab-sheet-scroll", e.before(t, n), n.append(e), T(n, e);
	let [r, i] = t.querySelectorAll("button"), a = [
		1,
		2,
		4,
		8,
		12
	], o = 0;
	function s(s) {
		let c = (n.scrollLeft + n.clientWidth / 2) / e.offsetWidth, l = (n.scrollTop + Math.min(n.clientHeight, e.offsetHeight) / 2) / Math.max(1, e.offsetHeight);
		o = s, e.style.width = a[o] * 100 + "%", n.scrollLeft = c * e.offsetWidth - n.clientWidth / 2, n.scrollTop = l * e.offsetHeight - n.clientHeight / 2, t.querySelector("output").textContent = a[o] * 100 + " %", r.disabled = o === 0, i.disabled = o === a.length - 1;
	}
	r.disabled = !0, r.onclick = () => s(o - 1), i.onclick = () => s(o + 1);
}
function T(e, t) {
	e.tabIndex = 0, e.setAttribute("aria-label", "Чертёж с прокруткой");
	let n = null;
	e.addEventListener("pointerdown", (r) => {
		r.pointerType !== "mouse" || r.button !== 0 || t.classList.contains("measuring") || r.target.closest("text") || !t.contains(r.target) || e.scrollWidth <= e.clientWidth || (n = {
			x: r.clientX,
			y: r.clientY,
			left: e.scrollLeft,
			top: e.scrollTop
		}, e.setPointerCapture(r.pointerId), r.preventDefault());
	}), e.addEventListener("pointermove", (t) => {
		n && e.scrollTo(n.left + n.x - t.clientX, n.top + n.y - t.clientY);
	}), e.addEventListener("lostpointercapture", () => {
		n = null;
	});
}
var E = null, D = null, O = 1, ee = "lower", te = null;
function ne(e, t, n, r, i, a) {
	for (let o of n.masonry_boxes_mm) {
		let [n, s, c, l, u, d] = o.map(Number), f = Math.max(r, c), p = Math.min(i, d);
		f < p && e.box(t, n, s, f, l, u, p, a, !1);
	}
}
var re = (e, t) => Number(e[2]) <= t && t < Number(e[5]);
function ie(e, t) {
	let n = e.cores.find((e) => e.id === t.channel_id), r = e.bounds_mm.map(Number), i = n.bounds_mm.map(Number), a = t.bounds_mm.map(Number), o = t.route, s = t.side === "east" ? 0 : 1, c = 1 - s, l = (a[c] + a[c + 3]) / 2, u = r[s] - 180, d = r[s + 3] + 180, f = (e) => 18 + (e - u) * 245 / (d - u), p = (e) => 273 - (e - r[2]) * 248 / (r[5] - r[2]), m = (e, t, n, r, i) => `<rect x="${f(e)}" y="${p(r)}" width="${f(n) - f(e)}" height="${p(t) - p(r)}" fill="${i}"/>`, h = e.masonry_boxes_mm.map((e) => e.map(Number)).filter((e) => e[c] < l && l < e[c + 3]).map((e) => m(e[s], e[2], e[s + 3], e[5], "var(--drawing-shaft-brick)")).join(""), g = m(a[s], a[2], a[s + 3], a[5], "var(--drawing-shaft-throat)"), _ = m(i[s], a[2], i[s + 3], i[5], "var(--drawing-shaft-duct)"), v = {
		east: "восток",
		north: "север",
		south: "юг"
	}[t.side], y = o.rooms.map((e) => `№ ${V(e.id)} · ${V(e.name)}`).join(", ") || "помещение не определено", b = (e) => `+${U(e / 1e3, 3)} м`, x = (e, t, n = 0) => `<text x="280" y="${p(e) + n}" fill="currentColor" font-size="14">${t}</text>`, S = n.id.split("core")[1], C = o.rooms.some((e) => e.id === "6") ? "<p>В сауне № 6 оба входа расположены на 370 мм выше верха сценарной обшивки (+2,310 м). От верха каждого входа до низа плиты 200 мм. Чистовой потолок, организация притока и воздухообмен требуют отдельного решения.</p>" : "", w = o.above_slab_mm ? `Низ вертикали на ${U(o.above_slab_mm)} мм выше Пм 1.` : "Обе геометрии Пм 1 оставляют вертикаль открытой.";
	return `<p><b>${y}</b> · ${t.floor === "floor1" ? "первый этаж" : "мансарда"} · вход на ${v}.
 Вертикаль № ${S}, сечение ${U(i[3] - i[0])} × ${U(i[4] - i[1])} мм.</p>
 <svg role="img" aria-label="Разрез по вертикали ${S} и её боковому входу" viewBox="0 0 540 292" class="shaft-section">
 ${h}${_}${g}${x(i[5], b(i[5]) + " · устье", 5)}${x(a[2], b(a[2]) + "…" + b(a[5]) + " · вход", 4)}
 </svg><p>Разрез по ${s === 0 ? "X" : "Y"} через ${s === 0 ? "Y" : "X"} = ${U(l)} мм. Кирпич показан коричневым, боковой вход и вертикаль — зелёным. Горизонталь и высота даны в разных масштабах.</p>
 <p>Площадь стыка входа и вертикали ${U(o.connection_area_mm2)} мм². Перекрытие грани смежной кладкой ${U(o.face_blocked_m2, 6)} м²${o.face_contacts.map((e) => " · " + V(e.wall_id)).join("")}. ${w} Вырез кровли и наружные пояса свободны над каналом до верха кирпича. Исполнение наружного выпуска и расход воздуха уточняются.</p>${C}`;
}
function ae(e) {
	return z(["floor1", "facts"], () => {
		let t = I.floor1.shaft_masonry, n = t.bed_study, r = n.wire_layout, i = {
			floor1: "Под перекрытием",
			slab_band: "В толще Пм 1",
			above_slab: "Над Пм 1"
		}, a = t.rows.map((e) => `<tr><th>${V(e.label)}</th>${e.segments.map((e) => `<td>${U(e.masonry_m3, 6)}</td>`).join("")}<td>${U(e.segments.reduce((e, t) => e + Number(t.masonry_m3), 0), 6)}</td></tr>`).join(""), o = t.rows.flatMap((e) => e.inlets).reduce((e, t) => e + Number(t.mesh.wire_length_m), 0), s = new Map(t.floor1_mouth_review.rows.map((e) => [e.id, e]));
		K("АР-19…21", "Кирпичные вентблоки", `
   <div class="table-wrap"><table><thead><tr><th>Шахта</th>${Object.values(i).map((e) => `<th>${e}, м³</th>`).join("")}<th>Всего, м³</th></tr></thead><tbody>${a}</tbody></table></div>
   <p>Расчёт с вычетом каналов и подводов даёт ${U(t.model_masonry_m3, 6)} м³. В АР-1 указано ${W("material.vent_brick.quantity", U(t.issued_masonry_m3) + " м³")}. ${V(t.quantity_note)}</p>
   <p>${t.inlet_count} подводов с суммарным просветом ${U(t.inlet_mesh_clear_area_m2, 6)} м². В примерке ${U(o, 3)} м прутков Ø4. ${V(t.inlet_mesh_method)} Размеры заготовок и крепление открыты.</p>
   <button data-shaft-finishes>Утепление и пояса над кровлей</button>
   <button data-slab-shafts>Примыкания шахт к Пм 1</button>
   <button data-lintel-shaft-joint>Примыкание ВК-3 к ПР-2</button>
   <button data-shaft-brick-courses>Порядовка вентблоков</button>
   <div class="row-controls">
    <label>Шахта<select id="shaft-select">${t.rows.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
    <label>Отметка горизонтального среза<select id="shaft-level">${[
			0,
			500,
			1500,
			2700,
			3300,
			6200,
			9e3
		].map((e) => `<option value="${e}" ${e === 2700 ? "selected" : ""}>${U(e / 1e3, 3)} м</option>`).join("")}</select></label>
   </div><div id="shaft-section"></div>
   <details id="shaft-bed-study"><summary>Горизонтальные швы и кладочная сетка</summary>
    <p>${W("vents.row_interval", "АР-2, п. 17")} задаёт сетку Ø${U(n.mesh_diameter_mm)} через ${U(n.row_interval)} рядов. Для примерки использованы ${W(r.pitch_reference_fact_id, `${U(r.pitch_mm)} мм по аналогии с сеткой подводов`)} и ${U(r.axis_edge_offset_mm)} мм от граней до осей прутков. Высота кирпича принята 65 мм, отсчёт от −0,130 м.</p>
    <div class="table-wrap"><table id="shaft-bed-totals"><thead><tr><th>Высота ряда</th><th>Габарит швов, м³</th><th>Отметок с сеткой</th><th>Площадь под сетку, м²</th><th>Прутки, м</th><th>Масса, кг</th><th>Раствор в швах за вычетом стали, м³</th></tr></thead><tbody>
    ${n.variants.map((e) => `<tr><th>${U(e.module_mm)} мм</th><td>${U(e.horizontal_mortar_m3, 6)}</td><td>${U(e.mesh_planes)}</td><td>${U(e.mesh_area_m2, 6)}</td><td>${U(e.wire_length_m, 3)}</td><td>${U(e.wire_mass_kg, 3)}</td><td>${U(e.net_horizontal_mortar_m3, 6)}</td></tr>`).join("")}
    </tbody></table></div>
    <p>У сетки из двух направлений Ø${U(n.mesh_diameter_mm)} между сталью и верхом или низом шва в примерке остаётся ${U(n.variants[0].face_allowance_mm)} и ${U(n.variants[1].face_allowance_mm)} мм соответственно. Рабочие отступы, нахлёсты, торцевые швы и раскрой остаются открытыми.</p>
    <label>Высота ряда <select id="shaft-bed-variant">${n.variants.map((e) => `<option value="${e.id}">${U(e.module_mm)} мм · шов ${U(e.bed_mm)} мм</option>`).join("")}</select></label>
    <div id="shaft-bed-detail"></div>
   </details>`);
		let c = B("shaft-select"), l = B("shaft-level");
		t.rows.some((t) => t.id === e) && (c.value = e);
		function u() {
			let e = t.rows.find((e) => e.id === c.value), n = Number(l.value), [r, i, , a, o] = e.bounds_mm.map(Number), u = (e) => re(e, n), d = e.masonry_boxes_mm.filter(u).map((e) => {
				let [t, n, , i, a] = e.map(Number);
				return `<rect x="${t - r}" y="${o - a}" width="${i - t}" height="${a - n}" fill="var(--drawing-shaft-cut)"/>`;
			}).join(""), f = e.cores.filter((e) => u(e.bounds_mm)).length, p = e.inlets.filter((e) => u(e.bounds_mm)).length;
			B("shaft-section").innerHTML = `<svg viewBox="-35 -35 ${a - r + 70} ${o - i + 70}" class="shaft-cross-section" role="img" aria-label="Горизонтальный срез ${V(e.label)}">
    ${d}<rect width="${a - r}" height="${o - i}" fill="none" stroke="var(--drawing-shaft-outline)" stroke-width="3" stroke-dasharray="11 7"/></svg>
    <p>На этом срезе ${f} вертикальных просветов и ${p} боковых подводов. Север сверху. Пунктиром показан наружный габарит.</p>
    ${G(e.source_sheet.source_id, e.source_sheet.pdf_page)}
    <h3>Сетки боковых подводов ${V(e.label)}</h3>
    <div class="table-wrap"><table id="shaft-inlet-mesh"><thead><tr><th>Низ, м</th><th>Сторона</th><th>Проём, мм</th><th>Прутки, м</th><th>Открытая проекция, м²</th></tr></thead><tbody>
    ${e.inlets.map((e) => `<tr><th><button data-inlet-mesh-focus="${V(e.id)}">+${U(e.bounds_mm[2] / 1e3, 3)} · 3D</button></th>
     <td>${{
				east: "Восток",
				north: "Север",
				south: "Юг"
			}[e.side]}</td><td>${e.mesh.clear_size_mm.join(" × ")}</td>
     <td>${U(e.mesh.wire_length_m, 3)}</td><td>${U(e.mesh.open_projection_m2, 6)}</td></tr>
     ${s.get(e.id)?.contacts.map((t) => `<tr><td colspan="5">У подвода +${U(e.bounds_mm[2] / 1e3, 3)} м кладка перекрывает ${U(t.area_m2, 6)} м². ${V(t.label)}. ${G("house_1", 4, "АР-3 · примыкание стены")}
      </td></tr>`).join("") || ""}`).join("")}
    </tbody></table></div>
    ${e.id === "vent2" ? "<p>Вариант Г для санузла № 7. На исходном АР-20 восточный вход целиком перекрывает стена по Е на 0,0196 м². В душевой № 5 и санузлах № 9 и № 20 прямые входы к трём шахтам не установлены. Для дверей помещений № 7, 9, 19 и 20 указаны переточные решётки.</p><button data-vent2-coordination>Сравнить с исходной привязкой и вариантами</button>" : ""}
    <label>Боковой вход и вертикальный разрез<select id="shaft-route">${e.inlets.map((e) => `<option value="${V(e.id)}">Канал ${V(e.channel_id.split("core")[1])} · +${U(e.bounds_mm[2] / 1e3, 3)} м · № ${V(e.route.rooms.map((e) => e.id).join(", "))}</option>`).join("")}</select></label>
    <div id="shaft-route-section"></div>
    <p class="tiny muted">${V(t.head_note)}</p>`;
			let m = B("shaft-route"), h = () => {
				B("shaft-route-section").innerHTML = ie(e, e.inlets.find((e) => e.id === m.value));
			};
			m.onchange = h, h();
			for (let t of B("shaft-inlet-mesh").querySelectorAll("[data-inlet-mesh-focus]")) t.onclick = () => de(e.inlets.find((e) => e.id === t.dataset.inletMeshFocus));
		}
		let d = B("shaft-bed-variant");
		function f() {
			let e = t.rows.find((e) => e.id === c.value), a = n.variants.find((e) => e.id === d.value), o = a.shafts.find((t) => t.id === e.id), s = o.planes.find((e) => Number(e.shared_area_m2) > 0) ?? o.planes[0];
			B("shaft-bed-detail").innerHTML = `<h3>${V(e.label)} · швы и сетка</h3>
    <div class="table-wrap"><table><thead><tr><th>Участок</th><th>Раствор в горизонтальных швах, м³</th><th>Отметок с сеткой</th><th>Площадь кладки под сетку, м²</th><th>Прутки, м</th><th>Масса, кг</th></tr></thead><tbody>
     ${o.bands.map((e) => `<tr><th>${i[e.id]}</th><td>${U(e.net_horizontal_mortar_m3, 6)}</td><td>${U(e.mesh_planes)}</td><td>${U(e.mesh_area_m2, 6)}</td><td>${U(e.wire_length_m, 3)}</td><td>${U(e.wire_mass_kg, 3)}</td></tr>`).join("")}
    </tbody></table></div>
    <label>Отметка посередине шва <select id="shaft-bed-plane">
     ${o.planes.map((e) => `<option value="${e.after_course}" ${e === s ? "selected" : ""}>${U(e.z_mm / 1e3, 3)} м · после ${e.after_course}-го ряда</option>`).join("")}
    </select></label>
    <button id="shaft-bed-focus">Кладочная сетка в 3D</button><p id="shaft-bed-plane-area"></p>`;
			let l = B("shaft-bed-plane"), u = () => o.planes.find((e) => e.after_course === Number(l.value));
			function f() {
				let e = u(), t = Number(e.shared_area_m2), n = r.profiles[e.wire_profile];
				B("shaft-bed-plane-area").textContent = `Сечение кладки ${U(e.area_m2, 6)} м².` + (t ? ` Общая зона с перемычкой ПР-2: ${U(t, 6)} м².` : "") + ` Прутков ${U(n.wire_count)} шт., всего ${U(n.wire_length_m, 3)} м. Связанных участков ${U(n.connected_groups)}.`;
			}
			l.onchange = f, B("shaft-bed-focus").onclick = () => {
				let t = u();
				ce(e, a, t, n.profiles[t.profile]);
			}, f();
		}
		c.onchange = () => {
			u(), f();
		}, l.onchange = u, d.onchange = f, u(), f();
	});
}
function oe(e) {
	return z(["floor1", "facts"], () => {
		let t = I.floor1.shaft_masonry, n = t.brick_courses, r = t.bed_study, i = {
			floor1: "Под Пм 1",
			slab_band: "В толще Пм 1",
			above_slab: "Над Пм 1"
		}, a = (e) => `<td>${U(e.whole_count)}</td><td>${U(e.half_count)}</td><td>${U(e.cut_count)}</td><td>${U(e.thin_count)}</td><td>${U(e.brick_m3, 6)}</td><td>${U(e.vertical_mortar_m3, 6)}</td>`, o = `<th>Целые, шт.</th><th>Половинки, шт.</th><th>Подрезки, шт.</th><th>Из них тоньше ${U(n.thin_piece_limit_mm)} мм</th><th>Кирпич, м³</th><th>Вертикальные швы, м³</th>`;
		K("АР-2 / АР-19…21", "ВК-1…3 · порядовка", `
   <p>Формат ${n.brick_mm.join(" × ")} мм и вертикальный шов ${U(n.head_joint_mm)} мм приняты для обмера. Два варианта используют существующие горизонтальные швы 10 и 12 мм. Каналы, боковые подводы и общий объём с ПР-2 вычтены.</p>
   <div class="table-wrap"><table id="shaft-course-totals"><thead><tr><th>Высота ряда</th>${o}</tr></thead><tbody>
   ${n.variants.map((e, t) => `<tr><th>${U(r.variants[t].module_mm)} мм</th>${a(e.totals)}</tr>`).join("")}</tbody></table></div>
   <div class="row-controls"><label>Шахта <select id="shaft-course-id">${t.rows.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
   <label>Высота ряда <select id="shaft-course-variant">${r.variants.map((e) => `<option value="${V(e.id)}">${U(e.module_mm)} мм</option>`).join("")}</select></label></div>
   <div id="shaft-course-detail"></div>
   <p>Количество относится к отдельным деталям в модели. Рабочая перевязка, размеры изделия, совместный раскрой и закупочный запас остаются открытыми.</p>
   <div class="dialog-links">${G("house_1", 3, "АР-2")}${[
			20,
			21,
			22
		].map((e) => G("house_1", e)).join("")}</div>`);
		let s = B("shaft-course-id"), c = B("shaft-course-variant");
		t.rows.some((t) => t.id === e) && (s.value = e);
		let l = () => {
			let e = t.rows.find((e) => e.id === s.value), r = n.variants.find((e) => e.id === c.value).shafts.find((t) => t.id === e.id), l = e.id === "vent3" ? 25 : r.rows.find((t) => t.top_mm > Number(e.cores[0].bounds_mm[2])).course;
			B("shaft-course-detail").innerHTML = `<div class="table-wrap"><table id="shaft-course-bands"><thead><tr><th>Участок</th>${o}</tr></thead><tbody>
    ${r.bands.map((e) => `<tr><th>${i[e.id]}</th>${a(e)}</tr>`).join("")}</tbody></table></div>
    <label>Ряд <select id="shaft-course-number">${r.rows.map((e) => `<option value="${e.course}" ${e.course === l ? "selected" : ""}>${e.course} · ${U(e.bottom_mm / 1e3, 3)} м</option>`).join("")}</select></label>
    <button id="shaft-course-top">Верхний ряд</button>
    <p id="shaft-course-row-info"></p><button id="shaft-course-focus">Два соседних ряда в 3D</button>`;
			let u = B("shaft-course-number"), d = () => r.rows[Number(u.value) - 1], f = () => {
				let e = d(), t = n.profiles[e.profile];
				B("shaft-course-row-info").textContent = `Высота кирпича в ряду ${U(Number(e.top_mm) - Number(e.bottom_mm))} мм. Деталей ${U(t.length)}. Позиций шва, совпадающих с предыдущим рядом, ${U(e.aligned_joints)}.` + (e.thin_count ? ` Деталей тоньше ${U(n.thin_piece_limit_mm)} мм: ${U(e.thin_count)}.` : "");
			};
			u.onchange = f, B("shaft-course-top").onclick = () => {
				u.value = String(r.rows.at(-1).course), f();
			}, B("shaft-course-focus").onclick = () => se(e, r, d()), f();
		};
		s.onchange = c.onchange = l, l();
	});
}
function se(e, t, n) {
	B("source-dialog").close();
	let r = Number(n.bottom_mm) < Number(e.segments[1].z_mm[0]) ? "floor1" : "floor2";
	return $(L ? "masonry" : "model", r, () => {
		let r = q, i = I.floor1.shaft_masonry.brick_courses;
		N.savedVisibility = new Map([...r.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of r.layers.values()) e.visible = !1;
		let a = {};
		for (let e of [
			"whole",
			"half",
			"cut",
			"below"
		]) {
			let t = "shaftCourse" + e[0].toUpperCase() + e.slice(1);
			a[e] = X(r, t, { showEdges: !0 }), N.savedVisibility.set(t, !1);
		}
		for (let o of t.rows.slice(Math.max(0, n.course - 2), n.course)) for (let [t, s] of i.profiles[o.profile].entries()) {
			let i = `shaft-brick:${e.id}:${o.course}:${t + 1}`, c = a[o === n ? s.kind : "below"];
			for (let e of s.boxes_mm) {
				let t = e.map((e, t) => Number(e) + (t % 3 == 2 ? Number(o.bottom_mm) : 0));
				r.box(c, ...t, i);
			}
			P(r, i, {
				title: `${e.label} · ряд ${o.course} · деталь ${t + 1}`,
				facts: e.input_fact_ids,
				sheets: [[e.source_sheet.source_id, e.source_sheet.pdf_page]],
				note: {
					whole: "Целый кирпич 250 × 120 × 65 мм в примерке.",
					half: "Половинка 120 × 120 × 65 мм в примерке.",
					cut: "Подрезка по габаритам кладки в этом ряду."
				}[s.kind]
			});
		}
		for (let e of Object.values(a)) r.commitLayer(e);
		F(r);
		let [o, s, , c, l] = e.bounds_mm.map(Number);
		r.target = [
			(o + c) / 2,
			(s + l) / 2,
			Number(n.bottom_mm)
		], r.span = Math.max(1060, (c - o) * 1.45, (l - s) * 1.45) * r.fitAspect(), r.yaw = -.51, r.pitch = .87, r.pan = [0, 0], r.labels = [], B("scene-title").textContent = e.label + " · ряд " + n.course, B("scene-notice").innerHTML = `Пробная порядовка. Коричневым показан предыдущий ряд, цветом выделены типы деталей выбранного ряда. <button data-shaft-brick-courses="${V(e.id)}">Порядовка вентблока</button>`, Q(), r.request();
	});
}
function ce(e, t, n, r) {
	B("source-dialog").close();
	let i = n.band === "floor1" ? "floor1" : "floor2";
	return $(L ? "masonry" : "model", i, () => {
		let i = q, a = Number(n.z_mm), o = e.bounds_mm.map(Number), s = I.floor1.shaft_masonry.bed_study, c = s.wire_layout, l = I.floor1.lintel_takeoff.shaft_joint, u = c.profiles[n.wire_profile];
		N.savedVisibility = new Map([...i.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of i.layers.values()) e.visible = !1;
		let d = X(i, "shaftBedContext", { showEdges: !1 }), f = X(i, "shaftBedArea", {
			depthPriority: 8,
			showEdges: !1,
			opacity: .28
		}), p = X(i, "shaftBedConflict", {
			depthPriority: 8,
			showEdges: !1
		}), m = ["shaftBedWireX", "shaftBedWireY"].map((e) => X(i, e, {
			showEdges: !1,
			order: 16
		})), h = [
			d,
			f,
			p,
			...m
		];
		for (let e of h) N.savedVisibility.set(e.id, !1);
		ne(i, d, e.id === l.shaft_id ? { masonry_boxes_mm: l.variants.find((e) => e.id === l.default_variant).shaft_recess_boxes_mm } : e, Math.max(o[2], a - 300), a - t.bed_mm / 2);
		let g = "shaft-bed:" + e.id, _ = (e, t, n) => {
			let [r, o, s, c] = t.map(Number);
			i.face(e, [
				[
					r,
					o,
					a
				],
				[
					s,
					o,
					a
				],
				[
					s,
					c,
					a
				],
				[
					r,
					c,
					a
				]
			], [
				0,
				0,
				1
			], n);
		};
		for (let e of r.rectangles_mm) _(f, e, g);
		for (let e of r.shared_rectangles_mm) _(p, e, null);
		for (let [t, n] of [u.wires_x, u.wires_y].entries()) {
			let r = a + Number(c.z_offsets_mm[t]);
			for (let [a, o, c, l] of n.map((e) => e.map(Number))) i.tube(m[t], [
				a,
				o,
				r
			], [
				c,
				l,
				r
			], Number(s.mesh_diameter_mm) / 2, 12, "shaft-bed-wire:" + e.id);
		}
		let v = Number(n.shared_area_m2);
		P(i, g, {
			title: `${e.label} · сетка после ${n.after_course}-го ряда`,
			facts: [
				"vents.row_interval",
				"vents.mesh_diameter",
				c.pitch_reference_fact_id
			],
			sheets: [["house_1", 3], [e.source_sheet.source_id, e.source_sheet.pdf_page]],
			note: `На отметке ${U(a / 1e3, 3)} м площадь кладки ${U(n.area_m2, 6)} м², высота ряда ${t.module_mm} мм. ` + (v ? `Красным отмечены ${U(v, 6)} м² общего участка с ПР-2. ` : "") + `Пробная сетка — ${U(u.wire_count)} прутков общей длиной ${U(u.wire_length_m, 3)} м. Рабочие отступы и нахлёсты открыты.`
		});
		for (let e of h) i.commitLayer(e);
		F(i), i.target = [
			(o[0] + o[3]) / 2,
			(o[1] + o[4]) / 2,
			a - 95
		], i.span = Math.max(1050, (o[3] - o[0]) * 1.28, (o[4] - o[1]) * 1.28) * i.fitAspect(), i.yaw = -.6, i.pitch = .67, i.pan = [0, 0], Gc(g), i.layers.get("selection").visible = !1, Q(), i.request();
	});
}
function le() {
	return z(["floor1", "facts"], () => {
		let e = I.floor1.shaft_masonry.vent2_coordination, [, t, n, , r, i] = e.original_bounds_mm, a = (e) => e ? U(e, 7) : "—", o = e.variants.find((e) => e.id === "turn-south"), s = e.variants.find((e) => e.id === "east"), c = s.boxes_mm[0][3] - s.boxes_mm[0][0];
		K("АР-20", `Подвод ВК-2 на +${U(n / 1e3, 3)} м`, `
   <p>На исходном АР-20 подвод идёт на восток. Его просвет ${U(r - t)} × ${U(i - n)} мм упирается в кладку по оси Е. Прямое продолжение пересекает ${U(c)} мм кладки до санузла 2.</p>
   <div class="table-wrap"><table id="vent2-variants"><thead><tr><th>Примерка</th><th>Куда выходит</th><th>Выемка в стене с учётом швов, м³</th>
    <th>Выемка в шахте, м³</th><th>Заделка старого подвода, м³</th></tr></thead><tbody>
    ${e.variants.map((e) => `<tr><th><button data-vent2-view="${V(e.id)}">${V(e.label)} · 3D</button></th>
     <td>${V(e.room_name)}</td><td>${a(e.aac_m3)}</td><td>${a(e.shaft_m3)}</td><td>${a(e.east_infill_m3)}</td></tr>`).join("")}
    </tbody></table></div>
   <p>Проверенный участок за каждым выходом имеет глубину ${U(r - t)} мм. У южного выхода под ним ${U(Math.min(...o.stairs.map((e) => e.clearance_below_mm)))} мм до ступени. От верха подвода до нижней отметки Пм 1 — ${U(e.slab_head_gap_mm)} мм.</p>
   <p>В основной модели с 26.11.2026 принят северный вход непосредственно в санузел № 7 (вариант Г). Восточный вход заложен. Таблица сравнивает варианты с исходным АР-20. Рабочая перевязка и крепление сетки уточняются.</p>
   <div class="dialog-links">${e.references.map((e) => G(...e)).join("")}</div>
   <button data-shaft-back="vent2">К сечению шахты ВК-2</button>`);
	});
}
function ue(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let t = q, n = I.floor1, r = n.shaft_masonry.vent2_coordination, i = n.shaft_masonry.rows.find((e) => e.id === "vent2"), a = r.variants.find((t) => t.id === e), [o, s, c, l, u, d] = r.original_bounds_mm, [, p, , m, h] = a.probe_mm, g = Math.max(l, m, ...a.boxes_mm.map((e) => e[3])), _ = [
			o - 340,
			Math.min(s, p) - 130,
			c - 160,
			g + 90,
			Math.max(u, h) + 90,
			c
		];
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = !1;
		let v = {};
		for (let [e, n] of Object.entries({
			Brick: { showEdges: !1 },
			Aac: { showEdges: !1 },
			Throat: { showEdges: !0 },
			Passage: { showEdges: !0 },
			Exit: {
				opacity: .36,
				showEdges: !0
			},
			Fill: { showEdges: !0 }
		})) {
			let r = "ventCoord" + e;
			v[e] = X(t, r, n), N.savedVisibility.set(r, !1);
		}
		let y = (e, n) => {
			for (let r of n) {
				let n = _.map((e, t) => t < 3 ? Math.max(e, Number(r[t])) : Math.min(e, Number(r[t])));
				n.slice(0, 3).every((e, t) => e < n[t + 3]) && t.box(e, ...n, null, !1);
			}
		};
		y(v.Brick, a.id === r.selected_variant ? i.masonry_boxes_mm : i.source_masonry_boxes_mm), y(v.Aac, f.solids(n).filter((e) => e.material === "aac").map((e) => e.bounds));
		let b = "vent2-route:" + a.id;
		t.box(a.east_infill_m3 ? v.Fill : v.Throat, ...r.original_bounds_mm, b);
		for (let e of a.boxes_mm) t.box(v.Passage, ...e, b);
		t.box(v.Exit, ...a.probe_mm, b), P(t, b, {
			title: a.label,
			facts: r.source_fact_ids,
			sheets: r.references,
			note: `${a.id === r.selected_variant ? "Вариант Г действующей модели." : "Сравнительная примерка от исходного АР-20."} Подвод ВК-2 в помещение ${a.room_id}. ${r.method}`
		});
		for (let e of Object.values(v)) t.commitLayer(e);
		F(t), t.target = [
			(_[0] + _[3]) / 2,
			(_[1] + _[4]) / 2,
			(c + d) / 2
		], t.span = Math.max(720, _[3] - _[0] + 80, _[4] - _[1] + 80) * t.fitAspect(), t.yaw = -.48, t.pitch = .88, t.pan = [0, 0], t.labels = [], B("scene-title").textContent = "ВК-2 · " + a.label, B("scene-notice").innerHTML = `Синим показана примерка подвода. Прозрачный участок отмечает выход в помещение ${V(a.room_id)}.
   ${a.east_infill_m3 ? "Оранжевым показан габарит заделки." : ""} <button data-vent2-coordination>Сравнить варианты</button>`, Q(), t.request();
	});
}
function de(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", e.floor, () => {
		let t = e.floor === "floor1" ? "floor1Brick" : "vents";
		N.savedVisibility = new Map([...q.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of q.layers.values()) e.visible = [t, "ventInletMesh"].includes(e.id);
		let n = e.bounds_mm.map(Number);
		q.target = n.slice(0, 3).map((e, t) => (e + n[t + 3]) / 2), q.span = 550 * q.fitAspect(), q.yaw = {
			east: -Math.PI / 2,
			north: Math.PI,
			south: 0
		}[e.side] + .16, q.pitch = 1.39, q.pan = [0, 0], Gc("vent-mesh:" + e.id), q.layers.get("selection").visible = !1, Q(), q.request();
	});
}
function fe() {
	return z(["roof", "facts"], () => {
		let e = I.roof_geometry.shaft_finishes;
		K("АР-12…15 / АР-18…21", "Отделка вентиляционных шахт", `
   <p>Утеплитель класса НГ толщиной 50 мм обмерен между плоскостями скатов и верхом каждой шахты. Кирпичные стенки доведены до отметок АР-19…21. Устья каналов открыты.</p>
   <div class="table-wrap"><table id="shaft-finish-rows"><thead><tr><th>Шахта</th><th>Отметка верха, м</th><th>Устья, шт.</th><th>Утеплитель, м³</th><th>Низ Д-9, м</th></tr></thead><tbody>
   ${e.rows.map((e) => {
			let t = e.bands.find((e) => e.id === "Д-9");
			return `<tr><th><button data-shaft-finish-focus="${e.id}">${e.label} · 3D</button></th><td>+${U(e.top_mm / 1e3, 3)}</td>
    <td>${e.top_channels.length}</td><td>${U(e.insulation.volume_m3, 6)}</td><td>+${U(t.bottom_mm / 1e3, 3)}${t.placement === "source_bottom" ? "" : " · примерка"}</td></tr>`;
		}).join("")}
   </tbody></table></div>
   <p>Всего утеплителя ${U(e.total_insulation_m3, 6)} м³. В плане от утеплителя до рамки выреза на всех сторонах 80 мм. Материал заполнения, кровельные фартуки и защита устьев требуют рабочей деталировки.</p>
   <div class="table-wrap"><table><thead><tr><th>Пояс</th><th>По тыльной кромке, м</th><th>По наружной кромке, м</th><th>АР-18, м</th></tr></thead><tbody>
   ${e.schedule.map((e) => `<tr><th>${e.id}</th><td>${U(e.backing_perimeter_m, 3)}</td><td>${U(e.outside_perimeter_m, 3)}</td><td>${W(e.issued_fact_id, U(e.issued_m))}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Пояса расположены снаружи утеплителя. Для ВК-2 и ВК-3 низ Д-9 отложен по перепаду 630 мм высокой шахты. Геометрия угловых стыков, крепление, заводские длины и отходы открыты.</p>
   <div class="dialog-links">${e.references.map((e) => G(...e)).join("")}</div>`), B("dialog-body").querySelectorAll("[data-shaft-finish-focus]").forEach((t) => t.onclick = () => {
			let n = e.rows.find((e) => e.id === t.dataset.shaftFinishFocus);
			B("source-dialog").close(), $("model", "house", () => {
				let [e, t, r, i] = n.masonry_mm;
				q.target = [
					(e + r) / 2,
					(t + i) / 2,
					n.top_mm - 320
				], q.span = 2400 * q.fitAspect(), q.yaw = -.62, q.pitch = .69, q.pan = [0, 0], Gc("vent-head:" + n.id), q.request();
			});
		});
	});
}
function pe() {
	let e = Mr().id, t = ee === "lower" && D, n = I.floor1.masonry_takeoff;
	if (!t) return {
		variant: e,
		parameters: n.parameters,
		result: n.variants.find((t) => t.stair_variant === e)
	};
	if (te?.scenario !== t || te.variant !== e) {
		let r = gl();
		te = {
			scenario: t,
			variant: e,
			parameters: t.parameters,
			result: {
				...f.masonryTakeoff(I.floor1, t, r, Mr().landing_joint.masonry_seats.boxes_mm.shared_courses),
				reinforcement: f.masonryReinforcement(I.floor1, t, r, n.reinforcement_rules)
			}
		};
	}
	return te;
}
function me() {
	return z([
		"facts",
		"floor1",
		"structure",
		"floor"
	], () => {
		let { variant: e, parameters: t, result: n } = pe(), r = I.floor1.masonry_takeoff, i = {
			external: "Наружные стены",
			internal: "Внутренние несущие",
			partition: "Перегородки",
			unconfirmed: "У двери 7 · материал открыт"
		}, a = n.landing_shared_masonry, o = (e) => {
			let n = { ...e };
			for (let [e, t] of Object.entries(a.accounted_m3)) n[e] -= t;
			return n.block_volume_equivalent != null && (n.block_volume_equivalent = Math.ceil(n.net_blocks_m3 * 1e9 / (t.length * t.height * n.thickness_mm) - 1e-9)), n;
		}, s = (e) => `<tr><td>${V(i[e.role])} · ${e.thickness_mm} мм</td><td>${U(e.placed_pieces)}</td><td>${U(e.net_blocks_m3, 6)}</td><td>${e.block_volume_equivalent === null ? "—" : U(e.block_volume_equivalent)}</td><td>${U(e.bed_m3, 6)}</td><td>${U(e.horizontal_glue_m3, 6)}</td><td>${U(e.vertical_glue_m3, 6)}</td></tr>`, c = new Map(I.floor1.walls.map((e) => [e.id, e])), l = n.walls.map((e) => e.wall_id === "boiler" ? o(e) : e).map((e) => `<tr><td>${V(c.get(e.wall_id).label)}</td><td>${e.thickness_mm}</td><td>${U(e.placed_pieces)}</td><td>${U(e.net_blocks_m3, 6)}</td><td>${U(e.bed_m3, 6)}</td><td>${U(e.horizontal_glue_m3 + e.vertical_glue_m3, 6)}</td></tr>`).join(""), u = o(n.total), d = I.floor1.bearing_review.variants.find((t) => t.id === e), f = d.rows.find((e) => e.wall_id === "boiler");
		K("АР-1 / АР-2", "Кладка первого этажа", `
   <p>Блок ${U(t.length)} × ${U(t.height)} мм, шов ${U(t.joint)} мм, постель ${U(t.bed)} мм. ${V(Mr().label)}.</p>
   <button data-masonry-rebar>Раскладка арматуры и штраб</button> <button data-wall-bearing>Опирание стен и перегородок</button>
   <div class="table-wrap"><table><thead><tr><th>Участок</th><th>Части</th><th>AAC, м³</th><th>Целые по объёму, шт.</th><th>Постель, м³</th><th>Клей в постелях, м³</th><th>Клей в торцах, м³</th></tr></thead>
   <tbody>${n.groups.map((e) => s(e.role === "partition" && e.thickness_mm === 250 ? o(e) : e)).join("")}<tr><th>Всего</th><td>${U(u.placed_pieces)}</td><td>${U(u.net_blocks_m3, 6)}</td><td>—</td><td>${U(u.bed_m3, 6)}</td><td>${U(u.horizontal_glue_m3, 6)}</td><td>${U(u.vertical_glue_m3, 6)}</td></tr></tbody></table></div>
   <p>Кладка над наружной аркой входа учтена по габариту в ведомости перемычек. Раскладка блоков и швов над аркой открыта. <button data-floor-lintels>Перемычки первого этажа</button></p>
   <p>От −0,500 до −0,130 м перегородка котельной занимает ${U(f.below_wall_level_m3, 6)} м³ по габариту. Из них ${U(d.below_wall_level_shared_with_stair_brick_m3, 6)} м³ совпадают с габаритами кирпичных простенков Лм 1. Материал общей части и раскладка нижнего участка открыты. ${W("wall.boiler.base_support", "Разрез АР-9")}</p>
   <p>Выше −0,130 м общий габарит со стеной котельной составляет ${U(a.envelope_m3, 6)} м³. Блоки, постель и швы в нём вычтены из объёмов газобетонной кладки. Число частей показано по порядовке. <button data-stair-landing>Опоры площадки Лм 1</button></p>
   <p>${V(r.methods.block_volume_equivalent)} Перегородка у двери 7 включена в объём текущей 3D-модели по габариту 200 мм. Её материал требует подтверждения. Объём торцевых швов соответствует сплошному заполнению. Для закупки клея нужны фактические швы и выход выбранного состава.</p>
   <details><summary>Количества по стенам</summary><div class="table-wrap"><table><thead><tr><th>Стена</th><th>Ширина, мм</th><th>Части</th><th>AAC, м³</th><th>Постель, м³</th><th>Клей, м³</th></tr></thead><tbody>${l}</tbody></table></div></details>
   <details><summary>Источники и открытые количества</summary>
   <p>АР-1 даёт объёмы по всему дому и общий запас ${W("material.allowance_ar.percent", "2 %")}. Применение запаса требует сверки с договором поставки и раскроем.</p>
   <p>АР-2 задаёт тонкослойный состав несущей кладки и арматуру А500С Ø8 для первого и каждого четвёртого ряда. Под наружными окнами предусмотрен дополнительный ряд. Длины и стыки арматуры требуют рабочей раскладки. Кирпичные вентблоки требуют вычета каналов и назначения швов.</p>
   ${W("wall.external.masonry_binder", "АР-2 · клеевой состав")} ${W("masonry.appendix.joint_range", "Приложение · шов 1–3 мм")} ${W("masonry.appendix.bed_mortar_grade", "Приложение · первый ряд")} ${G("house_1", 2, "АР-1 · ведомость дома")}
   </details>`);
	});
}
var he = {
	plinth: "var(--drawing-bearing-plinth)",
	slab: "var(--drawing-bearing-slab)",
	above_slab: "var(--drawing-bearing-gap)",
	outside: "var(--drawing-bearing-outside)"
};
function ge(e, t) {
	let n = (e) => Object.entries(e.plan).flatMap(([e, t]) => t.map((t) => ({
		kind: e,
		polygon: t
	}))), r = e.rows.flatMap(n), i = t ? n(t) : r, a = t?.role === "bearing" && t.plan.above_slab.length ? t.plan.above_slab : i.map((e) => e.polygon), o = (a.length ? a : r.map((e) => e.polygon)).flat(), s = t ? 140 : 300, [c, l, u, d] = [
		Math.min(...o.map((e) => e[0])) - s,
		Math.min(...o.map((e) => e[1])) - s,
		Math.max(...o.map((e) => e[0])) + s,
		Math.max(...o.map((e) => e[1])) + s
	], f = I.foundation.plinth.disjoint_rectangles_mm.map(([e, t, n, r]) => `<rect x="${e}" y="${t}" width="${n - e}" height="${r - t}" fill="var(--drawing-plinth)"/>`).join(""), p = (e, t) => e.map(({ kind: e, polygon: n }) => `<polygon points="${n.map((e) => e.join(",")).join(" ")}" fill="${he[e]}" opacity="${t}"/>`).join(""), m = t?.area_m2 > 0 ? .22 : 1;
	return `<svg class="plan-svg" viewBox="${c} ${-d} ${u - c} ${d - l}" role="img" aria-label="План опирания стен первого этажа"><g transform="scale(1,-1)">${f}${p(r, m)}${t ? p(i, 1) : ""}</g></svg>`;
}
function _e(e) {
	return z([
		"floor1",
		"foundation",
		"facts"
	], () => {
		let t = I.floor1.bearing_review, n = t.variants.find((e) => e.id === k.stairVariant) ?? t.variants.find((e) => e.id === t.default_variant), r = new Map(I.floor1.walls.map((e) => [e.id, e.label])), i = (e) => `<td>${U(e.area_m2, 6)}</td><td>${U(e.plinth_contact_m2, 6)}</td><td>${U(e.slab_contact_m2, 6)}</td><td>${U(e.slab_below_m2, 6)}</td><td>${U(e.outside_slab_m2, 6)}</td>`, a = t.gate_interface, o = t.threshold, s = t.partition_trial.variants.find((e) => e.id === n.id), c = o.adjacent_layers.find((e) => e.id === "insulation"), l = (e) => Math.min(...s.services.filter((t) => t.sewer === e).map((e) => e.conservative_gap_mm));
		K("АР-2 / АР-9…10 / АР-16 / КЖ-2…3", "Опирание стен первого этажа", `
   <p>По АР-2 несущие стены начинаются над ростверком на ${W("walls_support.elevation", "−0,130 м")}. Перегородка котельной доходит до плиты Фм 1 на ${W("foundation.Фм1.top_elevation", "−0,500 м")} по разрезу ${W("wall.boiler.base_support", "АР-9")}.</p>
   <div class="table-wrap"><table id="wall-bearing-totals"><thead><tr><th>Основания</th><th>Всего, м²</th><th>На ростверке, м²</th><th>На плите, м²</th><th>Над плитой с зазором, м²</th><th>Вне плиты, м²</th></tr></thead><tbody>
   ${n.totals.map((e) => `<tr><th>${e.role === "bearing" ? "Несущие стены" : "Перегородки"}</th>${i(e)}</tr>`).join("")}</tbody></table></div>
   <p>Разрыв ростверка совпадает с проёмом Д-3 шириной ${U(a.opening_to_mm - a.opening_from_mm)} мм. Восточный торец под простенком доходит до X = ${U(a.cut_to_mm)} мм. Для восьми перегородок выбраны опорные полосы до Фм 1. Материал и крепление уточняются.</p>
   <button data-gate-jamb>Опирание простенков ворот</button>
   <label>Участок <select id="wall-bearing-select"><option value="">Весь этаж</option>${n.rows.map((e) => `<option value="${V(e.wall_id)}">${V(r.get(e.wall_id))}</option>`).join("")}</select></label>
   <div class="legend"><span><i class="legend-bearing-plinth"></i>На ростверке</span><span><i class="legend-bearing-slab"></i>На плите</span><span><i class="legend-bearing-gap"></i>Над плитой с зазором</span><span><i class="legend-bearing-outside"></i>Вне плиты</span></div>
   <div id="wall-bearing-plan"></div><p id="wall-bearing-detail"></p><button id="boiler-bearing-view">Перегородка котельной в 3D</button>
   <h3>Габариты до плиты под перегородками</h3>
   <p>В модели подошвы ${U(s.rows.length)} перегородок лежат на ${U(s.rows[0].z_mm[1] - s.rows[0].z_mm[0])} мм выше Фм 1. Отметка −0,130 м попадает в диапазон ${U(c.z_mm[0])}…${U(c.z_mm[1])} мм соседнего XPS по ${W(c.fact_ids[0], "АР-16")}. Материал и крепление оснований открыты.</p>
   <div class="table-wrap"><table id="partition-base-trial"><thead><tr><th>Толщина перегородки, мм</th><th>Площадь, м²</th><th>Габарит, м³</th></tr></thead><tbody>
   ${s.by_width.map((e) => `<tr><th>${U(e.width_mm)}</th><td>${U(e.area_m2, 6)}</td><td>${U(e.envelope_m3, 6)}</td></tr>`).join("")}
   <tr><th>Итого</th><td>${U(s.total_area_m2, 6)}</td><td>${U(s.envelope_m3, 6)}</td></tr></tbody></table></div>
   <p>Для труб, достигающих высот габаритов, расчётный просвет в плане составляет от ${U(l("source"))} мм с исходной трассой К1 и от ${U(l("coordinated"))} мм со смещённой. Проверено ${U(s.services.length)} сочетаний К1 и В1.</p>
   <button id="partition-base-view">Габариты до плиты в 3D</button>
   <h3>Участок под дверью из тамбура</h3>
   <p id="tambour-threshold-summary">В разрезе ${W("wall.tambour_threshold.base_support", "АР-10")} участок шириной ${W("wall.tambour_threshold.section_width", U(o.section_width_mm) + " мм")} доходит до плиты. Для 3D-сверки профиль показан на ${U(o.opening_span_mm)} мм проёма. Справочный объём ${U(o.envelope_m3, 6)} м³. Протяжённость вдоль перегородки, материал и крепление к плите остаются открытыми.</p>
   <p>По АР-16 в тамбуре плитка 10 мм, в гостиной ламинат 7 мм на подложке 3 мм. Под обоими покрытиями стяжка 90 мм. Оба покрытия вровень. По решению владельца стык проходит под серединой закрытого полотна. Рабочий профиль шва уточняет отделочник.</p><button id="tambour-threshold-view">Дверь 4 · сечение в 3D</button>
   <div class="dialog-links">${t.reference_sheets.map((e) => G(...e)).join("")}</div>`);
		let u = B("wall-bearing-select");
		n.rows.some((t) => t.wall_id === e) && (u.value = e);
		let d = () => {
			let e = n.rows.find((e) => e.wall_id === u.value);
			B("wall-bearing-plan").innerHTML = ge(n, e);
			let t = s.rows.find((e) => e.wall_id === u.value);
			B("wall-bearing-detail").textContent = e?.area_m2 === 0 ? "Площадь под совмещённым участком отнесена к соседним стенам." : e ? `Низ ${U(e.base_mm)} мм. На ростверке ${U(e.plinth_contact_m2, 6)} м², на плите ${U(e.slab_contact_m2, 6)} м², над плитой с зазором ${U(e.slab_below_m2, 6)} м².${t ? ` Габарит до плиты ${U(t.envelope_m3, 6)} м³.` : ""}` : "", B("partition-base-view").disabled = !!u.value && !t;
		};
		u.onchange = d, d(), B("partition-base-view").onclick = () => ye(n, s, r, u.value), B("tambour-threshold-view").onclick = Se, B("boiler-bearing-view").onclick = () => {
			B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
				let e = q, t = I.floor1.walls.find((e) => e.id === "boiler"), [n, r, i, a] = t.bounds_mm.map(Number);
				for (let t of e.layers.values()) t.visible = [
					"walls1",
					"slab",
					"beams"
				].includes(t.id);
				e.target = [
					(n + i) / 2,
					(r + a) / 2,
					+t.base_mm + 250
				], e.span = 3900 * e.fitAspect(), e.yaw = -.75, e.pitch = .6, e.labels = [], Gc("wall:boiler"), Q(), e.request();
			});
		};
	});
}
function ve(e) {
	let t = I.floor1.bearing_review, n = t.variants.find((e) => e.id === k.stairVariant) ?? t.variants.find((e) => e.id === t.default_variant), r = t.partition_trial.variants.find((e) => e.id === n.id), i = X(e, "partitionSupports", {
		showEdges: !1,
		explodeOrder: 1,
		order: 10
	});
	for (let a of r.rows) {
		let r = n.rows.find((e) => e.wall_id === a.wall_id), o = "partition-support:" + a.wall_id;
		for (let t of r.plan.above_slab) e.prism(i, t, ...a.z_mm, o);
		P(e, o, {
			title: I.floor1.walls.find((e) => e.id === a.wall_id).label + " · опорная полоса на Фм 1",
			status: "partition_base_envelope",
			facts: t.partition_trial.source_fact_ids,
			sheets: [
				["house_1", 4],
				["house_1", 17],
				["house_2", 7]
			],
			note: `Площадь ${U(a.area_m2, 6)} м². Габарит ${U(a.envelope_m3, 6)} м³. Материал и крепление уточняются по расчёту.`
		});
	}
}
function ye(e, t, n, r) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let i = q, a = I.floor1.bearing_review;
		N.savedVisibility = new Map([...i.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of i.layers.values()) e.visible = ["slab", "beams"].includes(e.id);
		let o = X(i, "partitionBaseEnvelope", {
			showEdges: !1,
			order: 12
		}), s = X(i, "partitionBaseWall", {
			showEdges: !1,
			opacity: .4,
			order: 13
		});
		for (let e of [o, s]) N.savedVisibility.set(e.id, !1);
		let c = r ? t.rows.filter((e) => e.wall_id === r) : t.rows;
		for (let t of c) {
			let r = "partition-base:" + t.wall_id, [c, l] = t.z_mm, u = e.rows.find((e) => e.wall_id === t.wall_id);
			for (let e of u.plan.above_slab) i.prism(o, e, c, l, r), i.prism(s, e, l, l + 300);
			let d = I.floor1.walls.find((e) => e.id === t.wall_id);
			P(i, r, {
				title: n.get(t.wall_id) + " · габарит до плиты",
				status: "partition_base_envelope",
				facts: [.../* @__PURE__ */ new Set([...a.partition_trial.source_fact_ids, ...d.input_fact_ids])],
				sheets: [
					["house_1", 4],
					["house_1", 17],
					["house_2", 7]
				],
				note: `Площадь ${U(t.area_m2, 6)} м², объём ${U(t.envelope_m3, 6)} м³. Материал основания и крепление открыты.`
			});
		}
		i.commitLayer(o), i.commitLayer(s), F(i);
		let l = c.map((e) => i.sceneObjects.get("partition-base:" + e.wall_id).bounds), u = (e) => Math.min(...l.map((t) => t[e])), d = (e) => Math.max(...l.map((t) => t[e + 3]));
		i.target = [
			0,
			1,
			2
		].map((e) => (u(e) + d(e)) / 2), i.span = Math.max(2200, 1.5 * Math.max(d(0) - u(0), d(1) - u(1))) * i.fitAspect(), i.yaw = -.67, i.pitch = .94, i.pan = [0, 0], i.labels = [], B("scene-title").textContent = r ? n.get(r) + " · габарит до плиты" : "Габариты до плиты под перегородками", B("scene-notice").textContent = "Оранжевые тела показывают промежуток между Фм 1 и подошвами. Серым показаны нижние 300 мм перегородок на этих участках.", r && (Gc("partition-base:" + r), i.layers.get("selection").visible = !1), Q(), i.request();
	});
}
function be() {
	return z([
		"floor1",
		"foundation",
		"facts"
	], () => {
		let e = I.floor1.bearing_review.gate_jamb, t = {
			west: "Западный",
			east: "Восточный"
		}, n = {
			brick: "Лицевой кирпич",
			air: "Воздушный зазор",
			xps: "XPS",
			aac: "Газобетон"
		}, r = e.variants.map((n) => {
			let [r, i] = n.opening_x_mm, a = n.gaps.map((e) => `${t[e.side]} · ${U(e.width_mm)} мм`).join(", "), o = n.lintel_seats.map((e) => U(e.over_plinth_m2, 6)).join(" / ");
			return `<tr><th>От ${n.id === "west" ? "западной" : "восточной"} грани ${n.id === e.active_variant ? "· принято для модели" : "· сравнение"}</th><td>${U(r)}…${U(i)}</td><td>${a || "0 мм"}</td><td>${o}</td></tr>`;
		}), i = e.variants.find((t) => t.id === e.active_variant), a = e.east_end_reinforcement;
		K("АР-3 / АР-7 / АР-16 / КЖ-2 / КЖ-11", "Ворота · опирание простенков", `
   <p>Цепь АР-3 складывается из двух простенков по ${W("plan.floor_1.anchors.gate_return_outer", "1165 мм")} и проёма ${W("door.3.opening_width", "5000 мм")}. Она даёт ${U(e.source_chain_mm)} мм при ${U(e.exterior_span_mm)} мм между наружными гранями по осям модели. Исходный разрыв КЖ-2 по осям модели X = ${e.source_plinth_cut_x_mm.map((e) => U(e)).join("…")} мм. В действующей редакции восточный торец цельного ростверка продлён до откоса ворот. Разрыв X = ${e.plinth_cut_x_mm.map((e) => U(e)).join("…")} мм.</p>
   <div class="table-wrap"><table id="gate-jamb-anchors"><thead><tr><th>Привязка по АР-3</th><th>Проём X, мм</th><th>Полоса над разрывом</th><th>Проекция площадок ПР-3 на ростверк, м²<br>Запад / восток</th></tr></thead><tbody>${r.join("")}</tbody></table></div>
   <p>Обе площадки ПР-3 на кладке имеют длину ${U(i.lintel_seats[0].length_mm)} мм. В варианте от восточной грани перемычка и проём смещены вместе. Номинальный блок ${e.block_size_mm.map((e) => U(e)).join(" × ")} мм. Рабочие зазоры и крепление направляющих требуют уточнения. Передачу усилия от ПР-3 на ростверк проверяет конструктор.</p>
   <div class="table-wrap"><table id="gate-jamb-layers"><thead><tr><th>Слой простенка</th><th>Толщина, мм</th><th>Площадь над разрывом, м²</th></tr></thead><tbody>
   ${e.layer_y_mm.map(({ id: e, y_mm: [t, r] }) => `<tr><th>${n[e]}</th><td>${U(r - t)}</td><td>${U(i.gaps.reduce((t, n) => t + n.layers.find((t) => t.id === e).area_m2, 0), 6)}</td></tr>`).join("")}
   </tbody></table></div>
   <h3>Шов под восточным простенком</h3>
   <p>Для проверки конструктором приняты две заливки: сначала плита, затем ростверк. Для шва под правым простенком предусмотрен ${W(I.foundation.waterproofing.gate_east_joint.cord_fact_id, "гидроизоляционный шнур по КЖ-3")}. В проёме продолжается плита. Трасса, сечение и окончание шнура у торца требуют деталировки.</p>
   <button data-gate-jamb-view="slab-pour">Шов у ворот в 3D</button>
   <h3>Бетон В25 на весь Фм 1</h3>
   <div class="table-wrap"><table id="fm1-gate-pour-quantities"><thead><tr><th>Заливка</th><th>Чистый геометрический объём, м³</th></tr></thead>
   <tbody><tr><th><button data-fm1-pour="slab">1 · вся плита</button></th><td>${Ed("slab")}</td></tr>
   <tr><th><button data-fm1-pour="plinth">2 · все ростверки над плитой</button></th><td>${Ed("plinth")}</td></tr></tbody>
   <tfoot><tr><th>Всего Фм 1</th><td>${Ed("total")}</td></tr></tfoot></table></div>
   <h3>Армирование восточного торца</h3>
   <p>Для расчёта согласованы прямые окончания поз. ${a.position}. По КЖ-3 и КЖ-4 это ${a.bar_count} стержня Ø${a.diameter_mm} ${V(a.grade)}, по два в ярусе. Защитный слой торца, длина анкеровки и рабочий раскрой уточняются расчётом.</p>
   <figure class="gate-plan"><svg viewBox="0 0 400 122" class="full-width-figure" role="img" aria-label="Вид сверху. Поз. 6 заканчивается прямыми концами в бетоне до грани ворот. Зазор нарисован условно.">
    <rect x="122" y="10" width="263" height="76" fill="var(--drawing-gate-concrete)" stroke="var(--drawing-gate-outline)"/>
    <path d="M122 9V90" stroke="var(--drawing-gate-edge)" stroke-width="3"/><path d="M149 29H385 M149 67H385" stroke="var(--drawing-gate-rebar)" stroke-width="4"/>
    <g font-family="sans-serif" font-size="14" fill="var(--drawing-gate-text)"><text x="10" y="52">Проём ворот</text><text x="163" y="53">Вид сверху · один ярус</text></g>
    <text x="10" y="111" font-family="sans-serif" font-size="13" fill="currentColor">Красным показана грань бетона. Отступ стержней условный.</text>
   </svg></figure>
   <div class="buttons-row"><button data-gate-jamb-view="steel">Четыре стержня в 3D</button><button data-gate-jamb-view="active">Восточный простенок · действующая редакция в 3D</button><button data-gate-jamb-view="source">Восточный простенок · исходный торец КЖ-2</button><button data-gate-jamb-view="east">Западный простенок · сравнение при сдвиге ворот</button></div>
   <div class="dialog-links">${G("house_1", 4, "АР-3")}${W("plan.floor_1.anchors.gate_right_return_outer", "Правый простенок · АР-3")}${G("house_1", 17, "АР-16")}${G("house_2", 7, "КЖ-2", "revision")}${G("house_2", 8, "КЖ-3 · сечение 2–2")}${G("house_2", 9, "КЖ-4 · поз. 6", "revision")}${G("house_2", 16, "КЖ-11")}</div>`);
	});
}
function xe(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let t = q, n = I.floor1.bearing_review.gate_jamb, r = e === "steel", i = e === "slab-pour" || e === "plinth-pour", a = e === "active" || r || i, o = n.variants.find((t) => t.id === (e === "east" ? "east" : n.active_variant)), s = e === "east" ? o.gaps[0] : n.historical_east_gap, c = s.side === "east", [l, u, d, f, p, m] = s.bounds_mm, h = l - 300, g = f + 300, _ = d - Number(R.get("foundation.Фм1.slab_thickness").value);
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = !1;
		let v = (e, n, r = 1) => {
			let i = X(t, e, {
				showEdges: !1,
				order: 12,
				opacity: r
			});
			t.box(i, ...n, e, !1), t.commitLayer(i), N.savedVisibility.set(e, !1);
		}, y = c ? a ? n.plinth_cut_x_mm[1] : n.source_plinth_cut_x_mm[1] : h;
		if (r) {
			let e = n.east_end_reinforcement, r = (y + g) / 2, i = X(t, "gateJambSection", {
				opacity: .18,
				showEdges: !0,
				order: 15
			});
			t.box(i, r, u, d, g, p, m, "gateJambSection", !0), t.commitLayer(i);
			let a = X(t, "gateJambLongitudinal", {
				showEdges: !1,
				order: 12
			});
			for (let n of e.section_bar_y_mm) for (let i of e.section_bar_z_mm) t.tube(a, [
				r,
				n,
				i
			], [
				g,
				n,
				i
			], e.diameter_mm / 2, 12, "gateJambLongitudinal");
			t.commitLayer(a);
			for (let e of [i, a]) N.savedVisibility.set(e.id, !1);
			P(t, "gateJambLongitudinal", {
				title: "Прямые стержни поз. 6",
				facts: e.input_fact_ids,
				note: "Обе границы показанного фрагмента проходят через каркас. Рабочую длину анкеровки и защитный слой у торца определяет расчёт.",
				sheets: [["house_2", 8], ["house_2", 9]]
			});
		} else if (i) {
			let n = I.foundation.waterproofing.gate_east_joint, r = n.elevation_mm;
			v("gateJambSlab", [
				h,
				u,
				_,
				g,
				p + 150,
				r
			]);
			let i = X(t, "gateJambJoint", {
				order: 13,
				depthBias: 1
			});
			t.face(i, [
				[
					y,
					u,
					r
				],
				[
					g,
					u,
					r
				],
				[
					g,
					p,
					r
				],
				[
					y,
					p,
					r
				]
			], [
				0,
				0,
				1
			], i.id), t.commitLayer(i), N.savedVisibility.set(i.id, !1), e === "plinth-pour" && v("gateJambPlinth", [
				y,
				u,
				r,
				g,
				p,
				m
			], .3), P(t, i.id, {
				title: "Рабочий шов плиты с ростверком",
				facts: [n.cord_fact_id],
				note: "Выделена поверхность контакта под восточным простенком. Расположение шнура и его окончание уточняет конструктор.",
				sheets: [["house_2", 8]]
			});
		} else {
			v("gateJambSlab", [
				h,
				u,
				_,
				g,
				p + 150,
				d
			]), v("gateJambPlinth", [
				y,
				u,
				d,
				c ? g : l,
				p,
				m
			]);
			for (let { id: e, y_mm: [t, r] } of n.layer_y_mm.filter((e) => e.id !== "air")) v("gateJamb-" + e, [
				c ? l : h,
				t,
				m,
				c ? g : f,
				r,
				m + 280
			]);
		}
		a || (v("gateJambGap", s.bounds_mm, .66), P(t, "gateJambGap", {
			title: "Полоса над разрывом ростверка",
			facts: n.input_fact_ids,
			note: `Ширина ${U(s.width_mm)} мм и высота ${U(m - d)} мм. Справочный габарит ${U(s.envelope_m3, 6)} м³.`,
			sheets: [["house_1", 4], ["house_2", 7]]
		})), t.target = [
			(l + f) / 2,
			(u + p) / 2,
			(m + _) / 2 + 140
		], t.span = 1540 * t.fitAspect(), t.yaw = c ? .55 : -.55, t.pitch = 1.13, t.pan = [0, 0], t.labels = [], B("scene-title").textContent = (c ? "Восточный" : "Западный") + " простенок ворот";
		let b = e === "source" ? "Исходный торец КЖ-2" : "Сравнение при сдвиге ворот на восток";
		if (B("scene-notice").innerHTML = (a ? `Действующая редакция. Восточный торец цельного ростверка доходит до X = ${U(y)} мм. Разрыв ${U(n.plinth_cut_x_mm[1] - n.plinth_cut_x_mm[0])} мм. Обе площадки ПР-3 полностью проецируются на ростверк. Для расчёта принят вариант с прямыми концами поз. 6.` : `${b}. Оранжевым показана полоса ${U(s.width_mm)} мм над разрывом.`) + " <button data-gate-jamb>Опирание простенков</button>", r) t.target = [
			(y + 3 * g) / 4,
			(u + p) / 2,
			(d + m) / 2
		], t.span = 850 * t.fitAspect(), t.yaw = -.95, t.pitch = .42, B("scene-title").textContent = "Арматура восточного ростверка · фрагмент внутри бетона", B("scene-notice").innerHTML = "Зелёным показаны четыре прямых стержня поз. 6. Обе плоскости сечения проходят внутри ростверка. Их положение в этом виде условно. <button data-gate-jamb>Схема торца</button>";
		else if (i) {
			let n = e === "slab-pour";
			t.target = [
				y,
				(u + p) / 2,
				d - 40
			], t.span = 1010 * t.fitAspect(), t.yaw = -.8, t.pitch = .65, B("scene-title").textContent = n ? "Первая заливка · плита у Д-3" : "Вторая заливка · ростверк у Д-3", B("scene-notice").innerHTML = (n ? "Плита проходит под проёмом. Зелёным выделен участок, на котором будет стоять ростверк." : "Ростверк показан полупрозрачным. Зелёным выделен рабочий шов под простенком. Здесь предусмотрен шнур по КЖ-3, его трасса и окончание требуют деталировки.") + (n ? " <button data-gate-jamb-view=\"plinth-pour\">Вторая заливка · ростверк</button>" : " <button data-gate-jamb-view=\"slab-pour\">Первая заливка · плита</button>") + " <button data-gate-jamb>Схема узла</button>";
		} else a && (B("scene-notice").innerHTML += " <button data-gate-jamb-view=\"slab-pour\">Две заливки в 3D</button>", B("scene-notice").innerHTML += " <button data-gate-jamb-view=\"steel\">Четыре стержня в 3D</button>");
		F(t), Q(), t.request();
	});
}
function Se() {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let e = q, t = I.floor1.bearing_review.threshold, [n, r, i, a, o, s] = t.bounds_mm, c = r - 630, l = o + 630, u = i - Number(R.get("foundation.Фм1.slab_thickness").value), d = [], f = (t, n) => {
			let r = X(e, t, {
				showEdges: !1,
				order: 13
			});
			for (let i of n) e.box(r, ...i, t, !1);
			e.commitLayer(r), d.push(t);
		};
		f("tambourThreshold", [t.bounds_mm]), f("tambourThresholdSlab", [[
			n,
			c,
			u,
			a,
			l,
			i
		]]), f("tambourThresholdTop", [[
			n,
			c,
			s,
			a,
			l,
			t.upper_screed.z_mm[1]
		]]);
		for (let { id: e, z_mm: [i, s] } of t.adjacent_layers) f("tambourThreshold-" + e, [[
			n,
			c,
			i,
			a,
			r,
			s
		], [
			n,
			o,
			i,
			a,
			l,
			s
		]]);
		for (let { side: e, layers: r } of t.finishes) {
			let i = t.finish_joint.y_mm, [o, s] = e === "south" ? [c, i] : [i, l];
			for (let { id: e, z_mm: [t, i] } of r) f("tambourThreshold-" + e, [[
				n,
				o,
				t,
				a,
				s,
				i
			]]);
		}
		P(e, "tambourThreshold", {
			title: "Участок под дверью 4",
			status: "threshold_section_trial",
			facts: t.input_fact_ids,
			sheets: [
				["house_1", 11],
				["house_1", 4],
				["house_1", 17]
			],
			note: `Площадь на плите ${U(t.footing_m2, 6)} м² в пределах проёма. Материал и фактическая длина требуют уточнения.`
		}), N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of d) N.savedVisibility.set(e, !1);
		for (let t of e.layers.values()) t.visible = d.includes(t.id);
		e.target = [
			(n + a) / 2,
			(r + o) / 2,
			(i + s) / 2 - 80
		], e.span = 2050 * e.fitAspect(), e.yaw = -1.03, e.pitch = .97, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "Дверь 4 · участок под полом", B("scene-notice").textContent = "По решению владельца плитка тамбура и ламинат гостиной сходятся под серединой закрытого полотна. Верх обоих покрытий ±0,000.", F(e), Gc("tambourThreshold"), e.layers.get("selection").visible = !1, Q(), e.request();
	});
}
var Ce = null;
function we() {
	return z(["facts", "floor2"], () => {
		let e = I.floor2, t = e.masonry_takeoff, n = ee === "upper" ? D : null;
		n && Ce?.scenario !== n && (Ce = {
			scenario: n,
			report: M.upperMasonryTakeoff(e, n)
		});
		let r = n ? Ce.report : t, i = r.parameters, a = {
			external: "Наружные стены",
			internal: "Внутренние несущие"
		}, o = new Map(e.walls.map((e) => [e.id, e.label])), s = (e, t) => `<tr><th>${V(e)}</th><td>${U(t.stock_positions)}</td><td>${U(t.net_blocks_m3, 6)}</td><td>${U(t.bed_m3, 6)}</td><td>${U(t.horizontal_joint_m3, 6)}</td><td>${U(t.vertical_joint_m3, 6)}</td></tr>`, c = (e) => `<div class="table-wrap"><table><thead><tr><th>Участок</th><th>Позиции в ряду</th><th>AAC, м³</th><th>Постель, м³</th><th>Горизонтальные швы, м³</th><th>Торцевые швы, м³</th></tr></thead><tbody>${e}</tbody></table></div>`;
		K("АР-2 / АР-4 / АР-9–10", "Кладка мансарды", `
   <p>Блок ${U(i.length)} × ${U(i.height)} мм, шов ${U(i.joint)} мм, первая постель ${U(i.bed)} мм. Учтены подрезки под кровлю, вентиляционные шахты и деревянные опоры. Объёмы перемычек и Мп 2 учтены в своих ведомостях.</p>
   ${c(r.groups.map((e) => s(a[e.role] + " · " + e.thickness_mm + " мм", e)).join("") + s("Всего", r.total))}
   <p>Части одной позиции объединены по исходному блоку в сетке. Объём швов получен по площадям встречных граней. В оболочке остаётся ${U(r.total.unallocated_m3, 6)} м³ нераспределённого объёма у краёв и местных примыканий. Раскрой, масса сухих смесей и крепление каркасных перегородок открыты.</p>
   <button data-upper-rebar>Арматура и штрабы мансарды</button>
   <button data-upper-partitions>Каркасные перегородки · площади и опирание</button>
   <details><summary>Расход по стенам</summary>${c(r.walls.map((e) => s(o.get(e.wall_id), e)).join(""))}</details>
   <div class="buttons-row">${G("house_1", 3, "АР-2 · материалы стен")}${G("house_1", 5, "АР-4 · план мансарды")}${G("house_2", 17, "КЖ-12 · перемычки")}</div>`);
	});
}
var Te = ["masonryRegularSteel", "masonryWindowSteel"], Ee = ["upperMasonryRegularSteel", "upperMasonryWindowSteel"], De = "periodic", Oe = null;
function ke(e, t, n = () => !0, r = !1) {
	let i = (r ? Ee : Te).map((t) => X(e, t, {
		visible: !1,
		explodeOrder: r ? 3 : 1,
		order: 11
	})), a = Number(I.floor1.masonry_takeoff.reinforcement_rules.diameter.value) / 2;
	for (let r of t.bars.filter(n)) e.tube(i[+!!r.window_id], r.a_mm, r.b_mm, a, 8, r.id);
	return i;
}
function Ae() {
	let e = I.floor2, t = e.masonry_takeoff;
	return ee !== "upper" || !D ? {
		masonry: t,
		reinforcement: t.reinforcement
	} : (Oe?.scenario !== D && (Oe = {
		scenario: D,
		masonry: M.upperMasonryTakeoff(e, D),
		reinforcement: Wo(e, D, t.reinforcement.rules)
	}), Oe);
}
function je() {
	return z([
		"facts",
		"floor1",
		"floor2"
	], () => {
		let { masonry: e, reinforcement: t } = Ae(), n = I.floor2.masonry_takeoff.reinforcement, r = e.parameters, i = (e) => W(e.fact_id, `${U(e.value)} ${vf(e.unit)}`), a = new Map(I.floor2.openings.map((e) => [e.id, e])), o = {
			periodic: "Каждый четвёртый ряд",
			with_first: "Вариант с первым рядом"
		}, s = (e) => e.status === "fits" ? `Ряд ${e.row} · верх ${U(e.course_top_mm)} мм` : e.status === "short_seat" ? "Пара с выпусками не помещается" : "Нет отдельного ряда";
		K("АР-2 / ПРИЛОЖЕНИЕ", "Армирование кладки мансарды", `
   <p>Блок ${U(r.length)} × ${U(r.height)} мм, шов ${U(r.joint)} мм, постель ${U(r.bed)} мм. Для Ø8 А500С примерены по две штрабы ${t.groove_mm} × ${t.groove_mm} мм на четвертях толщины стены. Первый ряд АР-2 относит к фундаменту или цоколю. Для кладки на Пм 1 показаны две раскладки.</p>
   <div class="table-wrap"><table><thead><tr><th>Раскладка</th><th>Длина, м</th><th>Арматура, кг</th><th>Заполнение штраб, м³</th><th>AAC после штраб, м³</th><th>Торцевые швы вне штраб, м³</th></tr></thead><tbody>
    ${t.variants.map((t) => `<tr><th><button data-upper-rebar-focus="${t.id}">${o[t.id]} · в 3D</button><br><small>Ряды ${t.placed_regular_rows.join(", ")}</small></th>
     <td>${U(t.total.length_m, 3)}</td><td>${U(t.total.mass_kg, 3)}</td><td>${U(t.total.fill_m3, 6)}</td>
     <td>${U(e.total.net_blocks_m3 - t.total.removed_aac_m3, 6)}</td><td>${U(e.total.vertical_joint_m3 - t.total.displaced_joint_m3, 6)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>С первым этажом получается ${t.variants.map((e) => U(e.total.mass_kg + n.floor1_model_mass_kg, 3)).join(" или ")} кг при ${i(n.rules.issued)} в АР-1 на весь дом. Углы, Т-сопряжения, нахлёсты и рабочие отметки открыты. Кнопки 3D открывают базовую кладку с блоком 250 мм.</p>
   <h3>Подоконные пары с выпусками по 500 мм</h3>
   <div class="table-wrap"><table><thead><tr><th>Проём</th><th>Низ, мм</th><th>Периодические ряды</th><th>С первым рядом</th></tr></thead><tbody>
   ${t.variants[0].windows.map((e, n) => `<tr><th>${V(a.get(e.opening_id).label)}</th><td>${U(e.sill_mm)}</td>
    <td>${V(s(e))}</td><td>${V(s(t.variants[1].windows[n]))}</td></tr>`).join("")}
   </tbody></table></div>
   ${G("house_1", 3, "АР-2 · пункты 3 и 4")}${G("house_2", 4, "Приложение · выпуски и сечения штраб")}`);
	});
}
function Me(e) {
	return De = e, B("source-dialog").close(), $(L ? "masonry" : "model", "floor2", () => {
		for (let e of q.layers.values()) {
			let t = [
				"walls2",
				"upperLintels",
				"upperLintelXps",
				"roofBelt",
				"vents",
				"ventInsulation",
				"ventCaps"
			].includes(e.id);
			e.visible = t || Ee.includes(e.id), t && (e.opacity = .23);
		}
		q.labels = [], Q(), q.request();
	});
}
function Ne(e = null) {
	return z([
		"facts",
		"floor1",
		"structure",
		"floor"
	], () => {
		let { result: t, parameters: n } = pe(), r = t.reinforcement, i = I.floor1.masonry_takeoff.reinforcement_rules, a = (e, t) => W(i[e].fact_id, t), o = new Map(I.floor1.openings.map((e) => [e.id, e])), s = {
			no_separate_course: "Нет отдельного ряда ниже проёма",
			door_window_unit: "Балконный блок · узел порога открыт",
			short_seat: "Не помещается выпуск с обеих сторон"
		}, c = (e, t) => `<tr><th>${e}</th><td>${t.segments}</td><td>${U(t.length_m, 3)}</td><td>${U(t.mass_kg, 3)}</td><td>${U(t.fill_m3, 6)}</td></tr>`, l = r.windows.find((t) => t.opening_id === e)?.opening_id ?? "w-west-guest";
		K("АР-2 / ПРИЛОЖЕНИЕ", "Армирование кладки первого этажа", `
   <p>Ø${U(i.diameter.value)} А500С в рядах ${r.regular_rows.join(", ")}. Блок ${U(n.height)} мм, шов ${U(n.joint)} мм, постель ${U(n.bed)} мм. В примерке две штрабы ${r.groove_mm} × ${r.groove_mm} мм с осями в ${r.axis_from_side_mm} мм от граней стены.</p>
   <div class="table-wrap"><table><thead><tr><th>Участок</th><th>Отрезки</th><th>Длина, м</th><th>Масса, кг</th><th>Заполнение штраб, м³</th></tr></thead><tbody>
   ${c("Первый и каждый четвёртый ряд", r.regular)}${c("Дополнительные ряды под окнами", r.under_windows)}${c("Всего в примерке", r.total)}</tbody></table></div>
   <p>АР-1 указывает ${a("issued", "280 кг по всему дому")}. После выборки ${U(r.total.removed_aac_m3, 6)} м³ в первом этаже остаётся ${U(t.total.net_blocks_m3 - r.total.removed_aac_m3, 6)} м³ AAC. Объём сплошных торцевых швов вне штраб ${U(t.total.vertical_glue_m3 - r.total.displaced_joint_m3, 6)} м³. Заполнение штраб посчитано с вычетом стали. Углы, нахлёсты и рабочая раскладка открыты.</p>
   <div class="buttons-row"><button data-masonry-rebar-focus="">Каркас этажа · блок 250 мм</button><button data-masonry-rebar-focus="${V(l)}">Крупный план окна · блок 250 мм</button>
    </div>
   <h3>Дополнительное армирование под окнами</h3>
   <div class="table-wrap"><table><thead><tr><th>Проём</th><th>Низ, мм</th><th>Дополнительная пара с выпуском 500 мм</th></tr></thead><tbody>${r.windows.map((e) => `<tr><th>${V(o.get(e.opening_id).label)}</th><td>${U(e.sill_mm)}</td><td>${e.status === "fits" ? `Ряд ${e.row} · верх ${U(e.course_top_mm)} мм` : V(s[e.status])}</td></tr>`).join("")}</tbody></table></div>
   <details><summary>Расход по стенам</summary><div class="table-wrap"><table><thead><tr><th>Стена</th><th>Отрезки</th><th>Длина, м</th><th>Масса, кг</th><th>Заполнение, м³</th></tr></thead><tbody>
    ${r.by_wall.map((e) => c(V(I.floor1.walls.find((t) => t.id === e.wall_id).label), e)).join("")}</tbody></table></div></details>
   ${a("extension", "Выпуск ≥500 мм")}${a("groove", "Штраба 40 × 40 мм")}${a("alternative_groove", "Штраба 25 × 25 мм с тонкошовным раствором")}
   ${G("house_1", 3, "АР-2 · пункты 3 и 4")}${G("house_2", 4, "Приложение · сечения а–а")}`);
	});
}
function Pe() {
	return z(["floor1", "facts"], () => {
		let e = I.floor1.masonry_takeoff, t = e.corner_study, n = t.corners.find((e) => e.id === t.detail_id), r = t.corners.flatMap((e) => e.rows).filter((e) => e.pair_fits).length, i = {
			missing_leg: "Короткий или отсутствующий участок",
			different_heights: "Разные отметки",
			outside_run: "За габаритом кладки",
			other_groove: "Другая штраба"
		}, a = (e) => e.pair_fits ? "Помещается" : Array.from(new Set(e.routes.filter((e) => e.status !== "fits").map((e) => i[e.status]))).join(" · ") || "Штрабы сближаются", { straight: o, bent: s, delta: c } = t.detail_quantity;
		K("АР-2 / АР-3", "Повороты штраб в наружных углах", `
   <p>В пробе использованы две штрабы ${t.groove_mm} × ${t.groove_mm} мм и радиус по оси ${t.radius_mm} мм. Для блока ${e.parameters.height} мм пара помещается в ${r} из ${t.corners.reduce((e, t) => e + t.rows.length, 0)} проверенных угловых сечений.</p>
   <div class="table-wrap"><table id="masonry-corner-audit"><thead><tr><th>Сопряжение стен</th>${n.rows.map((e) => `<th>Ряд ${e.row}</th>`).join("")}</tr></thead><tbody>
   ${t.corners.map((e) => `<tr><th>${V(e.labels.join(" / "))}</th>${e.rows.map((e) => `<td>${V(a(e))}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div>
   <h3>Юго-западный угол гаража</h3>
   <p>В четырёх рядах длина прямых участков ${U(o.length_m, 3)} м. При повороте получается ${U(s.length_m, 6)} м и ${U(s.fill_m3, 6)} м³ заполнения штраб. Разность длин ${U(c.length_m, 6)} м.</p>
   <label>Ряд <select id="masonry-corner-row">${n.rows.map((e) => `<option value="${e.row}">${e.row}</option>`).join("")}</select></label>
   <div class="buttons-row"><button data-masonry-corner-view="straight">Прямые участки · 3D</button><button data-masonry-corner-view="bent">Повороты · 3D</button></div>
   <p>Радиус выбран для проверки габарита. Рабочая гибка, стыки и совместная раскладка соседних углов открыты.</p>
   <div class="dialog-links">${t.references.map((e) => G(...e)).join("")}</div>`);
	});
}
function Fe(e, t) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let n = q, r = I.floor1, i = r.masonry_takeoff, a = i.corner_study, o = a.corners.find((e) => e.id === a.detail_id), s = o.rows.find((t) => t.row === e), c = f.courses(r, i.parameters).rows[e - 1], [l, u, d, p] = o.limits_mm, m = [d + 330, p + 330], h = s.routes[0].endpoints_mm[0][2], g = a.groove_mm / 2, _ = (e, t) => e.map((e, n) => n === t ? Math.min(e, m[t]) : e);
		N.savedVisibility = new Map([...n.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of n.layers.values()) e.visible = !1;
		let v = X(n, "masonryCornerBase", { showEdges: !0 }), y = X(n, "masonryCornerGroove", {
			opacity: .42,
			showEdges: !1
		}), b = X(n, "masonryCornerSteel", { showEdges: !1 });
		for (let e of [
			v,
			y,
			b
		]) N.savedVisibility.set(e.id, !1);
		for (let e of c.pieces.filter((e) => o.walls.includes(e.wall_id))) {
			let [t, r, i, a, o, s] = e.bounds_mm, c = Math.max(i, h - 145), d = Math.min(s, h - g);
			t < m[0] && r < m[1] && t >= l && r >= u && c < d && n.box(v, t, r, c, Math.min(a, m[0]), Math.min(o, m[1]), d, null, !0);
		}
		let x = "corner-garage:" + e + ":" + t;
		for (let e of s.routes) {
			let r = t === "bent", i = r ? e.tangent_mm : e.old_endpoints_mm;
			for (let [t, r] of e.endpoints_mm.entries()) {
				let e = i[t], o = _(r, t), s = e.map((e, n) => n === t ? Math.min(e, o[n]) : e - g), c = e.map((e, n) => n === t ? Math.max(e, o[n]) : e + g);
				o[t] > e[t] && (n.box(y, ...s, ...c, x, !1), n.tube(b, e, o, a.diameter_mm / 2, 12, x));
			}
			if (r) {
				let [t, r, i] = e.centre_mm, o = (e) => Array.from({ length: 25 }, (n, i) => {
					let a = Math.PI * i / 48;
					return [t - e * Math.sin(a), r - e * Math.cos(a)];
				}), s = o(a.radius_mm + g).concat(o(a.radius_mm - g).reverse());
				n.prism(y, s, i - g, i + g, x), n.rod(b, o(a.radius_mm).map((e) => [...e, i]), a.diameter_mm / 2, x);
			}
		}
		P(n, x, {
			title: "Штрабы · юго-западный угол",
			facts: a.source_fact_ids,
			sheets: a.references,
			note: "Габарит угловой примерки на выбранной отметке. Кладка показана под уровнем штраб."
		});
		for (let e of [
			v,
			y,
			b
		]) n.commitLayer(e);
		F(n), n.target = [
			(l + m[0]) / 2,
			(u + m[1]) / 2,
			h - 25
		], n.span = 1020 * n.fitAspect(), n.yaw = -.44, n.pitch = .8, n.pan = [0, 0], n.labels = [], B("scene-title").textContent = "Угол гаража · ряд " + e, B("scene-status").textContent = "Примерка", B("scene-notice").innerHTML = `${t === "bent" ? "Повороты с пробным радиусом " + a.radius_mm + " мм." : "Прямые участки по текущей раскладке."}
   Синяя арматура показана внутри полупрозрачных штраб. <button data-masonry-corners>К таблице углов</button>`, Q(), n.request();
	});
}
function Ie() {
	return z(["floor1", "facts"], () => {
		let e = I.floor1.masonry_takeoff.junction_study, t = e.tooth, n = t.totals;
		K("АР-3 / Приложения", "Т-образные примыкания стен 400 мм", `
   <div class="table-wrap"><table id="masonry-junction-audit"><thead><tr><th>Примыкающая стена</th><th>Продольная стена</th>
    <th>Схема по кладке</th><th>Рядов с контактом</th><th>Ряды с заходом ≥${t.depth_mm} мм</th></tr></thead>
    <tbody>${e.junctions.map((e) => {
			let n = e.rows.filter((e) => e.face_m2 > 0), r = n.filter((e) => e.tooth_depth_mm >= t.depth_mm), i = n.length ? n.some((e) => e.host_arms === 1) ? "Одна сторона у проёма" : "Две стороны" : "Проём";
			return `<tr><th>${V(e.branch_name)}</th><td>${V(e.host_name)}</td><td>${V(i)}</td>
    <td>${n.length}</td><td>${r.map((e) => e.row).join(", ") || "—"}</td></tr>`;
		}).join("")}</tbody></table></div>
   <h3>Перевязка на осях 1 и Г</h3>
   <p>По приложению примерен заход ${U(t.depth_mm)} мм в нечётных рядах. При заполнении части торцевых швов получается добавка ${U(n.net_aac_m3, 6)} м³ AAC. Удлинение двух прямых стержней в первом ряду даёт два пересечения со штрабой наружной стены.</p>
   <div class="table-wrap"><table id="masonry-junction-tooth"><thead><tr><th>Ряд</th><th>Длины деталей входящего участка, мм</th>
    <th>Длины при перевязке, мм</th><th>Объём пересечений при удлинении штраб, м³</th></tr></thead><tbody>
    ${t.rows.map((e) => `<tr><th>${e.row}</th><td>${e.original_lengths_mm.map((e) => U(e)).join(" / ")}</td>
     <td>${e.trial_lengths_mm.map((e) => U(e)).join(" / ")}</td>
     <td>${U(e.clearance_test.reduce((e, t) => e + t.overlap_m3, 0), 6)}</td></tr>`).join("")}</tbody></table></div>
   <label>Ряд <select id="masonry-junction-row">${t.rows.map((e) => `<option value="${e.row}">${e.row}</option>`).join("")}</select></label>
   <div class="buttons-row"><button data-masonry-junction-view="current">Текущая порядовка · 3D</button>
    <button data-masonry-junction-view="tooth">Пробная перевязка · 3D</button></div>
   <h3>Отметки для гибких связей</h3>
   <p>Для примыкания внутренней стены к наружной приложение показывает шаг в два ряда. Подсчитаны межрядовые швы с контактом кладки с обеих сторон.</p>
   <div class="table-wrap"><table id="masonry-junction-ties"><thead><tr><th>Примыкание</th><th>От ряда 1, отметок</th><th>От ряда 2, отметок</th></tr></thead><tbody>
   ${e.ties.map((e, t) => `<tr><th>${t === 0 ? "Оси 1 и Г" : "Оси 3 и И"}</th>${e.phases.map((e) => `<td>${e.levels.length}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div>
   <p>Число связей на отметке, профиль и крепление открыты. Положение арматуры и швы при перевязке требуют рабочего узла.</p>
   <div class="dialog-links">${e.references.map((e) => G(...e)).join("")}</div>`);
	});
}
function Le(e, t) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let n = q, r = I.floor1.masonry_takeoff.junction_study, i = r.tooth.rows.find((t) => t.row === e), [a, o, s, c, l, u] = i.tooth_mm, d = t === "tooth", f = d ? i.clearance_test.flatMap((e) => e.hits) : [], p = d ? i.new_host : i.old_host, m = d ? i.new_branch : i.old_branch, h = f.length ? Math.min(...f.map((e) => e.bounds_mm[2])) : u, g = [
			a - 250,
			o - 160,
			s,
			c + 585,
			l + 160,
			h
		], _ = "masonry-junction:" + e + ":" + t;
		N.savedVisibility = new Map([...n.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of n.layers.values()) e.visible = !1;
		let v = Object.fromEntries([
			"Host",
			"Branch",
			"Tooth",
			"Conflict"
		].map((e) => {
			let t = X(n, "masonryJunction" + e, { showEdges: !0 });
			return N.savedVisibility.set(t.id, !1), [e, t];
		})), y = (e, t) => {
			for (let r of t) {
				let t = g.map((e, t) => t < 3 ? Math.max(e, r[t]) : Math.min(e, r[t]));
				t.slice(0, 3).every((e, n) => e < t[n + 3]) && n.box(e, ...t, _);
			}
		};
		y(v.Host, p), y(v.Branch, m.map((e) => [Math.max(e[0], c), ...e.slice(1)])), d && y(v.Tooth, [i.tooth_mm]);
		for (let e of f) n.box(v.Conflict, ...e.bounds_mm, _);
		P(n, _, {
			title: "Стены по осям 1 и Г",
			facts: r.source_fact_ids,
			sheets: r.references,
			note: `Ряд ${e}. Положение и размеры блоков по выбранной примерке.`
		});
		for (let e of Object.values(v)) n.commitLayer(e);
		F(n), n.target = [
			(g[0] + g[3]) / 2,
			(o + l) / 2,
			(s + u) / 2
		], n.span = 1250 * n.fitAspect(), n.yaw = -.48, n.pitch = .82, n.pan = [0, 0], n.labels = [], B("scene-title").textContent = "Оси 1 и Г · ряд " + e, B("scene-status").textContent = d ? "Примерка" : "Геометрия ряда", B("scene-notice").innerHTML = `${d ? "Синим показан заход блока в наружную стену." : "Вид текущего ряда в примыкании."}
   ${f.length ? "Красным показаны пересечения двух штраб при пробном удлинении. Кладка показана до их нижней грани." : ""}
   <button data-masonry-junctions>К таблице примыканий</button>`, Q(), n.request();
	});
}
function Re(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		for (let e of q.layers.values()) {
			let t = [
				"walls1",
				"floor1Lintels",
				"floor1LintelXps"
			].includes(e.id);
			e.visible = t || Te.includes(e.id), t && (e.opacity = .24);
		}
		let t = I.floor1.openings.find((t) => t.id === e);
		if (t) {
			let e = t.bounds_mm.map(Number);
			q.target = e.slice(0, 3).map((t, n) => (t + e[n + 3]) / 2), q.span = 4200 * q.fitAspect();
		}
		q.labels = [], Q(), q.request();
	});
}
function ze(e, t, n) {
	let r = {
		visible: n,
		explodeOrder: 1,
		order: 10
	}, i = X(e, "floor1Frame", r), a = X(e, "floor1Brick", r), o = X(e, "floor1Lintels", r), s = X(e, "floor1LintelXps", r);
	for (let n of f.solids(I.floor1)) xl(e, n.material === "frame" ? i : t, n.bounds, "wall:" + n.wall_id, !1);
	Be(e, o, s);
	for (let t of I.floor1.shaft_masonry.rows) ne(e, a, t, -130, 3020, "floor-brick:" + t.id);
	if (J === "floor1") {
		let t = I.floor1.masonry_takeoff.variants.find((e) => e.stair_variant === Mr().id).reinforcement;
		ke(e, t);
	}
}
function Be(e, t, n, r = Infinity) {
	for (let i of I.floor1.lintel_envelopes) for (let [a, o] of [[t, i.rc_bounds_mm], [n, i.insulation_bounds_mm]]) {
		if (!o) continue;
		let t = o.map(Number), n = Math.min(t[5], r);
		n > t[2] && e.box(a, ...t.slice(0, 5), n, "floor-lintel:" + i.id, !1);
	}
	let i = I.floor1.entrance_arch, a = e === q ? X(e, "entranceArchBacking", {
		visible: t.visible,
		explodeOrder: 1,
		order: 10
	}) : e.addLayer("entranceArchBacking", [
		.78,
		.74,
		.63
	]);
	for (let n of i.parts) {
		let o = n.material === "concrete" ? t : a;
		for (let t of rt(n, r)) M.prism(e, o, t, "floor-lintel:" + i.id);
	}
}
var Ve = {
	floor1: ["lintelLongitudinal", "lintelStirrups"],
	floor2: ["lintelLongitudinalUpper", "lintelStirrupsUpper"]
};
function He(e) {
	return e === "floor1" ? [...I.floor1.lintel_takeoff.reinforcement, I.floor1.entrance_arch.reinforcement] : [...I.floor2.lintels.reinforcement, I.floor2.lintels.arch_reinforcement];
}
function Ue(e, t) {
	if (t.label) return t.label;
	let n = e === "floor1" ? I.floor1.lintel_envelopes.find((e) => e.id === t.lintel_id) : I.floor2.openings.find((e) => "lintel-" + e.id === t.lintel_id);
	return e === "floor1" ? n.label : t.mark + " · " + n.label;
}
function We(e) {
	let t = e.longitudinal, n = e.stirrups;
	return `${t.axes_mm.length} продольных Ø${t.diameter_mm}, всего ${U(t.length_m, 3)} м. ${n.axes_mm.length} хомутов Ø${n.diameter_mm} с шагом ${n.pitch_mm} мм${n.stations_mm ? " вдоль средней линии арки" : ""} в примерке. Размеры хомутов отложены по осям. Загибы, крюки и рабочие стыки открыты.`;
}
function Ge(e) {
	let t = e.stirrups;
	return `<p>${V(We(e))}</p>
  <p>Минимальный просвет между хомутом и продольным стержнем ${U(Math.min(...t.checks.map((e) => e.clear_of_bars_mm)), 3)} мм.
  КЖ-14 указывает ${W("lintel." + e.mark + ".rebar.longitudinal.quantity", U(H("lintel." + e.mark + ".rebar.longitudinal.quantity")) + " м")} продольной арматуры и
  ${W("lintel." + e.mark + ".rebar.stirrup.quantity", U(H("lintel." + e.mark + ".rebar.stirrup.quantity")) + " шт.")} хомутов на перемычку.</p>`;
}
function Ke(e) {
	let t = e.stirrups;
	return `<p>${V(We(e))}</p>
  <p>Хомут ${t.sketch_mm.join(" × ")} мм. Первый и последний хомуты по ${U(t.phase_at_ends_mm)} мм от торцов до оси. Минимальный просвет до продольных ${U(t.gap_as_axis_mm)} мм при размере до осей.
  ${+t.gap_as_outer_mm < 0 ? `При размере до наружных граней пересечение составляет ${U(-t.gap_as_outer_mm)} мм.` : `При размере до наружных граней просвет ${U(t.gap_as_outer_mm)} мм.`}</p>
  ${e.clashes.map((e) => `<p class="check-bad">${e.neighbour_id === "vent3" ? "Общая зона с ВК-3" : "Общая зона с мауэрлатом"}. Продольные стержни — ${e.bars.length}, хомуты — ${e.stirrups.length}.</p>`).join("")}`;
}
function qe(e) {
	for (let t of ["floor1", "floor2"]) {
		if (J !== "house" && J !== t) continue;
		let n = Ve[t].map((n) => X(e, n, {
			visible: !1,
			explodeOrder: t === "floor1" ? 1 : 3,
			order: 21,
			showEdges: !1
		}));
		for (let r of He(t)) {
			let i = "lintel-cage:" + r.lintel_id;
			for (let [t, a] of [r.longitudinal, r.stirrups].entries()) for (let r of a.axes_mm) {
				let o = r.map((e) => e.map(Number));
				for (let r = 1; r < o.length; r++) e.tube(n[t], o[r - 1], o[r], a.diameter_mm / 2, 12, i);
			}
			P(e, i, {
				title: Ue(t, r),
				status: "lintel_rebar_trial",
				facts: r.fact_ids,
				sheets: [
					["house_2", t === "floor1" ? 16 : 17],
					["house_2", 18],
					["house_2", 19]
				],
				note: We(r)
			});
		}
	}
}
function Je(e, t) {
	let n = He(e).find((e) => e.lintel_id === t);
	return B("source-dialog").close(), $(L ? "masonry" : "model", e, () => {
		let r = e === "floor1" ? "floor1Lintels" : "upperLintels", i = n.bounds_mm.map(Number), a = n.axis;
		N.savedVisibility = new Map([...q.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of q.layers.values()) t.visible = [r, ...Ve[e]].includes(t.id);
		q.layers.get(r).opacity = .19, q.target = i.slice(0, 3).map((e, t) => (e + i[t + 3]) / 2);
		let o = i[a + 3] - i[a];
		q.span = Math.max(1e3, o * (L ? 1.24 : .85)) * q.fitAspect(), q.yaw = a === 0 ? -.33 : Math.PI / 2 - .33, q.pitch = 1.1, q.pan = [0, 0], Gc("lintel-cage:" + t), q.layers.get("selection").visible = !1, Q(), q.request();
	});
}
function Ye() {
	return z(["facts", "floor1"], () => {
		let e = I.floor1.lintel_takeoff.shaft_joint, t = e.variants, n = {
			ar21: "АР-21 · текущая модель",
			ar3: "АР-3 · отсчёт с запада"
		}, r = e.ar3_chain;
		K("АР-3 / АР-21 / КЖ-11", "ПР-2 и ВК-3 у двери в гараж", `
   <p>На АР-3 цепь ${r.parts_mm.map((e) => U(e)).join(" + ")} даёт ${U(r.sum_mm)} мм. Общий размер котельной ${W("room.10.plan_segment_1", U(r.room_width_mm) + " мм")}. Отсчёт ${W("plan.floor_1.anchors.vent3_from_inside_east", "1180 мм")} от восточной перегородки даёт X = ${U(r.from_east_x_mm)} мм, как ${W("vent.ВК-3.plan.west_from_2", "680 мм от оси 2")} по АР-21.</p>
   <p>На КЖ-11 ПР-2 над проёмом ${W("lintel.ПР-2.plan.boiler_garage_opening_width", "910 мм")} имеет опирание ${W("lintel.general.bearing_length", "250 мм")} на каждом конце.</p>
   <div class="table-wrap"><table id="lintel-shaft-comparison"><thead><tr><th>Размер или обмер</th>${t.map((e) => `<th>${n[e.id]}</th>`).join("")}</tr></thead><tbody>
   ${[
			["Западная грань ВК-3, X, мм", (e) => U(e.shaft_bounds_mm[0])],
			["Вход ПР-2 в кирпич, мм", (e) => U(e.insertion_mm)],
			["Общий объём, м³", (e) => U(e.pocket_m3, 6)],
			["Правая площадка на газобетоне, м²", (e) => U(e.east_seat.wall_m2, 6)],
			["Правая площадка на кирпиче, м²", (e) => U(e.east_seat.brick_m2, 6)],
			["Расстояние до ближайшего канала, мм", (e) => U(e.nearest_core.distance_mm, 3)],
			["Подошва ВК-3 вне ростверка, м²", (e) => U(e.plinth_unmatched_m2, 6)],
			["Пересечение с Пм 1, м³", (e) => e.slab_intersections.map((e) => U(e.volume_m3, 6)).join(" / ")]
		].map(([e, n]) => `<tr><th>${e}</th>${t.map((e) => `<td>${n(e)}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div>
   <p>3D-примерка показывает карман в кирпиче с сохранением габарита ПР-2. От края кармана до северной грани ВК-3 остаётся ${U(t[0].remaining_side_mm)} мм. Площадки и кладочная сетка у кармана требуют рабочего узла.</p>
   <p>Если ограничить бетон западной гранью ВК-3 при текущем каркасе, ${U(t[0].steel_at_recess.longitudinal.length)} продольных стержней выступят на ${t.map((e) => U(e.steel_at_recess.max_bar_projection_mm)).join(" / ")} мм, крайний хомут — на ${t.map((e) => U(e.steel_at_recess.max_hoop_projection_mm)).join(" / ")} мм.</p>
   <div class="buttons-row">${t.map((e) => `<button data-lintel-shaft-view="${e.id}">${n[e.id]} · 3D</button>`).join("")}</div>
   <div class="dialog-links">${W("plan.floor_1.anchors.vent3_from_inside_west", "АР-3 · отсчёт с запада")}${G("house_1", 22, "АР-21")}${G("house_2", 16, "КЖ-11")}${G("house_2", 12, "КЖ-7")}</div>`);
	});
}
function Xe(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor1", () => {
		let t = q, n = I.floor1, r = n.lintel_takeoff.shaft_joint, i = r.variants.find((t) => t.id === e), a = n.shaft_masonry.rows.find((e) => e.id === r.shaft_id), o = n.lintel_takeoff.reinforcement.find((e) => e.lintel_id === r.lintel_id), s = i.pocket_bounds_mm.map(Number), c = s[2] - 320, l = s[5] + 920;
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = !1;
		let u = (e, n, r) => {
			let i = X(t, e, {
				showEdges: !1,
				opacity: n,
				order: r
			});
			return N.savedVisibility.set(e, !1), i;
		}, d = u("pr2JointBrick", .48, 12), f = u("pr2JointConcrete", .2, 13), p = u("pr2JointPocket", .72, 17), m = u("pr2JointDuct", .8, 14), h = u("pr2JointSteel", 1, 16);
		ne(t, d, { masonry_boxes_mm: i.shaft_recess_boxes_mm }, c, l, "pr2JointBrick"), t.box(f, ...o.bounds_mm.map(Number), "pr2JointConcrete", !1), t.box(p, ...s, "pr2JointPocket", !1);
		let g = Number(i.offset_x_mm);
		for (let e of [a.cores.find((e) => e.id === i.nearest_core.id), a.inlets.find((e) => e.id === i.nearest_inlet.id)]) {
			let [n, r, i, a, o, s] = e.bounds_mm.map(Number);
			t.box(m, n + g, r, Math.max(i, c), a + g, o, Math.min(s, l), "pr2JointDuct", !1);
		}
		for (let e of [o.longitudinal, o.stirrups]) for (let n of e.axes_mm) {
			let r = n.map((e) => e.map(Number));
			for (let n = 1; n < r.length; n++) t.tube(h, r[n - 1], r[n], Number(e.diameter_mm) / 2, 12, "pr2JointSteel");
		}
		for (let e of [
			d,
			f,
			p,
			m,
			h
		]) t.commitLayer(e);
		t.target = [
			s[0] - 165,
			(s[1] + s[4]) / 2,
			(l + c) / 2 - 70
		], t.span = 3240 * t.fitAspect(), t.yaw = .27, t.pitch = 1.16, t.pan = [0, 0], t.labels = [], B("scene-title").textContent = "Карман ПР-2 в ВК-3 · " + (i.id === "ar21" ? "АР-21" : "АР-3 от западной стены"), B("scene-notice").innerHTML = `Оранжевым показан карман глубиной ${U(i.insertion_mm)} мм, синим — ближайший канал и подвод. <button data-lintel-shaft-joint>Сравнить привязки</button>`, F(t), Q(), t.request();
	});
}
function Ze(e) {
	return z(["facts", "floor1"], () => {
		let t = I.floor1, n = t.lintel_takeoff;
		K("КЖ-11 / КЖ-14", "Перемычки первого этажа", `<div class="table-wrap"><table><thead><tr><th>Марка</th><th>В модели, шт.</th><th>Бетон В25, м³</th><th>XPS, м³</th><th>Комплект КЖ-14</th></tr></thead><tbody>${n.groups.map((e) => {
			let t = e.issued_house_group;
			return `<tr><td>${V(e.mark)}</td><td>${e.model_count}</td><td>${U(e.model_concrete_m3, 6)}</td><td>${U(e.model_xps_m3, 6)}</td><td>${W(t.quantity.fact_id, `${t.quantity.value} шт. · ${U(t.concrete_B25.value)} м³`)}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>КЖ-14 даёт комплект дома по маркам. Выберите прямую перемычку, чтобы посмотреть обмер бетона, опирание и примерку арматуры.</p>
   <h3>ПР-4 над наружной аркой входа</h3>
   <p>Бетон В25 ${U(t.entrance_arch.concrete_m3, 6)} м³. Кладка над аркой под плитой ${U(t.entrance_arch.backing_below_slab_m3, 6)} м³ и у торца плиты ${U(t.entrance_arch.backing_at_slab_m3, 6)} м³. Опорные концы по 250 мм.</p>
   ${Ge(t.entrance_arch.reinforcement)}
   <button id="entry-arch-cage">Арматура ПР-4 в 3D</button>
   <button data-roof-detail="south-fronton-pr4">ПР-4 и опоры в 3D</button>
   <button data-entrance-portal>Наружная облицовка арки</button>
   <label>Перемычка <select id="floor-lintel-select">${t.lintel_envelopes.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
   <div id="floor-lintel-detail"></div><p>${V(n.bearing_note)}</p>
   ${G("house_2", 16, "КЖ-11 · расположение и сечения")} ${G("house_2", 19, "КЖ-14 · ведомость")}`);
		let r = B("floor-lintel-select");
		B("entry-arch-cage").onclick = () => Je("floor1", t.entrance_arch.id), t.lintel_envelopes.some((t) => t.id === e) && (r.value = e);
		let i = () => {
			let e = t.lintel_envelopes.find((e) => e.id === r.value), i = n.rows.find((t) => t.lintel_id === e.id), a = n.reinforcement.find((t) => t.lintel_id === e.id), o = e.opening_ids.map((e) => t.openings.find((t) => t.id === e).label), s = i.brick_overlaps.map((e) => {
				let n = t.brick_envelopes.find((t) => t.id === e.brick_id), r = e.bounds_mm.map(Number), i = r.slice(0, 3).map((e, t) => U(r[t + 3] - e)).join(" × "), a = R.get(n.input_fact_ids.find((e) => e.startsWith("vent.") && e.endsWith(".body_width")))?.source;
				return `<div class="callout">Пересечение с кладкой «${V(n.label)}» ${i} мм. Узел примыкания требует уточнения. ${a ? G(a.source_id, a.pdf_page) : ""}</div>`;
			}).join("");
			B("floor-lintel-detail").innerHTML = `<p>${o.map(V).join(" · ")}</p>
    <p>Длина ${U(i.length_mm)} мм · бетон ${U(i.concrete_m3, 6)} м³${i.insulation_m3 ? ` · XPS ${U(i.insulation_m3, 6)} м³` : ""}</p>
    <p>Площади контакта двух концов с габаритами кладки ${i.seats.map((e) => U(e.masonry_area_mm2)).join(" и ")} мм². Площадь каждой площадки бетона ${U(i.nominal_rc_seat_mm2)} мм².</p>
    ${s}
    ${e.id === n.shaft_joint.lintel_id ? "<button data-lintel-shaft-joint>ПР-2 и ВК-3 · сравнение привязок</button>" : ""}
    ${Ke(a)}
    <button id="floor-lintel-cage-focus">Арматура в 3D</button>
    ${W("lintel.general.bearing_length", "КЖ-11 · опирание 250 мм")}
    ${e.opening_ids.length > 1 ? W("lintel.boiler_external.mark", "КЖ-11 · общая перемычка котельной") : ""}`;
			let [c, l, u, d, f, p] = e.rc_bounds_mm.map(Number), m = Lo(e.id, "lintel", Fo([
				c,
				l,
				d,
				f
			]), [
				0,
				0,
				u
			], [
				0,
				0,
				p
			]);
			ht(B("floor-lintel-detail").firstElementChild, {
				title: e.label,
				sheets: [["house_2", 16]],
				source: "Бетон перемычки · геометрия модели · КЖ-11",
				faces: m.faces,
				color: [
					.64,
					.67,
					.62
				],
				placement: () => Je("floor1", e.id)
			}), B("floor-lintel-cage-focus").onclick = () => Je("floor1", e.id);
		};
		r.onchange = i, i();
	});
}
function Qe(e) {
	let t = I.floor1.walls.find((t) => t.id === e);
	if (!t) return;
	let n = I.floor1.openings.filter((t) => t.wall_id === e);
	K("АР-3 / АР-5 / Размерный вариант", t.label, `<span class="status amber">derived</span><p>${V(t.note || "Привязка по осям и подписанным размерам. Полная порядовка этого участка — в разделе «Кладка».")}</p><p>${t.material_status === "unconfirmed" ? "Материал уточняется" : t.material === "aac" ? "Газобетон" : "Каркасная перегородка"}. Низ ${U(Number(t.base_mm) / 1e3, 3)} м, верх среза ${U(Number(t.top_mm) / 1e3, 3)} м.</p><div class="formula">[X0,Y0,X1,Y1] = [${t.bounds_mm.join(", ")}] мм</div><details><summary>Формулы и источники границ</summary>${t.formulas.map((e, t) => `<p class="hash">${[
		"X0",
		"Y0",
		"X1",
		"Y1"
	][t]} = ${V(e)}</p>`).join("")}${t.input_fact_ids.map((e) => W(e, R.get(e)?.label)).join("<br>")}</details><p class="tiny muted">${V(I.floor1.opening_box_padding_note)}</p><h3 class="space-before-group">Проёмы</h3>${n.length ? n.map((e) => `<p><b>${V(e.label)}</b><br><span class="tiny muted">[X0,Y0,Z0,X1,Y1,Z1] = ${e.bounds_mm.join(", ")} мм</span><br>${V(e.note)} ${e.source_fact_ids.map((e) => W(e)).join(" ")}</p>`).join("") : "<p>На этом участке проёмов в модели нет.</p>"}${G("house_1", 4)}${G("house_1", 6)}${G("house_2", 16)}`);
}
function $e() {
	return I[ee === "upper" ? "floor2" : "floor1"];
}
function et(e) {
	let t = $e(), n = ee === "upper", r = D.rows[e.index - 2], i = (e) => Math.min(e.bounds_mm[e.axis + 3] - e.bounds_mm[e.axis], e.bounds_mm[5] - e.bounds_mm[2]) < 100 ? "var(--drawing-wall-sliver)" : e.cut ? "var(--drawing-wall-cut)" : "var(--drawing-wall-full)", a = (e) => e.polygon_mm.map((e) => e[0] + "," + e[1]).join(" "), o = n ? "" : t.shaft_masonry.rows.flatMap((t) => t.masonry_boxes_mm.filter((t) => re(t, (e.z_mm + e.top_mm) / 2))).map((e) => {
		let [t, n, , r, i] = e.map(Number);
		return `<rect x="${t}" y="${n}" width="${r - t}" height="${i - n}" fill="var(--drawing-shaft-plan)"/>`;
	}).join("");
	return `<svg class="plan-svg" viewBox="-1200 -17100 17400 18400" role="img" aria-label="${n ? "Мансарда" : "Первый этаж"} · план ряда ${e.index}"><g transform="scale(1,-1)">${t.walls.map((e) => {
		let t = e.bounds_mm.map(Number);
		return `<rect x="${t[0]}" y="${t[1]}" width="${t[2] - t[0]}" height="${t[3] - t[1]}" fill="${e.material === "frame" ? "var(--drawing-frame-wall)" : "var(--drawing-masonry-wall)"}"/>`;
	}).join("")}${e.pieces.map((e) => {
		let t = e.bounds_mm;
		return n ? `<polygon points="${a(e)}" fill="${i(e)}" stroke="var(--sheet-paper)" stroke-width="10"><title>${V(e.stock_key)} · ${U(e.volume_m3, 6)} м³ · фрагмент по скату</title></polygon>` : `<rect x="${t[0]}" y="${t[1]}" width="${t[3] - t[0]}" height="${t[4] - t[1]}" fill="${i(e)}" stroke="var(--sheet-paper)" stroke-width="10"><title>${V(e.wall_id)} · ${U(t[3] - t[0])}×${U(t[4] - t[1])}×${U(t[5] - t[2])} мм</title></rect>`;
	}).join("")}${o}${B("floor-show-joints")?.checked && r ? n ? r.pieces.map((e) => `<polygon points="${a(e)}" fill="none" stroke="var(--drawing-previous-course)" stroke-width="15" stroke-dasharray="50 25"/>`).join("") : r.joints.filter((e) => Math.abs(e.top_mm - r.top_mm) < .001).map((e) => `<path d="${e.axis === 0 ? "M" + e.at_mm + "," + e.cross0_mm + "V" + e.cross1_mm : "M" + e.cross0_mm + "," + e.at_mm + "H" + e.cross1_mm}" stroke="var(--drawing-previous-course)" stroke-width="22" stroke-dasharray="50 25"/>`).join("") : ""}</g><text x="0" y="700" font-size="260" fill="var(--drawing-axis-text)">${n ? "Мансарда" : "1-й этаж"} · ряд ${e.index} · ${U(e.z_mm)}…${U(e.top_mm)} мм</text></svg>`;
}
function tt() {
	let e = document.createElement("div");
	e.id = "floor-courses", e.innerHTML = "<div class=\"buttons-row\"><button onclick=\"HouseApp.activateTab('model','masonry3d')\">Кладка обоих этажей в 3D</button><details class=\"desk-group\"><summary>Ведомости и узлы кладки</summary><div class=\"buttons-row\"><button data-floor-masonry>Ведомость кладки первого этажа</button><button data-upper-masonry>Ведомость кладки мансарды</button><button data-floor-lintels>Перемычки первого этажа</button><button data-upper-lintels>Перемычки мансарды</button><button data-floor-shafts>Вентблоки и каналы</button></div></details></div><div class=\"callout\" id=\"floor-course-note\"></div>\n <div class=\"card space-before-card\"><div class=\"row-controls floor-course-controls\"><label>Этаж<select id=\"floor-course-level\"><option value=\"lower\">Первый этаж</option><option value=\"upper\">Мансарда</option></select></label><label>Высота блока, мм<input id=\"floor-block-height\" type=\"number\" value=\"250\" min=\"50\" max=\"500\" step=\"0.1\"></label><label>Шов, мм<input id=\"floor-block-joint\" type=\"number\" value=\"2\" min=\"1\" max=\"3\" step=\"0.1\"></label><label>Первая постель, мм<input id=\"floor-block-bed\" type=\"number\" value=\"20\" min=\"0\" max=\"100\" step=\"0.1\"></label><label>Показать<select id=\"floor-row-display\"><option value=\"ghost\">Ряд + прозрачный этаж</option><option value=\"only\">Только выбранный ряд</option><option value=\"upto\">До выбранного ряда</option><option value=\"all\">Весь этаж</option></select></label><label class=\"control\" id=\"floor-course-steel-control\"><input id=\"floor-course-steel\" type=\"checkbox\"> Арматура и штрабы</label><label id=\"floor-upper-rebar-control\" hidden>Арматура мансарды<select id=\"floor-upper-rebar\"><option value=\"periodic\">Каждый четвёртый ряд</option><option value=\"with_first\">Вариант с первым рядом</option></select></label></div>\n <div class=\"viewport\" id=\"floor-course-view\"><canvas id=\"floor-course-canvas\" tabindex=\"0\" aria-label=\"3D-порядовка выбранного этажа\"></canvas><div class=\"viewport-top\"><span class=\"status amber\" id=\"floor-course-status\"></span></div><div class=\"view-tools\"><button id=\"floor-iso\">3D</button><button id=\"floor-top\">Сверху</button><button id=\"floor-zoom-in\">+</button><button id=\"floor-zoom-out\">−</button><button id=\"floor-fullscreen\" type=\"button\" title=\"На весь экран\" aria-label=\"На весь экран\" aria-pressed=\"false\">⛶</button></div><div class=\"scene-help\">ЛКМ — вращать · Shift — сдвиг · колесо — масштаб</div></div>\n <div class=\"row-slider scene-course-controls\" id=\"floor-row-controls\"><label for=\"floor-row-select\">Ряд этажа</label><input id=\"floor-row-select\" type=\"range\" min=\"1\" max=\"13\" value=\"1\"><output id=\"floor-row-current\" for=\"floor-row-select\">1 / 13</output></div><div id=\"floor-row-summary\" class=\"formula\"></div><div class=\"buttons-row\"><span id=\"floor-course-sources\"></span></div></div>\n <div class=\"section-grid\"><div class=\"card\"><h3>План выбранного ряда</h3><label class=\"control\"><input id=\"floor-show-joints\" type=\"checkbox\"> <span id=\"floor-previous-label\">Швы предыдущего ряда</span></label><div id=\"floor-row-plan\"></div><div class=\"legend\"><span><i class=\"legend-wall-full\"></i>Блок</span><span><i class=\"legend-wall-cut\"></i>Подрезка</span><span><i class=\"legend-wall-sliver\"></i>Менее 100 мм</span><span><i class=\"legend-frame-wall\"></i>Каркас</span></div></div><div class=\"card\"><h3>Детали по стенам</h3><label>Выбрать стену<select id=\"floor-wall-list\"></select></label><div id=\"floor-wall-details\"></div></div></div>\n <h3 class=\"course-heading\">Раскладка прямого участка</h3>", B("page-masonry").querySelector(".page-heading").insertAdjacentElement("afterend", e);
	try {
		E = new d(B("floor-course-canvas"), (e) => {
			e.startsWith("wall:") && (B("floor-wall-list").value = e.slice(5), it());
		}), E.yaw = -.5, E.pitch = .55, E.target = [
			6800,
			7600,
			1400
		], E.span = 21e3;
	} catch (e) {
		B("floor-course-view").insertAdjacentHTML("beforeend", `<div class="render-error">${V(e.message)}</div>`);
	}
	E && cf(B("floor-course-view"), B("floor-fullscreen"), E, B("floor-row-controls")), B("floor-course-level").onchange = (e) => {
		ee = e.target.value, B("floor-row-select").value = 1, O = 1, E && (E.target = ee === "upper" ? [
			7e3,
			7900,
			5100
		] : [
			6800,
			7600,
			1400
		], E.pan = [0, 0]), nt(!0);
	};
	for (let e of [
		"floor-block-height",
		"floor-block-joint",
		"floor-block-bed"
	]) B(e).oninput = () => nt(!0);
	B("floor-course-steel").onchange = () => nt(!1), B("floor-upper-rebar").onchange = (e) => {
		De = e.target.value, nt(!1);
	}, B("floor-row-select").oninput = () => nt(!1), B("floor-show-joints").onchange = () => nt(!1), B("floor-row-display").onchange = () => nt(!1), B("floor-wall-list").onchange = () => it(), B("floor-iso").onclick = () => {
		E.yaw = -.5, E.pitch = .55, E.request();
	}, B("floor-top").onclick = () => {
		E.yaw = 0, E.pitch = 1e-5, E.request();
	}, B("floor-zoom-in").onclick = () => {
		E.span *= .8, E.request();
	}, B("floor-zoom-out").onclick = () => {
		E.span *= 1.25, E.request();
	}, nt(!0);
}
function nt(e) {
	let t = [
		"floor-block-height",
		"floor-block-joint",
		"floor-block-bed"
	].map(B);
	if (t.some((e) => e.value === "" || !e.validity.valid)) {
		B("floor-row-summary").textContent = "Проверьте параметры; новый результат не рассчитан.";
		return;
	}
	let n = ee === "upper", r = $e();
	if (e || !D) {
		let e = {
			height: +t[0].value,
			joint: +t[1].value,
			bed: +t[2].value,
			length: 625
		};
		D = n ? M.upperCourses(r, e) : f.courses(r, e), B("floor-course-note").innerHTML = n ? "<b>Мансарда · ряды под скатами</b>Учтены контуры скатов, перемычек, пояса, шахт и деревянных проходов. Пространственная перевязка и рабочие профили стен остаются открытыми." : `<b>Первый этаж · порядовка всех смоделированных стен</b>Учтены ${r.openings.length} выреза, зоны перемычек и кирпичных вентблоков. Высота блока250 мм — каталог; шов и постель — параметры сценария. Привязки санузла2/ВК-2 и подрезки требуют проверки; это не монтажная или закупочная ведомость.`, B("floor-course-status").textContent = n ? "Мансарда · условный верх" : "Первый этаж · сценарий", B("floor-previous-label").textContent = n ? "Контуры предыдущего ряда" : "Швы предыдущего ряда", B("floor-course-sources").innerHTML = n ? G("house_1", 5, "АР-4 · размеры") + G("house_1", 7, "АР-6 · марки") + G("house_2", 17, "КЖ-12 · перемычки") : G("house_1", 4, "АР-3 · размеры") + G("house_1", 6, "АР-5 · марки") + G("house_2", 16, "КЖ-11 · перемычки");
		let i = B("floor-wall-list").value;
		B("floor-wall-list").innerHTML = "<option value=\"all\">Все стены</option>" + r.walls.filter((e) => e.material === "aac").map((e) => `<option value="${e.id}">${V(e.label)}</option>`).join(""), B("floor-wall-list").value = r.walls.some((e) => e.id === i) ? i : "all";
	}
	O = Math.max(1, Math.min(+B("floor-row-select").value, D.rows.length)), B("floor-row-select").max = D.rows.length, B("floor-row-select").value = O;
	let i = D.rows[O - 1];
	B("floor-row-current").textContent = O + " / " + D.rows.length;
	let a = i.pieces.filter((e) => Math.min(e.bounds_mm[e.axis + 3] - e.bounds_mm[e.axis], e.bounds_mm[5] - e.bounds_mm[2]) < 100).length, o = n ? null : pe().result, s = B("floor-course-steel").checked;
	B("floor-upper-rebar-control").hidden = !n || !s, B("floor-upper-rebar").value = De;
	let c = s ? n ? Ae().reinforcement.variants.find((e) => e.id === De) : o.reinforcement : null, l = o?.row_counts[O - 1].placed_pieces ?? i.pieces.length, u = o?.total.placed_pieces ?? D.stock_positions, d = o?.total.net_blocks_m3 ?? D.net_block_geometry_m3;
	if (B("floor-row-summary").innerHTML = `${n ? "Мансарда" : "Первый этаж"} · Ряд ${i.index}: ${U(i.z_mm)}…${U(i.top_mm)} мм · ${l} уложенных частей${i.reinforced ? " · армирование несущих стен по АР-2" : ""}<br><small>Весь сценарий · ${D.rows.length} рядов, ${u} ${n ? "условных позиций блока" : "уложенных деталей"}, ${U(d, 3)} м³ чистой геометрии. В прямоугольной раскладке выбранного ряда ${a} частей менее 100 мм.</small>${n ? "" : `<br><span class="check-bad">В прямоугольной раскладке ${D.small_fragment_audit.count} малых частей. Минимальная длина ${U(D.small_fragment_audit.min_length_mm)} мм, высота ${U(D.small_fragment_audit.min_height_mm)} мм.</span>`}`, B("floor-row-plan").innerHTML = et(i), it(), !E) return;
	let p = E;
	p.clear();
	let m = p.addLayer("rest", [
		.76,
		.8,
		.65
	], {
		opacity: .13,
		showEdges: !1,
		order: 2
	}), h = p.addLayer("selected", [
		.64,
		.74,
		.46
	]), g = p.addLayer("cuts", [
		.82,
		.63,
		.36
	]), _ = p.addLayer("smallCuts", [
		.69,
		.37,
		.23
	]), v = p.addLayer("brick", [
		.57,
		.36,
		.25
	]), y = p.addLayer("frame", [
		.47,
		.57,
		.54
	], { opacity: .3 }), b = p.addLayer("lintels", [
		.6,
		.65,
		.6
	], { opacity: .3 }), x = B("floor-row-display").value, S = (e) => (x !== "only" || e === O) && (x !== "upto" || e <= O), C = /* @__PURE__ */ new Map();
	if (s) {
		let e = (e) => S(e.row) && (x !== "ghost" || e.row === O);
		for (let t of c.bars.filter(e)) {
			let e = t.wall_id + "-" + t.row, n = C.get(e) || [];
			n.push(t.groove_bounds_mm), C.set(e, n);
		}
		for (let t of ke(p, c, e, n)) t.visible = !0;
	}
	for (let e of D.rows) if (S(e.index)) for (let t of e.pieces) {
		let r = x !== "ghost" || e.index === O, i = r ? Math.min(t.bounds_mm[t.axis + 3] - t.bounds_mm[t.axis], t.bounds_mm[5] - t.bounds_mm[2]) < 100 ? _ : t.cut ? g : h : m, a = C.get(t.wall_id + "-" + e.index) || [];
		if (n) {
			let e = [t];
			for (let t of a) e = e.flatMap((e) => Gd(e, t));
			for (let n of e) M.prism(p, i, n, "wall:" + t.wall_id);
			continue;
		}
		let o = [t.bounds_mm];
		for (let e of a) o = o.flatMap((t) => f.subtract3(t, e));
		for (let e of o) xl(p, i, e, "wall:" + t.wall_id, r);
	}
	if (x !== "only") {
		if (n) {
			let e = x === "upto" ? i.top_mm : Infinity;
			for (let t of r.course_prisms.filter((e) => e.material === "frame")) for (let n of rt(t, e)) M.prism(p, y, n, "wall:" + t.wall_id);
			cn(p, !0, e);
		} else {
			xi(p, x === "upto" ? i.top_mm : 3020);
			for (let e of r.shaft_masonry.rows) ne(p, v, e, -130, x === "upto" ? i.top_mm : 3020);
			for (let e of f.solids(r).filter((e) => e.material === "frame")) {
				let t = e.bounds, n = x === "upto" ? Math.min(t[5], i.top_mm) : t[5];
				n > t[2] && p.box(y, ...t.slice(0, 5), n, null, !1);
			}
			Be(p, b, p.addLayer("lintelXps", [
				.89,
				.52,
				.27
			], { opacity: .45 }), x === "upto" ? i.top_mm : Infinity), Sl(p, p.addLayer("lowerMasonry", [
				.54,
				.56,
				.49
			]), r, D.parameters.base);
		}
	}
	p.commit(), p.request();
}
function rt(e, t) {
	if (!Number.isFinite(t)) return [e];
	let n = [
		0,
		0,
		t
	], r = n.map((t, n) => t - e.top_plane[n]), i = [];
	if (r.every((e) => e === 0)) return [e];
	for (let [t, a] of [[e.top_plane, M.clip(e.polygon_mm, r)], [n, M.clip(e.polygon_mm, r.map((e) => -e))]]) {
		let n = M.clip(a, t.map((t, n) => t - e.bottom_plane[n]));
		n.length >= 3 && M.area(n) > 1e-5 && i.push({
			...e,
			polygon_mm: n,
			top_plane: t
		});
	}
	return i;
}
function it() {
	if (!D) return;
	let e = $e(), t = ee === "upper", n = B("floor-wall-list").value, r = D.rows[O - 1], i = e.walls.filter((e) => e.material === "aac" && (n === "all" || e.id === n));
	B("floor-wall-details").innerHTML = i.map((e) => {
		let i = r.pieces.filter((t) => t.wall_id === e.id);
		return `<details ${n === "all" ? "" : "open"} class="space-before-small"><summary>${V(e.label)} · ${i.length} частей</summary><p>${V(e.note || "Размерный план; верх по оболочке кровли — сценарий.")}</p>${t ? "<p class=\"tiny muted\">Габариты фрагмента X/Y/Z не заменяют размер заготовки. Наклонный верх задан плоскостью, stock_key объединяет части одного блока.</p>" : ""}<div class="table-wrap"><table><thead><tr><th>Длина × ширина × высота, мм</th><th>Подрезка</th></tr></thead><tbody>${i.map((e) => {
			let n = e.bounds_mm, r = [
				n[3] - n[0],
				n[4] - n[1],
				n[5] - n[2]
			];
			return e.axis === 1 && ([r[0], r[1]] = [r[1], r[0]]), `<tr><td class="number">${r.map((e) => U(e)).join(" × ")}${t ? "<br><small>" + V(e.stock_key) + "</small>" : ""}</td><td>${e.cut ? "да" : "—"}</td></tr>`;
		}).join("")}</tbody></table></div><button class="source-button" ${t ? "data-upper-wall" : "data-floor-wall"}="${e.id}">Привязки и формулы ↗</button></details>`;
	}).join("");
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-floor-wall]");
	t && Qe(t.dataset.floorWall);
	let n = e.target.closest("[data-upper-wall]");
	n && xn(n.dataset.upperWall);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-floor-lintels]") && Ze();
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-floor-masonry]") && me(), e.target.closest("[data-wall-bearing]") && _e(), e.target.closest("[data-gate-jamb]") && be();
	let t = e.target.closest("[data-gate-jamb-view]");
	t && xe(t.dataset.gateJambView);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-upper-masonry]") && we(), e.target.closest("[data-upper-rebar]") && je();
	let t = e.target.closest("[data-upper-rebar-focus]");
	t && Me(t.dataset.upperRebarFocus);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-floor-shafts]") && ae();
	let t = e.target.closest("[data-shaft-back]");
	t && ae(t.dataset.shaftBack), e.target.closest("[data-vent2-coordination]") && le();
	let n = e.target.closest("[data-vent2-view]");
	n && ue(n.dataset.vent2View);
	let r = e.target.closest("[data-shaft-brick-courses]");
	r && oe(r.dataset.shaftBrickCourses || B("shaft-select")?.value), e.target.closest("[data-lintel-shaft-joint]") && Ye();
	let i = e.target.closest("[data-lintel-shaft-view]");
	i && Xe(i.dataset.lintelShaftView), e.target.closest("[data-shaft-finishes]") && fe();
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-masonry-rebar]") && Ne(), e.target.closest("[data-masonry-corners]") && Pe();
	let t = e.target.closest("[data-masonry-corner-view]");
	t && Fe(Number(B("masonry-corner-row").value), t.dataset.masonryCornerView), e.target.closest("[data-masonry-junctions]") && Ie();
	let n = e.target.closest("[data-masonry-junction-view]");
	n && Le(Number(B("masonry-junction-row").value), n.dataset.masonryJunctionView);
	let r = e.target.closest("[data-masonry-rebar-focus]");
	r && Re(r.dataset.masonryRebarFocus);
});
var at = null;
function ot() {
	at?.dispose(), at = null;
}
function st(e) {
	if (!e) return "—";
	let [t, n] = e.map(Number);
	return t === n ? U(t) : U(t) + "…" + U(n);
}
function ct() {
	return z([
		"renderer",
		"facts",
		"experience",
		"foundation"
	], () => {
		let { types: e, totals: t, upper_area_audit: n, platform_section_fact_ids: r, reference_sheets: i } = I.experience.floor_finishes, a = {
			floor1: "Первый этаж",
			platform: "Наружные площадки",
			floor2: "Мансарда"
		}, o = n.find((e) => e.room_id === "14").variants[0].opening_areas_m2.vent1;
		K("АР-16 / РАЗРЕЗЫ АР-9 И АР-10", "Ведомость полов", `
   <p>Внутренние площади взяты из АР-16. Для покрытия типа 6 учтена только входная площадка № 12. Восточная терраса № 13 снята. Подсчёт слоёв использует горизонтальные площади.</p>
   <div class="buttons-row"><button data-floor-waterproofing>Гидроизоляция полов и стен</button><button data-wall-vapour>Пароизоляция наружных стен</button><button data-garage-drain>Уклоны пола гаража и водоотвод</button></div>
   <div class="table-wrap"><table><thead><tr><th>Тип</th><th>Помещения</th><th>АР-16, м²</th><th>Для обмера, м²</th><th>Отметка чистого пола, м</th><th>Остаток до бетона, мм</th></tr></thead><tbody>
   ${e.map((e) => `<tr><th>${e.id}</th><td>${e.id === "6" ? "12 (в исходнике 12, 13)" : e.room_ids.join(", ")}</td><td>${W(e.area_fact_id, e.issued_area_m2)}</td><td>${U(e.takeoff_area_m2)}</td><td>${U(Number(e.finish_z_mm) / 1e3)}</td><td>${st(e.level_difference_mm)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>У типа 6 в остатке учтено отдельное основание 120 мм из исходного состава. Сверху исходные АР-9 и АР-10 показывают ${W(r[0], "50 мм")}, снизу до плиты ${W(r[1], "280 мм")}. Три подъёма Крм 1 по 150 мм показаны на КЖ-5. Вертикальные грани ступеней учтены отдельной строкой ведомости.</p>
   <div class="roof-detail-controls"><label>Разрез <select id="floor-finish-type">${e.map((e) => `<option value="${e.id}">Тип ${e.id} · ${a[e.section]}</option>`).join("")}</select></label>
    <label id="floor-finish-range-label">Толщина стяжки <select id="floor-finish-range"><option value="1">Верхняя граница</option><option value="0">Нижняя граница</option></select></label></div>
   <div class="viewport roof-detail-viewport"><canvas id="floor-finish-canvas" tabindex="0" aria-label="Разрез пола"></canvas><div class="scene-help">Вращение и масштабирование</div></div>
   <p id="floor-finish-section-note" class="tiny" aria-live="polite"></p><div id="floor-finish-layers"></div>
   <details><summary>Материалы по этажам и площадкам</summary><div class="table-wrap"><table><thead><tr><th>Зона</th><th>Материал</th><th>Площадь в плане, м²</th><th>Объём, м³</th></tr></thead><tbody>
   ${t.map((e) => `<tr><th>${a[e.section]}</th><td>${V(e.material)}</td><td>${U(e.horizontal_area_m2)}</td><td>${st(e.material_volume_range_m3)}</td></tr>`).join("")}</tbody></table></div></details>
   <p>Чистовой пол холла № 14 подрезан по бетону Пм 1, в том числе по отверстию ВК-1 площадью ${U(o)} м². Ламинат заканчивается вровень с гранью верхнего подступенка по всей ширине марша.</p>
   ${i.map(([e, t, n]) => G(e, t, n)).join("")}`);
		let s = B("floor-finish-type"), c = B("floor-finish-range");
		try {
			at = new d(B("floor-finish-canvas"), () => {}), at.yaw = -.48, at.pitch = 1.18;
		} catch (e) {
			B("floor-finish-canvas").hidden = !0, B("floor-finish-canvas").parentElement.append(document.createTextNode(e.message));
		}
		let l = () => lt(e[Number(s.value) - 1], Number(c.value));
		s.onchange = l, c.onchange = l, l();
	});
}
function lt(e, t) {
	let n = at, r = e.section === "platform", i = Number(e.finish_z_mm), a = Number(e.structural_z_mm), o = Number(e.structural_reference_depth_mm), s = e.layers.some((e) => e.depth_mm?.[0] !== e.depth_mm?.[1]), c = [
		[
			.73,
			.46,
			.28
		],
		[
			.24,
			.48,
			.57
		],
		[
			.54,
			.59,
			.55
		],
		[
			.19,
			.41,
			.54
		],
		[
			.83,
			.61,
			.29
		],
		[
			.54,
			.56,
			.58
		],
		[
			.77,
			.68,
			.47
		]
	];
	B("floor-finish-range-label").hidden = !s;
	let l = r ? "Исходный состав типа 6 показан над действующей отметкой Фм 1. Ширина образца условная." : "Отметки и толщины сохранены в масштабе. Слои без указанной толщины показаны в таблице. Ширина образца условная.";
	if (B("floor-finish-section-note").textContent = l + ` Разность в этом разрезе ${U(e.level_difference_mm[1 - t])} мм.`, B("floor-finish-layers").innerHTML = `<div class="table-wrap"><table><thead><tr><th>Слой сверху вниз</th><th>Подпись, толщина или высота</th><th>Площадь, м²</th><th>Объём, м³</th></tr></thead><tbody>
 ${e.layers.map((e) => {
		let t = R.get(e.dimension_fact_id), n = t ? `${t.raw_value} ${t.unit === "um" ? "мкм" : vf(t.unit)}${e.upturn_height_mm ? " · заведение" : ""}` : "—";
		return `<tr><th>${W(e.material_fact_id, e.material)}</th><td>${t ? W(e.dimension_fact_id, n) : n}</td><td>${e.horizontal_area_m2 === null ? "—" : U(e.horizontal_area_m2)}</td><td>${st(e.material_volume_range_m3)}</td></tr>`;
	}).join("")}</tbody></table></div>`, !n) return;
	n.clear();
	let u = n.addLayer("floor-reference", [
		.52,
		.57,
		.55
	], { order: 0 });
	n.box(u, -520, -275, a - o, 520, 275, a, "floor-reference");
	let d = i, f = 0;
	for (let i of e.layers) {
		if (!i.depth_mm || i.basis === "existing_structure_reference" && !r) continue;
		let e = d - Number(i.depth_mm[t]), a = n.addLayer(i.id, c[f++ % c.length], { order: 1 });
		n.box(a, -500, -250, e, 500, 250, d, i.id), d = e;
	}
	let p = n.addLayer("floor-datum", [
		.76,
		.26,
		.14
	], {
		showEdges: !0,
		order: 2
	});
	if (d > a + .201) {
		n.line(p, [
			530,
			0,
			a
		], [
			530,
			0,
			d
		]);
		for (let e of [a, d]) n.line(p, [
			510,
			0,
			e
		], [
			555,
			0,
			e
		]);
		n.labels = [{
			text: U(d - a) + " мм",
			p: [
				580,
				0,
				(d + a) / 2
			],
			layer: "floor-datum"
		}];
	}
	n.target = [
		0,
		0,
		(i + a - o) / 2
	], n.span = Math.max(1600, (i - a + o) * 2) * n.fitAspect(), n.pan = [0, 0], n.commit(), n.request();
}
function ut() {
	return z([
		"renderer",
		"facts",
		"experience"
	], () => {
		let e = I.experience.floor_finishes.waterproofing, t = (e) => e.geometry.find((t) => t.id === (e.floor === 1 ? k.stairVariant : k.slabVariant));
		K("АР-16 / ТИПЫ 2, 4 И 8", "Гидроизоляция полов и стен", `
   <p>АР-16 задаёт заведение на стены 300 мм. В примерке полоса начинается под слоем плитки на клею. По фаскам проёмов и порогам площади заведения открыты.</p>
   <div class="table-wrap"><table id="waterproofing-takeoff"><thead><tr><th>Помещение</th><th>Пол по АР-7, м²</th><th>Пол по модели, м²</th><th>Заведение, м²</th><th>Без основания, м²</th></tr></thead><tbody>
   ${e.rows.map((e) => {
			let n = t(e);
			return `<tr><th>${e.id} · ${V(e.name)}</th><td>${W("room." + e.id + ".area", U(e.issued_horizontal_m2))}</td><td>${U(n.horizontal_m2)}</td><td>${U(n.net_m2)}</td><td>${U(n.unbacked_m2)}</td></tr>`;
		}).join("")}
   </tbody></table></div>
   <label>Помещение <select id="waterproofing-room">${e.rows.map((e) => `<option value="${e.id}" ${e.id === "10" ? "selected" : ""}>${e.id} · ${V(e.name)}</option>`).join("")}</select></label>
   <div class="viewport roof-detail-viewport"><canvas id="floor-finish-canvas" tabindex="0" aria-label="Примерка гидроизоляции"></canvas><div class="scene-help">Вращение и масштабирование</div></div>
   <p id="waterproofing-note" class="tiny" aria-live="polite"></p>
   <p>Красным показана часть заведения без основания в модели. Швы, пороги, манжеты проходок, расход состава и отходы требуют деталировки.</p>
   <div class="dialog-links"><button data-floor-finishes>Ведомость полов</button><button data-wall-vapour>Пароизоляция наружных стен</button>${e.reference_sheets.map((e) => G(...e)).join("")}</div>`);
		let n = B("waterproofing-room");
		try {
			at = new d(B("floor-finish-canvas"), () => {}), at.yaw = -.63, at.pitch = .69;
		} catch (e) {
			B("floor-finish-canvas").hidden = !0, B("floor-finish-canvas").parentElement.append(document.createTextNode(e.message));
		}
		n.onchange = () => {
			let r = e.rows.find((e) => e.id === n.value), i = t(r), a = i.plinth_exclusion_m2;
			B("waterproofing-note").textContent = `Заведение ${U(r.height_mm)} мм от ${U(r.base_mm / 1e3)} м. ` + (a ? `Пол вырезан по основанию ВК-3 на ${U(a)} м². ` : "") + (i.sleeper_exclusion_m2 ? `Из горизонтали исключена площадь лежня ${U(i.sleeper_exclusion_m2)} м². Примыкание к дереву требует отдельной детали. ` : "") + (i.unbacked_m2 ? `Участок без основания ${U(i.unbacked_m2)} м².` : "Полоса прилегает к основанию по рассчитанному контуру."), dt(r, i);
		}, n.onchange();
	});
}
function dt(e, t) {
	let n = at;
	if (!n) return;
	n.clear();
	let r = n.addLayer("membrane-floor", [
		.32,
		.58,
		.65
	], { showEdges: !1 }), i = n.addLayer("membrane-upturn", [
		.18,
		.38,
		.44
	], { showEdges: !1 }), a = n.addLayer("membrane-no-backing", [
		.82,
		.27,
		.12
	], { showEdges: !1 }), { base_mm: o, height_mm: s } = e;
	for (let [e, i, a, s] of t.floor_rectangles_mm) n.face(r, [
		[
			e,
			i,
			o
		],
		[
			a,
			i,
			o
		],
		[
			a,
			s,
			o
		],
		[
			e,
			s,
			o
		]
	]);
	for (let e of t.sides) {
		let t = e.axis === 0 ? [
			0,
			-e.outward,
			0
		] : [
			-e.outward,
			0,
			0
		];
		for (let r of e.backed_faces_mm) n.face(i, r, t);
		for (let r of e.unbacked_faces_mm) n.face(a, r, t);
	}
	let c = Math.min(...t.floor_rectangles_mm.map((e) => e[0])), l = Math.min(...t.floor_rectangles_mm.map((e) => e[1])), u = Math.max(...t.floor_rectangles_mm.map((e) => e[2])), d = Math.max(...t.floor_rectangles_mm.map((e) => e[3]));
	n.target = [
		(c + u) / 2,
		(l + d) / 2,
		o + s / 2
	], n.span = Math.max(1800, Math.hypot(u - c, d - l) * 1.22) * n.fitAspect(), n.pan = [0, 0], n.commit(), n.request();
}
function ft() {
	return z([
		"renderer",
		"facts",
		"experience"
	], () => {
		let e = I.experience.floor_finishes.wall_vapour, t = e.rows.filter((e) => e.sides.length), n = (e) => U(e, 6);
		K("АР-2, П. 12 / АР-3 / АР-6", "Пароизоляция наружных стен", `
   <p>По ${W(e.source_fact_id, "АР-2, п. 12")} покрытие наносят изнутри наружных стен влажных помещений. Показаны грани от чистого пола до плиты или условной подшивки. Теплогенераторная посчитана отдельно на случай подтверждения влажного режима.</p>
   <div class="table-wrap"><table id="wall-vapour-takeoff"><thead><tr><th>Помещение</th><th>Проёмы, м²</th><th>Кладка и бетон, м²</th><th>Мауэрлат, м²</th><th>Без учтённого основания, м²</th><th>Совпадает с заведением пола, м²</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr data-vapour-room="${e.id}"><th>${e.id} · ${V(e.name)}${e.scope === "conditional_boiler" ? "<small class=\"block-note\">Условный обмер</small>" : ""}</th>
    ${[
			"opening_m2",
			"backed_m2",
			"timber_m2",
			"unbacked_m2",
			"floor_upturn_overlap_m2"
		].map((t) => `<td>${e.sides.length ? n(e[t]) : "—"}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div>
   <label>Грани в 3D <select id="wall-vapour-room">${t.map((e) => `<option value="${e.id}">${e.id} · ${V(e.name)}</option>`).join("")}</select></label>
   <div class="viewport roof-detail-viewport"><canvas id="floor-finish-canvas" tabindex="0" aria-label="Пароизоляция со стороны помещения"></canvas><div class="scene-help">Вращение и масштабирование</div></div>
   <div class="legend"><span><i class="legend-waterproofing"></i>Кладка и бетон</span><span><i class="legend-floor-screed"></i>Совпадение с заведением пола</span><span><i class="legend-floor-base"></i>Мауэрлат</span><span><i class="legend-floor-finish"></i>Граница подшивки без учтённого основания</span></div>
   <p>Площадь покрытия рассчитана по кладке и бетону. Совпадение внизу отмечено для увязки слоёв. Состав, расход, границы на мауэрлате и подшивке, откосы и примыкания требуют рабочего решения.</p>
   <div class="dialog-links"><button data-floor-waterproofing>Гидроизоляция полов</button>${e.reference_sheets.map((e) => G(...e)).join("")}</div>`);
		try {
			at = new d(B("floor-finish-canvas"), () => {});
		} catch (e) {
			B("floor-finish-canvas").hidden = !0, B("floor-finish-canvas").parentElement.append(document.createTextNode(e.message));
		}
		let r = B("wall-vapour-room");
		r.onchange = () => pt(t.find((e) => e.id === r.value)), r.onchange();
	});
}
function pt(e) {
	let t = at;
	if (!t) return;
	t.clear();
	let n = t.addLayer("vapour-coating", [
		.25,
		.55,
		.68
	], { showEdges: !1 }), r = t.addLayer("vapour-upturn-overlap", [
		.85,
		.57,
		.31
	], {
		showEdges: !1,
		depthBias: 2,
		order: 2
	}), i = t.addLayer("vapour-timber", [
		.61,
		.42,
		.26
	], { showEdges: !1 }), a = t.addLayer("vapour-unbacked", [
		.77,
		.49,
		.46
	], {
		showEdges: !1,
		opacity: .48
	}), o = t.addLayer("vapour-room-floor", [
		.7,
		.73,
		.7
	], {
		showEdges: !1,
		opacity: .35
	}), s = e.polygon_mm;
	for (let n of d.triangulate(s)) t.face(o, n.map((t) => [...s[t], e.finish_mm]), [
		0,
		0,
		1
	]);
	let c = 0, l = 0, u = [];
	for (let o of e.sides) {
		let { axis: e, outward: s, span_mm: [d, f] } = o, p = e === 0 ? [
			0,
			-s,
			0
		] : [
			-s,
			0,
			0
		];
		c -= p[0] * (f - d), l -= p[1] * (f - d);
		for (let [e, s] of [
			[n, Object.values(o.faces_mm).flat()],
			[r, o.floor_upturn_overlap_faces_mm],
			[i, o.timber_faces_mm],
			[a, o.unbacked_faces_mm]
		]) for (let n of s) t.face(e, n, p, e.id), u.push(...n);
	}
	let f = [
		0,
		1,
		2
	].map((e) => [Math.min(...u.map((t) => t[e])), Math.max(...u.map((t) => t[e]))]);
	t.target = f.map(([e, t]) => (e + t) / 2), t.yaw = Math.atan2(c, l) + .31, t.pitch = 1.43, t.span = Math.max(1900, Math.hypot(...f.slice(0, 2).map(([e, t]) => t - e)) * 1.4, (f[2][1] - f[2][0]) * 1.42) * t.fitAspect(), t.pan = [0, 0], t.commit(), t.request();
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-floor-finishes]") && ct(), e.target.closest("[data-floor-waterproofing]") && ut(), e.target.closest("[data-wall-vapour]") && ft();
});
var mt = [
	[
		1,
		0,
		0
	],
	[
		0,
		1,
		0
	],
	[
		0,
		0,
		1
	]
];
function ht(e, t) {
	let n = document.createElement("button");
	n.type = "button", n.className = "part-inspect-open", n.textContent = "Осмотреть в 3D", e.after(n), n.onclick = () => hf(["renderer"], () => {
		n.isConnected && gt(t);
	});
}
function gt({ title: e, source: t, sheets: n = [], faces: r, outlines: i, color: a, axes: o = mt, origin: s = [
	0,
	0,
	0
], names: c = [
	"X",
	"Y",
	"Z"
], placement: l, drawingReference: u, drawingNote: f }) {
	let p = (e) => o.map((t) => No(Mo(e, s), t)), m = r.map((e) => e.map(p)), h = o.map(() => [Infinity, -Infinity]);
	for (let e of m) for (let t of e) t.forEach((e, t) => {
		h[t][0] = Math.min(h[t][0], e), h[t][1] = Math.max(h[t][1], e);
	});
	if (!h.every((e) => e.every(Number.isFinite))) {
		wf("Для этой позиции доступна схема на листе.");
		return;
	}
	let g = h.map(([e, t]) => t - e), _ = h.map(([e, t]) => (e + t) / 2), v = Math.max(...g), y = g.indexOf(v), b = Math.max(...g.filter((e, t) => t !== y)), x = v > b * 3, S = u?.dimensions || [], C = {
		support_length: "Длина",
		support_width: "Ширина",
		support_height: "Высота"
	}, w = S.map((e) => C[R.get(e.fact_id).property] + " " + _f(e.fact_id) + " мм"), T = u && !S.length ? "Условный обмер выбранной полки, мм" : "Габариты по модели, мм", E = document.createElement("dialog");
	E.id = "part-inspection", E.setAttribute("aria-labelledby", "part-title"), E.innerHTML = `<header><div><small>${V(t)}</small><h2 id="part-title">${V(e)}</h2>${f ? `<p class="part-reference-note">${V(f)}</p>` : ""}</div><button data-action="close" aria-label="Закрыть осмотр">Закрыть</button></header>
  <div class="part-stage"><canvas tabindex="0" aria-label="Деталь в 3D. Стрелки — вращение, Shift и стрелки — сдвиг, плюс и минус — масштаб"></canvas>
  ${S.length ? "<svg class=\"part-dimension\" aria-hidden=\"true\"><path/><circle r=\"3\"/><circle r=\"3\"/><text text-anchor=\"middle\"></text></svg>" : ""}
  <div class="part-zoom"><button data-action="in" aria-label="Приблизить">+</button><button data-action="out" aria-label="Отдалить">−</button></div></div>
  <footer>${S.length ? `<div class="part-dimension-choices" role="group" aria-label="Размеры по КД-3">${w.map((e, t) => `<button type="button" data-witness="${t}" aria-pressed="${t === 0}">${V(e)}</button>`).join("")}</div>` : ""}
  <p class="part-size" hidden>${T} · ${g.map((e, t) => `<span>${V(c[t])} ${U(e, 2)}</span>`).join(" ")}</p>
  <div class="part-commands">${u ? kf(u.region, "Выноска КД-3") : n.map(([e, t]) => G(e, t)).join("")}<button data-action="home">Деталь целиком</button>${x ? "<button data-action=\"first\">Торец А</button><button data-action=\"last\">Торец Б</button>" : ""}<button data-action="turn">С другой стороны</button><button data-action="sizes" aria-pressed="false">${u ? "Обмер модели" : "Размеры"}</button>${l ? "<button data-action=\"place\">Место установки</button>" : ""}</div>
  <small class="part-help"></small></footer>`, document.body.append(E), E.showModal();
	let D = E.querySelector("canvas"), O;
	E.addEventListener("close", () => {
		O?.dispose(), E.remove();
	}, { once: !0 });
	let ee = () => E.close();
	E.querySelector("[data-action=close]").onclick = ee;
	try {
		O = new d(D);
		let e = O.addLayer("part", a || [
			.72,
			.6,
			.42
		]);
		for (let t of m) O.face(e, t), i?.length || O.polyline(e, t, !0);
		if (i) for (let t of i) O.polyline(e, t.map(p));
		let t = O.addLayer("dimensions", [
			.65,
			.3,
			.14
		], { visible: !1 }), n = h.map(([e]) => e);
		for (let e = 0; e < 3; e++) {
			let r = [...n];
			r[e] += g[e], O.line(t, n, r);
		}
		O.commit();
		let r = E.querySelector(".part-dimension"), o = E.querySelectorAll("[data-witness]"), s = 0;
		if (r) {
			for (let e of o) e.onclick = () => {
				s = Number(e.dataset.witness);
				for (let t of o) t.setAttribute("aria-pressed", String(t === e));
				t.visible && E.querySelector("[data-action=sizes]").click(), O.request();
			};
			let e = r.querySelectorAll("circle"), n = r.querySelector("text");
			O.onStats = () => {
				if (!D.clientWidth || t.visible) return;
				let [i, a] = S[s].ends_mm.map((e) => O.project(p(e))), o = a[0] - i[0], c = a[1] - i[1], l = Math.hypot(o, c), u = O.project(_), d = c * (u[0] - i[0]) - o * (u[1] - i[1]) >= 0 ? 1 : -1, f = l > .01 ? -c / l * 20 * d : 0, m = l > .01 ? o / l * 20 * d : -20;
				r.querySelector("path").setAttribute("d", `M${i[0]} ${i[1]} l${f} ${m} l${o} ${c} l${-f} ${-m}`), [i, a].forEach((t, n) => {
					e[n].setAttribute("cx", t[0]), e[n].setAttribute("cy", t[1]);
				}), n.textContent = _f(S[s].fact_id) + " мм", n.setAttribute("x", Math.max(26, Math.min(D.clientWidth - 26, (i[0] + a[0]) / 2 + f))), n.setAttribute("y", Math.max(16, Math.min(D.clientHeight - 5, (i[1] + a[1]) / 2 + m - 5))), n.style.display = [i, a].every((e) => e[0] < 0 || e[0] > D.clientWidth || e[1] < 0 || e[1] > D.clientHeight) ? "none" : "";
			};
		}
		let c = .38, u = 1.12, f = Math.abs(Math.cos(c)) * g[0] + Math.abs(Math.sin(c)) * g[1], x = Math.sin(c) * Math.cos(u) * g[0] + Math.cos(c) * Math.cos(u) * g[1] + Math.sin(u) * g[2];
		O.viewWidthRatio = f / Math.max(x, .01), O.minSpan = Math.max(.1, Math.min(b, v) / 30), O.homeView = {
			target: _,
			yaw: c,
			pitch: u,
			span: Math.max(x, 1) * 1.18
		}, O.home();
		function C(e) {
			let t = h[y][e], n = [];
			for (let e of m) for (let r of e) Math.abs(r[y] - t) <= b * .5 && n.push(r);
			O.target = _.map((e, r) => r === y ? t : n.reduce((e, t) => e + t[r], 0) / n.length), O.span = Math.max(b * 2.7, v * .035) * Math.max(1, D.clientHeight / D.clientWidth), O.pan = [0, 0], O.request();
		}
		let w = {
			home: () => O.home(),
			first: () => C(0),
			last: () => C(1),
			in: () => O.zoom(.72),
			out: () => O.zoom(1 / .72),
			turn: () => {
				O.yaw += Math.PI, O.request();
			},
			sizes: (e) => {
				let n = E.querySelector(".part-size");
				n.hidden = !n.hidden, t.visible = !n.hidden, O.request(), r && (r.style.display = n.hidden ? "" : "none");
				for (let e of o) e.setAttribute("aria-pressed", String(n.hidden && Number(e.dataset.witness) === s));
				e.setAttribute("aria-pressed", String(!n.hidden));
			},
			place: () => {
				ee(), l();
			}
		};
		for (let e of E.querySelectorAll("[data-action]")) {
			let t = w[e.dataset.action];
			t && (e.onclick = () => t(e));
		}
		E.querySelector(".part-help").textContent = matchMedia("(pointer: coarse)").matches ? "Одним пальцем вращайте деталь, двумя — приближайте и сдвигайте." : "Тяните мышью для вращения. Shift — сдвиг, колесо — масштаб у курсора.", D.focus({ preventScroll: !0 });
	} catch (e) {
		ee(), wf(e.message);
	}
}
function _t() {
	B("construction-inspector") && (B("construction-inspector").open = !1), B("construction-controls") && (B("construction-controls").open = matchMedia("(min-width: 960px)").matches), B("viewport").scrollIntoView({ block: "center" });
}
var vt = null, yt = null, bt = {
	wood: {
		label: "Древесина",
		color: [
			.69,
			.62,
			.4
		]
	},
	metal: {
		label: "Металл / оклад",
		color: [
			.37,
			.46,
			.48
		]
	},
	grout: {
		label: "Инъекционный состав",
		color: [
			.71,
			.47,
			.29
		]
	},
	cover: {
		label: "OSB / обрешётка",
		color: [
			.75,
			.76,
			.55
		]
	},
	concrete: {
		label: "Бетон / кладка",
		color: [
			.63,
			.68,
			.61
		]
	},
	membrane: {
		label: "Изоляционные плёнки",
		color: [
			.28,
			.38,
			.35
		]
	},
	insulation: {
		label: "Утепление",
		color: [
			.78,
			.7,
			.43
		]
	},
	finish: {
		label: "Покрытие / подшивка",
		color: [
			.42,
			.51,
			.43
		]
	},
	glass: {
		label: "Стекло · схема",
		color: [
			.39,
			.63,
			.67
		]
	}
};
function xt(e) {
	return e.id === "garage-valley-pivot-eave" ? "Ендова поз. 4 · поворотное седло (вариант)" : e.title;
}
function St() {
	vt?.dispose(), vt = null, yt = null;
}
function Ct(e, t, n) {
	e === "ok11-frame" && !n && !t && (n = "current-fit");
	let r = [
		"renderer",
		"facts",
		"roof-index",
		"roof-detail-" + e
	];
	return e === "ok11-frame" && n === "current-fit" && r.push(...np("frame")), z(r, () => Et(e, t, n));
}
function wt(e, t = I.roof_frame.window17_rafter) {
	let n = fl().find((e) => e.location.room_id === "17"), r = Ha().find((e) => e.window_id === n.id), i = fa("diagonal-2"), a = e.components.find((e) => e.id === "rafter-ok11-head-trial"), o = [
		r,
		i,
		...["rafter-77", "rafter-78"].map(fa)
	].map((e) => {
		let t = Na(e).map((e) => e.faces);
		return Tt(e.id, e.label, t, e.a_mm, xa(ya(e)[0]));
	}), s = t?.fitted_envelope_faces_mm ?? a.solids;
	if (!t) for (let e of o.slice(0, 2)) for (let t of e.solids) {
		let n = Io(e.id, "", t);
		s = s.flatMap((e) => Ta(e, n));
	}
	return o.unshift(Tt(a.id, a.label, s, a.dimensions.origin_mm, a.dimensions.axes)), {
		...e,
		components: o,
		membrane_patch_mm: null,
		default_part: a.id,
		notes: ["Короткое стропило подрезано по верхней поперечине и диагонали № 2 действующей сборки. Поперечина примыкает торцами к стропилам № 77 и 78. Крепление поперечины, опирание стропила и удержание от отрыва требуют расчёта."]
	};
}
function Tt(e, t, n, r, i) {
	let a = n.flat(2);
	return {
		id: e,
		label: t,
		group: "wood",
		kind: "solid_faces",
		solids: n,
		dimensions: {
			origin_mm: r,
			axes: i,
			extents_mm: i.map((e) => {
				let t = a.map((t) => No(Mo(t, r), e));
				return [Math.min(...t), Math.max(...t)];
			})
		}
	};
}
function Et(e, t, n) {
	let r = I.roof_details?.find((t) => t.id === e), i = I.roof_nodes.find((t) => t.id === e);
	if (!r) return;
	let a = e === "ok11-frame" && n === "current-fit", o = a ? wt(r) : r, s = ["checked_geometric_trial_with_open_fastening", "checked_geometric_trial_with_derived_seat_level"].includes(o.status), c = o.components.some((e) => e.rebar), l = o.context_controls ? `<label class="control"><input type="checkbox" id="roof-detail-context" ${o.context_visible === !1 ? "" : "checked"}> ${V(o.context_label || "Плита и перегородка")}</label>${c ? "<label class=\"control\"><input type=\"checkbox\" id=\"roof-detail-rebar\"> Арматура</label>" : ""}` : "", u = o.cover_controls ? "<label class=\"control\"><input type=\"checkbox\" id=\"roof-detail-cover\" checked> Обрешётка и мембрана</label>" : "", f = o.cover_controls ? j.style || "solid" : null, p = f ? `<div class="roof-render-styles" role="group" aria-label="Стиль отображения">${Object.entries(aa).map(([e, t]) => `<button type="button" data-roof-detail-style="${e}" aria-pressed="${e === f}">${t}</button>`).join("")}</div>` : "", m = (e) => e.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join(""), h = c ? m(o.components.filter((e) => !e.rebar)) + `<optgroup label="Арматура плиты">${m(o.components.filter((e) => e.rebar))}</optgroup>` : m(o.components), g = o.additional_source_sheets ?? (s && i ? [{
		source_id: "house_1",
		pdf_page: 9,
		label: "АР-8 · расположение окна"
	}] : []), _ = e === "ok11-frame" ? `<button data-roof-detail="ok11-frame" data-roof-detail-variant="${a ? "archive" : "current-fit"}">${a ? "Архивная примерка" : "Подрезка по действующему каркасу КД-2"}</button>` : o.id === "vk2-full-installation" ? "<button data-vk2-support-takeoff>Ведомость двух опор</button><button data-roof-lvl-stock>Обмер цельных ЛВЛ</button>" : ["vk2-ridge-clevis", "vk2-eave-hold-down"].includes(o.id) ? "<button data-vk2-support-takeoff>Ведомость двух опор</button>" : o.id === "rafter-89-lvl" ? "<button data-roof-lvl-stock>Обмер цельных ЛВЛ</button>" : o.id === "garage-rafter-47-valley" ? "<button data-rafter47-hanger-takeoff>Ведомость подвеса</button>" : o.id === "garage-valley-upper" ? "<button data-garage-upper-shoe-takeoff>Ведомость верхнего башмака</button>" : o.id === "garage-valley-pivot-eave" ? "<button data-garage-pivot-takeoff>Ведомость поворотной опоры</button>" : o.id === "mauerlat-12-steel-support" ? "<button data-garage-west-rail-takeoff>Ведомость западной балки</button>" : ["mauerlat-5-steel-support", "mauerlat-7-steel-support"].includes(o.id) ? `<button data-bay-steel-takeoff="${V(o.fit.source_member.id)}">Ведомость стальной опоры</button>` : o.id === "south-fronton-hold-down" ? "<button data-ok8-hold-down-takeoff>Ведомость крепления над ОК-8</button>" : o.id === "east-bay-valley-upper" ? "<button data-east-bay-shoe-takeoff>Ведомость башмака</button>" : o.id === "east-purlin10-screws" ? "<button data-purlin10-screws>Раскладка и количество винтов</button>" : o.id === "east-post14-base" ? "<button data-post14-takeoff>Ведомость крепежа стойки № 14</button>" : o.related_roof_detail ? `<button data-roof-detail="${V(o.related_roof_detail.id)}">${V(o.related_roof_detail.label)}</button>` : "", v = e === "north-dormer-transfer" || e === "east-post14-head" ? "Архивная примерка" : s ? "Примерка" : o.source_id === "house_1" ? "Рекомендательный узел" : "Локальные размеры · без карты запилов", y = e === "north-dormer-transfer" ? "В действующей модели прогон № 11 опирается на деревянную стойку № 14 по КД-2." : e === "east-post14-head" ? "В действующей модели восточная стойка № 14 имеет полную длину по КД-4. Её посадка на стыке с прогоном № 10 остаётся открытой." : "", b = `<div class="viewport roof-detail-viewport"><canvas id="roof-detail-canvas" tabindex="0" aria-label="Пространственный фрагмент узла ${V(xt(o))}"></canvas><div class="viewport-top"><span class="status amber">${v}</span></div><div class="view-tools"><button id="roof-detail-iso">3D</button><button id="roof-detail-front">${l ? "Спереди" : "Сечение"}</button><button id="roof-detail-top">Сверху</button><button id="roof-detail-zoom-in">+</button><button id="roof-detail-zoom-out">−</button></div><div class="scene-help">ЛКМ — вращение · Shift — сдвиг · колесо — масштаб</div></div>`, x = "<div id=\"roof-detail-inspector\" class=\"card\"></div>";
	K((xf(o.source_id, o.pdf_page)?.sheet || "АР") + " / ЛОКАЛЬНЫЙ ФРАГМЕНТ", xt(o), `${y ? `<p class="callout">${y}</p>` : ""}${I.roof_detail_revisions?.[e] && !a ? "<p class=\"callout\">Локальная примерка FreeCAD на привязках до переноса коньков по КД-2. Монтажные посадки сверяются по действующей сборке.</p>" : ""}<div class="callout">${s ? V(o.notes[0]) : `<b>Размерные сечения + условные длины фрагмента</b>${o.notes.map(V).join("<br>")} Расход материала и рабочие длины заготовок по этому фрагменту не определяются.`}</div>${o.additional_input_fact_ids ? `<div class="card"><h3>Независимые размеры исходного узла</h3>${o.additional_input_fact_ids.map((e) => W(e, R.get(e)?.label + " · " + R.get(e)?.value)).join("<br>")}</div>` : ""}
 <div class="roof-detail-controls${l || u ? " roof-detail-compact" : ""} detail-fields">${p}<label>Деталь<select id="roof-detail-part"><option value="all">Все детали узла</option>${h}</select></label><label class="control"><input type="checkbox" id="roof-detail-isolate"> Только выбранная деталь</label>${l}${u}${o.membrane_patch_mm ? "<label class=\"control\"><input type=\"checkbox\" id=\"roof-detail-membrane\"> Мембрана</label>" : ""}${o.variants ? `<label>${V(o.variant_label || "Вариант узла")}<select id="roof-detail-variant">${o.variants.map((e) => `<option value="${e.id}">${V(e.label)}</option>`).join("")}</select></label>` : ""}</div>
 ${e === "eave" ? "<div id=\"roof-drawing-reference\" class=\"roof-drawing-reference\" aria-live=\"polite\" hidden></div>" : ""}
 ${s ? `<div class="roof-detail-workspace">${b}${x}</div>` : `${b}
 <div class="roof-detail-layers">${Object.entries(bt).filter(([e]) => e !== "grout" || o.components.some((t) => t.group === e)).map(([e, t]) => `<label>${t.label}<input data-roof-opacity="${e}" type="range" min="0" max="100" value="${e === "cover" ? 50 : e === "concrete" ? 40 : 100}" aria-label="Непрозрачность: ${t.label}"></label>`).join("")}</div><label class="control">Разнести материалы для просмотра <input id="roof-detail-explode" type="range" min="0" max="180" value="0" step="10"></label>${x}`}
 <div class="buttons-row"><span id="roof-detail-stat" class="tiny muted"></span>${_}${G(o.source_id, o.pdf_page, "Открыть " + xf(o.source_id, o.pdf_page).sheet)}${g.map((e) => G(e.source_id, e.pdf_page, e.label)).join("")}</div>
 ${i ? `<h3 class="space-before-group">${s ? "Ряды стропил на КД-2" : "Исходный узел рядом с моделью"}</h3><img src="${ff.crops[e]}" alt="${V(i.title)}">${Lf(e)}${Df(o.source_id, o.pdf_page)}` : ""}`);
	let S = o.components.some((e) => e.id === t) ? t : o.default_part || "all", C = o.variants?.find((e) => e.id === n)?.id ?? o.variants?.[0]?.id ?? null;
	yt = {
		detail: o,
		part: S,
		measured: s,
		style: f,
		variant: C,
		opacities: Object.fromEntries(Object.keys(bt).map((e) => [e, s ? e === "membrane" ? .55 : 1 : e === "cover" ? .5 : e === "concrete" ? .4 : 1]))
	}, B("roof-detail-part").value = S;
	let w = (e) => {
		yt.part = e, B("roof-detail-part").value = e, s && (B("roof-detail-isolate").checked || o.focus_parts) && Ot(), kt();
	};
	try {
		vt = new d(B("roof-detail-canvas"), (e) => {
			e.startsWith("roof-part:") && w(e.slice(10));
		}, (e) => {
			e.error && B("roof-detail-stat") && (B("roof-detail-stat").textContent = e.error);
		}), Ot(), kt();
	} catch (e) {
		B("roof-detail-inspector").textContent = e.message;
	}
	B("roof-detail-part").onchange = (e) => w(e.target.value), B("roof-detail-isolate").onchange = () => {
		s && Ot(), kt();
	};
	for (let e of [
		"context",
		"rebar",
		"cover",
		"membrane"
	]) B("roof-detail-" + e) && (B("roof-detail-" + e).onchange = kt);
	o.context_view && B("roof-detail-context") && (B("roof-detail-context").onchange = () => {
		Ot(), kt();
	}), document.querySelectorAll("[data-roof-detail-style]").forEach((e) => e.onclick = () => {
		yt.style = e.dataset.roofDetailStyle, Dt();
	}), B("roof-detail-variant") && (B("roof-detail-variant").value = C, B("roof-detail-variant").onchange = (e) => {
		yt.variant = e.target.value, kt();
	}), document.querySelectorAll("[data-roof-opacity]").forEach((e) => e.oninput = () => {
		yt.opacities[e.dataset.roofOpacity] = e.value / 100;
		for (let e of vt.layers.values()) e.opacity = yt.opacities[e.materialGroup];
		vt.request();
	}), B("roof-detail-explode") && (B("roof-detail-explode").oninput = (e) => {
		vt.explode = +e.target.value, vt.request();
	}), B("roof-detail-iso").onclick = () => {
		s ? Ot() : (vt.yaw = o.view.yaw, vt.pitch = o.view.pitch), vt.request();
	}, B("roof-detail-front").onclick = () => {
		vt.yaw = 0, vt.pitch = Math.PI / 2, vt.request();
	}, B("roof-detail-top").onclick = () => {
		vt.yaw = 0, vt.pitch = 1e-5, vt.request();
	};
	for (let [e, t] of [["in", .8], ["out", 1.25]]) B("roof-detail-zoom-" + e).onclick = () => {
		vt.span *= t, vt.request();
	};
}
function Dt() {
	let e = yt?.style, t = vt;
	if (e && t) {
		for (let n of t.layers.values()) ca(n, e, n.id.endsWith("-selected"));
		for (let t of document.querySelectorAll("[data-roof-detail-style]")) t.setAttribute("aria-pressed", String(t.dataset.roofDetailStyle === e));
		t.request();
	}
}
function Ot() {
	let e = vt, t = yt, n = t.detail, r = B("roof-detail-isolate").checked || n.focus_parts?.includes(t.part), i = t.measured && r && n.components.find((e) => e.id === t.part), a = B("roof-detail-context")?.checked && n.context_view || n.view;
	if (e.target = [...a.target_mm], e.span = a.span_mm * e.fitAspect(), e.pan = [0, 0], i) {
		let t = i.cad_mesh?.vertices_mm ?? i.solids.flat(2), n = [
			0,
			1,
			2
		].map((e) => [Math.min(...t.map((t) => t[e])), Math.max(...t.map((t) => t[e]))]);
		e.target = n.map(([e, t]) => (e + t) / 2), e.span = Math.max(500, Math.hypot(...n.map(([e, t]) => t - e)) * 1.25) * e.fitAspect();
	}
	e.yaw = a.yaw, e.pitch = a.pitch;
}
function kt() {
	if (!vt || !yt) return;
	let e = vt, t = yt, n = t.detail;
	e.clear();
	let r = /* @__PURE__ */ new Map(), i = (n, i, a = !1) => {
		let o = a && !i, s = n + (i ? "-selected" : o ? "-context" : "");
		if (r.has(s)) return r.get(s);
		let c = bt[n], l = e.addLayer(s, i ? [
			.81,
			.48,
			.23
		] : c.color, {
			opacity: o ? .18 : t.opacities[n],
			showEdges: !o,
			order: Object.keys(bt).indexOf(n),
			materialGroup: n,
			explodeOrder: {
				concrete: -2,
				membrane: -1,
				wood: 0,
				metal: 1,
				grout: 1,
				cover: 2,
				insulation: -1,
				finish: 3,
				glass: 1
			}[n]
		});
		return r.set(s, l), l;
	}, a = B("roof-detail-isolate").checked && t.part !== "all", o = B("roof-detail-membrane"), s = B("roof-detail-context"), c = B("roof-detail-rebar"), l = B("roof-detail-cover");
	if (s && (s.disabled = a), c && (c.disabled = a), l && (l.disabled = a), o && (o.disabled = a, o.checked && !a)) {
		let t = i("membrane", !1);
		e.face(t, n.membrane_patch_mm), e.polyline(t, n.membrane_patch_mm, !0);
	}
	for (let r of n.components) {
		let n = {
			...r,
			...r.variant_geometry?.[t.variant]
		}, o = t.part === n.id;
		if (n.covered && !l?.checked && !a || !o && (a || n.context && !s?.checked || n.rebar && !c?.checked)) continue;
		let u = i(n.group, o, n.context), f = "roof-part:" + n.id, p = u.vertices.length;
		if (n.kind === "box") e.box(u, ...n.bounds_mm, f);
		else if (n.kind === "prism") e.prism(u, n.polygon_mm, n.z0_mm, n.z1_mm, f);
		else if (n.kind === "rod_path") e.rod(u, n.points_mm, n.radius_mm, f);
		else if (n.kind === "beam") e.beam(u, n.a_mm, n.b_mm, n.width_mm, n.height_mm, f, n.width_axis || null);
		else if (n.kind === "cad_mesh") Ia(e, u, n.cad_mesh, f);
		else if (n.kind === "solid_faces") for (let t of n.solids) for (let n of t) e.face(u, n, null, f), e.polyline(u, n, !0);
		else if (n.kind === "xz_profile") {
			let t = n.profile_xz_mm, [r, i] = n.y_bounds_mm, a = (e, t) => e.map(([e, n]) => [
				e,
				t,
				n
			]), o = (n.holes_xz_mm ?? []).map(([e, t, n]) => Array.from({ length: 24 }, (r, i) => {
				let a = 2 * Math.PI * i / 24;
				return [e + n * Math.cos(a), t + n * Math.sin(a)];
			})), s = d.triangulate(t).map((e) => e.map((e) => t[e])), c = o.reduce((e, t) => e.flatMap((e) => M.subtract(e, t)), s);
			for (let t of c) e.face(u, a(t, r), [
				0,
				-1,
				0
			], f), e.face(u, a([...t].reverse(), i), [
				0,
				1,
				0
			], f);
			for (let n of [t, ...o.map((e) => [...e].reverse())]) {
				let t = a(n, r), o = a(n, i);
				t.forEach((n, r) => {
					let i = (r + 1) % t.length;
					e.face(u, [
						n,
						o[r],
						o[i],
						t[i]
					], null, f);
				}), e.polyline(u, t, !0), e.polyline(u, o, !0);
			}
		} else if (n.kind === "rod") e.tube(u, n.a_mm, n.b_mm, n.radius_mm, 10, f);
		else if (n.kind === "axis") {
			e.line(u, n.a_mm, n.b_mm, f);
			for (let [t, r, i] of [n.a_mm, n.b_mm]) {
				let a = 12 * Math.sign(r), o = n.diameter_mm / 2;
				e.line(u, [
					t,
					r,
					i
				], [
					t,
					r + a,
					i
				], f);
				let s = Array.from({ length: 20 }, (e, n) => {
					let s = n * Math.PI / 10;
					return [
						t + o * Math.cos(s),
						r + a,
						i + o * Math.sin(s)
					];
				});
				e.polyline(u, s, !0);
			}
		} else n.kind === "plane" && (e.face(u, n.points_mm, null, f), e.polyline(u, n.points_mm, !0));
		if (t.style && !o) {
			u.faceTints ??= [];
			let e = sa(n.id);
			for (let t = p; t < u.vertices.length; t += 6) u.faceTints.push(...e);
		}
	}
	if (!t.measured && !t.fitted) {
		let n = [
			Infinity,
			Infinity,
			Infinity
		], r = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let t of e.layers.values()) for (let e = 0; e < t.vertices.length; e += 6) for (let i = 0; i < 3; i++) {
			let a = t.vertices[e + i] * 1e3;
			n[i] = Math.min(n[i], a), r[i] = Math.max(r[i], a);
		}
		n.every(Number.isFinite) && (e.target = n.map((e, t) => (e + r[t]) / 2), e.span = Math.hypot(...r.map((e, t) => e - n[t])) * 1.1), t.fitted = !0;
	}
	e.commit(), Dt(), e.request();
	let u = n.components.find((e) => e.id === t.part), f = u && {
		...u,
		...u.variant_geometry?.[t.variant]
	}, p = f?.drawing_reference, m = p?.dimensions ? `По КД-3 · сечение ${_f("roof.eave.support_width")} × ${_f("roof.eave.support_height")} мм, длина ${_f("roof.eave.support_length")} мм.` : p ? f.note : "", h = B("roof-drawing-reference");
	h && (h.hidden = !p, h.innerHTML = p ? `<div><strong>${V(f.label)}</strong><p>${V(m)}</p></div>${kf(p.region, "Выноска КД-3")}` : "", e.canvas.parentElement.querySelector(".viewport-top .status").textContent = p ? p.dimensions ? "Брусок · сечение и длина по КД-3" : "Полка · условная геометрия" : "Локальные размеры · без карты запилов");
	let g = () => {
		p && (B("roof-detail-explode").value = 0, e.explode = 0), B("roof-detail-isolate").checked && (B("roof-detail-isolate").checked = !1, kt());
		let t = n.view;
		if (e.target = [...t.target_mm], e.span = t.span_mm * e.fitAspect(), e.pan = [0, 0], e.yaw = t.yaw, e.pitch = t.pitch, p) {
			let t = e.hitTargets.filter((e) => e.id === "roof-part:" + f.id).flatMap((e) => e.points), n = [
				0,
				1,
				2
			].map((e) => t.map((t) => t[e]));
			e.target = n.map((e) => (Math.min(...e) + Math.max(...e)) / 2);
			let r = e.target[1] < 0;
			e.yaw = r ? 2.2 : -2.2, e.pitch = r && !f.id.startsWith("angle-h") ? 1.66 : 1.5, e.span = (p.dimensions ? 640 : 285) * e.fitAspect();
		}
		e.request(), e.canvas.scrollIntoView({ block: "center" });
	};
	if (t.measured) {
		let e = B("roof-detail-inspector");
		if (!f) {
			e.innerHTML = "<p>Выберите деталь в списке или в 3D.</p>";
			return;
		}
		let { axes: t, origin_mm: r, extents_mm: i, length_label: a = "Длина", width_label: o = "Ширина", height_label: s = "Высота" } = f.dimensions, c = i.map(([e, t]) => U(t - e, 2));
		e.innerHTML = `<h3>${V(f.label)}</h3><figure class="frame-piece-card">
   <canvas id="roof-detail-piece-preview" width="480" height="264" aria-label="Эскиз детали с размерами"></canvas>
   <figcaption><dl>${[
			a,
			o,
			s
		].map((e, t) => `<div><dt>${V(e)}</dt><dd>${c[t]} <small>мм</small></dd></div>`).join("")}</dl></figcaption>
   </figure>${f.note ? `<p class="tiny">${V(f.note)}</p>` : ""}`;
		let l = f.cad_mesh ? Fa(f.cad_mesh) : f.solids.flat();
		Xa(B("roof-detail-piece-preview"), l, t, r, i, [
			a[0],
			o[0],
			s[0]
		], f.cad_mesh?.outlines_mm), ht(B("roof-detail-piece-preview"), {
			title: f.label,
			sheets: [[n.source_id, n.pdf_page]],
			source: "Локальная примерка · " + xt(n),
			faces: l,
			axes: t,
			origin: r,
			names: [
				a,
				o,
				s
			],
			outlines: f.cad_mesh?.outlines_mm,
			color: bt[f.group].color,
			placement: g
		});
	} else if (B("roof-detail-inspector").innerHTML = f ? `<div class="eyebrow">ВЫБРАННАЯ ДЕТАЛЬ</div><h3>${V(f.label)}</h3><p>${V(f.note || "Сечение — по указанным фактам; длина и локальное положение — по условным параметрам фрагмента.")}</p>${f.input_fact_ids.map((e) => W(e, R.get(e)?.label + " · " + R.get(e)?.value + " " + vf(R.get(e)?.unit))).join("<br>")}` : `<h3>Осмотр узла</h3><p>Поверните узел, измените прозрачность материалов и выберите деталь. Сечения и известный крепёж связаны с исходными записями. Условные длины, контактные запилы и расстановка неопределённого крепежа перечислены отдельно.</p>${n.derived_angles ? `<div class="formula">Уклон демонстрационной диагонали = atan(tan(38°)/√2) ≈ ${U(n.derived_angles.hip_pitch_deg, 6)}°</div>` : ""}`, f) {
		let t = e.hitTargets.filter((e) => e.id === "roof-part:" + f.id).map((e) => e.points), r = B("roof-detail-inspector").querySelector("h3"), i;
		if (p?.dimensions) {
			let [e, t] = f.y_bounds_mm.map((e) => f.profile_xz_mm.map(([t, n]) => [
				t,
				e,
				n
			]));
			i = [
				[...e, e[0]],
				[...t, t[0]],
				...e.map((e, n) => [e, t[n]])
			];
		}
		t.length ? ht(r, {
			title: f.label,
			sheets: [[n.source_id, n.pdf_page]],
			source: p ? "КД-3 · сечение 1–1(2)" : "Условный фрагмент · " + xt(n),
			drawingReference: p,
			drawingNote: m,
			faces: t,
			outlines: i,
			color: bt[f.group].color,
			placement: g
		}) : r.insertAdjacentHTML("afterend", "<p>Доступна осевая схема. Объёмная форма изделия не задана.</p>");
	}
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-roof-detail]");
	t && Ct(t.dataset.roofDetail, t.dataset.roofDetailPart, t.dataset.roofDetailVariant);
});
function At(e) {
	let [t, n, r, i] = e, a = t[2] - i[2], o = n[2] - r[2], s = (e, t, n, r) => e[2] - r[2] + t[2] - n[2] >= 0 ? [
		e,
		t,
		n,
		r
	] : [
		r,
		n,
		t,
		e
	];
	if (Math.min(a, o) < -1e-6 && Math.max(a, o) > 1e-6) {
		let e = a / (a - o), c = t.map((t, r) => t + (n[r] - t) * e);
		return [s(t, c, c, i), s(c, n, r, c)];
	}
	return [s(t, n, r, i)];
}
function jt() {
	return I.floor2.attic_lining.normal_depth_mm;
}
function Mt() {
	return ff.roof_envelope?.packet_mm ?? I.roof_frame.known_packet_above_rafter_mm;
}
function Nt() {
	return ff.roof_envelope?.wall_outline_mm ?? I.roof_frame.wall_outline_mm;
}
function Pt() {
	return (ff.roof_envelope?.shaft_openings_mm ?? Object.values(I.roof_frame.shaft_clearances).map((e) => e.keepout_bounds_mm)).map(Fo);
}
function Ft(e, t) {
	let [n, r] = e.cell.plane, i = t / Math.hypot(n, r, 1);
	return e.polygon.map(([e, t, a]) => [
		e + n * i,
		t + r * i,
		a - i
	]);
}
function It() {
	let e = [], t = Nt(), n = d.triangulate(t).map((e) => e.map((e) => t[e])), r = jt(), i = Pt();
	for (let t of fl()) {
		let [n, a] = t.cell.plane, o = Math.hypot(n, a, 1), s = Mt() + H("timber.1.height"), c = (r - s) * o, l = Ft(t, s), u = l.map(([e, t, r], i) => i < 2 ? [
			e + n * c / (n * n + a * a),
			t + a * c / (n * n + a * a),
			r
		] : [
			e,
			t,
			r - c
		]);
		i.push(u.map((e) => e.slice(0, 2)));
		for (let [n, r] of [[t.polygon, l], [l, u]]) for (let i = 0; i < 4; i++) {
			let a = (i + 1) % 4;
			e.push({
				kind: "window_return",
				points: [
					n[i],
					n[a],
					r[a],
					r[i]
				],
				normal: null,
				id: "reveal:" + t.id
			});
		}
	}
	let a = I.floor2.attic_lining, o = I.floor2.timber_lining_cuts_mm ?? I.floor2.west_plate_wall_heads.map((e) => e.beam_bounds_mm);
	for (let t of a.panels) {
		let [r, a, s] = t.plane, c = ([e, t, n, i, o, c], l = [
			0,
			0,
			c
		]) => M.clip(M.clip(Fo([
			e,
			t,
			i,
			o
		]), [
			r,
			a,
			s - n
		]), [
			l[0] - r,
			l[1] - a,
			l[2] - s
		]), l = [...o.map((e) => c(e)), ...(I.floor2.sloped_lining_cuts || []).map(({ bounds_mm: e, top_plane: t }) => c(e, t))].filter((e) => M.area(e) > .001);
		for (let o of n) {
			let n = vl(t.polygon_mm, o);
			if (n.length < 3 || M.area(n) < .01) continue;
			let s = [n];
			for (let e of [...i, ...l]) s = s.flatMap((t) => M.subtract(t, e));
			for (let n of s) e.push({
				kind: "slope",
				points: n.map((e) => [...e, M.z(t.plane, e)]),
				normal: [
					r,
					a,
					-1
				],
				id: "ceiling:" + t.id
			});
		}
	}
	for (let t of a.side_cheeks) for (let r of At(t.polygon_mm)) for (let i of n) {
		let n = vl(r, i);
		n.length >= 3 && e.push({
			kind: "cheek",
			points: n,
			normal: null,
			id: "ceiling:" + t.upper_cell_id
		});
	}
	return e;
}
function Lt(e) {
	let t = X(e, "atticLining", {
		dependsOn: "roof",
		explodeOrder: 4,
		showEdges: !1
	});
	for (let { points: n, normal: r, id: i } of It()) e.face(t, n, r, i);
}
function Rt(e, t, n) {
	let r = I.roof_geometry, i = X(e, "roofReturns", {
		visible: !1,
		opacity: .3,
		order: 16,
		explodeOrder: 4,
		depthBias: 2,
		showEdges: !1
	});
	J === "house" && Lt(e), t.undersideColor = [
		.82,
		.74,
		.61
	];
	let a = (e, t) => [
		e[0],
		e[1],
		e[2] - t
	], o = (n, r, i) => {
		let [o, s] = r, c = Fd(r);
		e.face(t, n, [
			-o,
			-s,
			1
		], i), e.face(t, n.map((e) => a(e, c)).reverse(), [
			o,
			s,
			-1
		], i);
	}, s = (n, r, i, o) => {
		let s = Fd(i);
		e.face(t, [
			n,
			r,
			a(r, s),
			a(n, s)
		], null, o);
	}, c = pl();
	for (let e of r.cells) for (let t of ml(e, c)) o(t, e.plane, "roofcell:" + e.id);
	let l = r.eave_junctions;
	for (let e of l.under_eaves) {
		for (let t of ml(e, c)) o(t, e.plane, "roof:geometry");
		for (let t of e.rafter_cuts || []) for (let [n, r] of t.rim_segments_mm) s(n, r, e.plane, "roof:geometry");
	}
	if (J === "roof") {
		let t = e.addLayer("roofWool", [
			.84,
			.68,
			.27
		], {
			visible: !1,
			order: 21,
			explodeOrder: 4,
			showEdges: !1
		});
		Y.roofWool = ["Минеральная вата 200 мм · обмер", t.color];
		let n = r.skin_takeoff.insulation.mesh;
		for (let r of n.pieces) for (let i of r.faces) e.face(t, i.map((e) => n.vertices_mm[e]), null, "roof:wool");
		let i = e.addLayer("roofMembrane", [
			.27,
			.63,
			.72
		], {
			visible: !1,
			order: 20,
			showEdges: !1
		}), a = e.addLayer("roofUpperDripBond", [
			.79,
			.38,
			.12
		], {
			visible: !1,
			order: 21,
			showEdges: !1
		}), o = e.addLayer("roofLowerDripBond", [
			.88,
			.12,
			.32
		], {
			visible: !1,
			order: 21,
			showEdges: !1
		});
		Y.roofMembrane = ["Мембрана EUROTOP N35", i.color], Y.roofUpperDripBond = ["Линии приклейки на наружных карнизах", a.color], Y.roofLowerDripBond = ["Линии приклейки под выступами", o.color];
		let s = r.skin_takeoff.membrane;
		for (let t of s.layers) for (let n of t.patches_mm) e.face(i, n, null, "roof:membrane");
		for (let t of s.eaves) {
			let n = t.source === "under_eave" ? o : a;
			e.tube(n, ...t.bond_mm, 22, 8, "roof:membrane");
		}
		let c = r.skin_takeoff.vapour, l = e.addLayer("roofVapour", [
			.6,
			.56,
			.81
		], {
			visible: !1,
			order: 20,
			showEdges: !1
		}), u = e.addLayer("roofVapourInterruptions", [
			.83,
			.27,
			.15
		], {
			visible: !1,
			order: 21,
			depthBias: 2,
			showEdges: !1
		}), d = e.addLayer("roofVapourEdges", [
			.2,
			.44,
			.37
		], {
			visible: !1,
			order: 22,
			showEdges: !1
		}), f = e.addLayer("roofVapourCheeks", [
			.32,
			.6,
			.72
		], {
			visible: !1,
			order: 21,
			showEdges: !1
		});
		Y.roofVapour = ["Пароизоляция FAKRO E-TOP 190", l.color], Y.roofVapourInterruptions = ["Детали, пересекающие плоскости пароизоляции", u.color], Y.roofVapourEdges = ["Границы пароизоляции у стен и проходок", d.color], Y.roofVapourCheeks = ["Пробные боковины на перепадах скатов", f.color];
		for (let t of c.rows) {
			for (let n of t.patches_mm) e.face(l, n, null, "roof:vapour");
			for (let n of t.obstructions) e.face(u, n.points_mm, null, "roof:vapour");
		}
		for (let t of c.cheek_patches_mm) e.face(f, t, null, "roof:vapour");
		for (let t of c.wall_level_jumps) e.tube(f, ...t.ends_mm, 20, 8, "roof:vapour");
		for (let t of c.interfaces) for (let n of t.parts) e.tube(d, ...n.ends_mm, 20, 8, "roof:vapour");
		let p = r.skin_takeoff.soffit, m = e.addLayer("roofFlatSoffit", [
			.78,
			.6,
			.39
		], {
			visible: !1,
			order: 20,
			showEdges: !1
		}), h = e.addLayer("roofRakeSoffit", [
			.28,
			.59,
			.63
		], {
			visible: !1,
			order: 20,
			showEdges: !1
		}), g = e.addLayer("roofRaisedSoffit", [
			.64,
			.52,
			.77
		], {
			visible: !1,
			order: 20,
			showEdges: !1
		}), _ = e.addLayer("roofSoffitOverlap", [
			.86,
			.25,
			.13
		], {
			visible: !1,
			order: 21,
			depthBias: 4,
			showEdges: !1
		});
		Y.roofFlatSoffit = ["Горизонтальная подшивка карнизов", m.color], Y.roofRakeSoffit = ["Наклонный обмер вне фасада", h.color], Y.roofRaisedSoffit = ["Пробная подшивка над нижними скатами", g.color], Y.roofSoffitOverlap = ["Пробная подшивка доходит до нижнего ската", _.color];
		for (let t of p.eaves) for (let n of t.panels) e.face(m, n.polygon_mm, null, "roof:soffit");
		for (let t of p.residual) e.face(h, t.polygon_mm, null, "roof:soffit");
		for (let t of p.raised) {
			e.face(g, t.polygon_mm, null, "roof:soffit");
			let n = t.at_or_below_lower_roof_mm;
			n.length && e.face(_, n, null, "roof:soffit");
		}
		let v = e.addLayer("roofOutletSlots", [
			.12,
			.62,
			.7
		], {
			visible: !1,
			order: 22,
			showEdges: !1
		}), y = e.addLayer("roofOutletShadows", [
			.88,
			.26,
			.14
		], {
			visible: !1,
			order: 23,
			showEdges: !1
		});
		Y.roofOutletSlots = ["Пробные прорези в настиле", v.color], Y.roofOutletShadows = ["Древесина в проекции прорезей", y.color];
		let b = (e, t) => e.map(([e, n, r]) => [
			e,
			n,
			r + t
		]);
		for (let t of r.skin_takeoff.outlets.rows) for (let n of t.segments) for (let t of n.bands) {
			e.face(v, b(t.surface_mm, 4), null, "roof:outlet");
			for (let n of t.obstructed_surface_mm) e.face(y, b(n, 7), null, "roof:outlet");
		}
		let x = e.addLayer("roofDeckConflicts", [
			.88,
			.27,
			.11
		], {
			visible: !1,
			depthBias: 2,
			order: 23,
			explodeOrder: 4
		});
		Y.roofDeckConflicts = ["Пересечения OSB под свесами", x.color];
		for (let t of r.skin_takeoff.osb_overlaps) for (let n of t.parts) M.prism(e, x, n, "roof:deck-conflicts");
	}
	for (let e of fl()) e.polygon.forEach((t, n) => s(t, e.polygon[(n + 1) % e.polygon.length], e.cell.plane, "roofcell:" + e.cell.id));
	let u = r.edges.filter((e) => e.kind === "eave").map((e) => [e.a_mm, e.b_mm]);
	for (let e of r.height_steps) for (let [t, n] of At(e.polygon_mm)) u.push([t, n]);
	for (let [e, t] of u) {
		let n = r.cells.find((n) => [e, t].every((e) => Math.abs(M.z(n.plane, e) - e[2]) < .001));
		n && s(e, t, n.plane, "roofcell:" + n.id);
	}
	let d = X(e, "roofCheeks", {
		visible: n,
		explodeOrder: 4,
		showEdges: !1
	});
	for (let t of l.side_cheeks) for (let n of At(t.polygon_mm)) e.face(d, n, null, "roof:geometry");
	for (let t of l.entry_closure.panels) e.face(d, t.polygon_mm, null, "roof:garage-closure");
	for (let n of r.edges) {
		let r = n.kind === "height_step" ? i : t;
		e.line(r, n.a_mm, n.b_mm);
	}
	for (let t of r.height_steps) for (let n of At(t.polygon_mm)) e.face(i, n, null, "roof:geometry");
	if (n) {
		let t = r.points.find((e) => e.id === "main_ridge_n");
		e.labels.push({
			text: "Конёк +9.390 · АР-8",
			p: [
				+t.x_mm,
				+t.y_mm,
				+t.z_mm + 150
			],
			id: "roof:geometry",
			layer: "roof",
			color: "var(--drawing-ridge-label)"
		});
	}
}
function zt(e = null) {
	let t = I.roof_geometry, n = {
		main: "var(--drawing-roof-main)",
		garage: "var(--drawing-roof-garage)",
		bay: "var(--drawing-roof-bay)",
		dormer_n: "var(--drawing-roof-dormer)",
		dormer_s: "var(--drawing-roof-dormer)"
	};
	return `<svg class="plan-svg" viewBox="-1900 -17700 18000 20000" role="img" aria-label="Восстановленный план скатов АР-8"><g transform="scale(1,-1)">${t.cells.map((t) => `<polygon points="${t.polygon_mm.map((e) => e[0] + "," + e[1]).join(" ")}" fill="${e === t.id ? "var(--drawing-roof-highlight)" : n[t.feature_id]}" stroke="none"><title>${V(t.label)} · ${U(t.surface_area_m2, 4)} м²</title></polygon>`).join("")}${t.edges.map((e) => `<path d="M${e.a_mm[0]},${e.a_mm[1]}L${e.b_mm[0]},${e.b_mm[1]}" stroke="${e.kind === "height_step" ? "var(--drawing-roof-selected-edge)" : "var(--drawing-roof-edge)"}" stroke-width="${e.kind === "eave" ? 35 : 23}" fill="none" ${e.kind === "height_step" ? "stroke-dasharray=\"90 65\"" : ""}/>`).join("")}</g><text x="2500" y="1500" font-size="250" fill="var(--drawing-axis-text)">АР-8 · явный размерный вариант</text></svg>`;
}
function Bt() {
	let e = I.roof_geometry;
	return `<div class="card space-before-card" id="roof-geometry-card"><div class="eyebrow">ПОВЕРХНОСТИ ПО РАЗМЕРАМ АР-8</div><h3>Скаты и размеры кровли</h3><p>Основная часть, гараж, восточный выступ и два слуховых окна собраны по подписанным цепям и отметкам. Стропила и три мансардных окна показаны отдельными слоями с условными монтажными привязками.</p><div class="formula">Проекция: ${U(e.calculations.plan_area_m2, 4)} м²<br>Покрытие с вычетом проходок: ${U(e.skin_takeoff.outer.net_m2, 4)} м²<br>АР-1: ${U(+e.skin_takeoff.project_area.quantity)} м²</div><div class="buttons-row"><button data-roof-takeoff>Ведомость кровельного пирога</button><button data-entry-valley>Примыкание над входом в 3D</button><button data-roof-geometry>План, плоскости и все отклонения ↗</button>${G("house_1", 9, "АР-8 · первоисточник")}</div></div>`;
}
function Vt() {
	let e = I.roof_geometry, t = e.eave_junctions.entry_valley_mm, n = (e, t, n) => `<line x1="${e[0]}" y1="${-e[1]}" x2="${t[0]}" y2="${-t[1]}" ${n}/>`, r = {
		main: "var(--drawing-rain-main)",
		garage: "var(--drawing-rain-garage)",
		dormer_s: "var(--drawing-rain-dormer)"
	};
	return `<figure class="valley-plan"><svg viewBox="2350 -6150 8900 5150" role="img" aria-label="Ендова от конька гаража вниз под свес слухового окна, затем к наружному краю гаражного ската"><defs><marker id="runoff-tip" markerUnits="strokeWidth" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="var(--drawing-runoff)"/></marker></defs>${e.cells.filter((e) => r[e.feature_id]).map((e) => `<polygon fill="${r[e.feature_id]}" points="${e.polygon_mm.map(([e, t]) => e + "," + -t).join(" ")}"/>`).join("")}${e.edges.map((e) => n(e.a_mm, e.b_mm, "stroke=\"var(--drawing-rain-ridge)\" stroke-width=\"14\"")).join("")}${t.slice(1).map((e, r) => n(t[r], e, "stroke=\"var(--drawing-runoff)\" stroke-width=\"52\" " + (r === 1 ? "stroke-dasharray=\"90 65\"" : "marker-end=\"url(#runoff-tip)\""))).join("")}<g fill="var(--drawing-runoff-text)" font-size="230"><text x="2750" y="-2600">Гараж</text><text x="6750" y="-3300">Слуховое окно</text></g></svg><figcaption>Вид сверху. Пунктир проходит под свесом. Стрелки показывают понижение по плоскостям модели.</figcaption></figure>`;
}
function Ht() {
	return $("model", "house", Ut);
}
function Ut() {
	let e = q, t = I.roof_geometry.eave_junctions.entry_valley_mm, n = t[1];
	e.target = [
		n[0],
		n[1],
		n[2] + 450
	], e.span = 10300 * e.fitAspect(), e.pan = [0, 0], e.pitch = .87, e.yaw = .84;
	let r = e.addLayer("entryValley", [
		.24,
		.79,
		.85
	], {
		dependsOn: "roof",
		explodeOrder: 4,
		showEdges: !1
	});
	Y.entryValley = ["Направление ендовы", r.color];
	let i = (e) => [
		e[0],
		e[1],
		e[2] + 28
	];
	for (let n = 1; n < t.length; n++) e.tube(r, i(t[n - 1]), i(t[n]), 24, 8);
	e.commitLayer(r), Q(), e.request(), B("scene-notice").innerHTML = `<b>Ендова между гаражом и слуховым окном над входом.</b> На АР-8 ендова продолжается пунктиром под свесом. В размерном варианте она понижается до карниза основного ската (+4,230 м), дальше гаражный скат идёт к наружному свесу. Возможность местного скопления снега проверяется отдельным расчётом. ${G("house_1", 9, "План АР-8")} ${G("house_1", 13, "Фасад АР-12")}${Vt()}`, history.replaceState(null, "", "#entry-valley"), B("viewport").scrollIntoView({ block: "center" });
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-entry-valley]") && Ht();
});
function Wt(e = null) {
	let t = I.roof_geometry, n = t.cells.find((t) => t.id === e), r = t.features.map((e) => ({
		...e,
		area: t.cells.filter((t) => t.feature_id === e.id).reduce((e, t) => e + t.surface_area_m2, 0)
	}));
	K("АР-8 / ПЛОСКОСТИ И ОТКРЫТЫЕ ЗАВИСИМОСТИ", "Кровля: размерный вариант", `<div class="callout"><b>Геометрия скатов</b>${V(t.variant_note)}<br>Гаражная отметка +6.735 сохранена исходной; в выбранной общей западной плоскости получается +${U(t.points.find((e) => e.id === "garage_ridge_front").z_mm / 1e3, 6)}.</div>
 <div class="section-grid"><div>${zt(e)}<div class="legend"><span><i class="legend-roof-main"></i>Основная часть</span><span><i class="legend-roof-garage"></i>Гараж</span><span><i class="legend-roof-bay"></i>Восточный выступ</span><span><i class="legend-roof-dormer"></i>Слуховые выступы</span></div></div><div><h3>Верхняя оболочка до вычетов</h3><table><tbody>${r.map((e) => `<tr><td>${V(e.label)}</td><td class="number">${U(e.area, 4)} м²</td></tr>`).join("")}<tr><td><b>Сумма верхних поверхностей</b></td><td class="number"><b>${U(t.calculations.surface_area_m2, 4)} м²</b></td></tr><tr><td>Подпись АР-1 / КД-4</td><td class="number">300,00 м²</td></tr><tr><td>Разница</td><td class="number check-bad">${U(t.calculations.area_residual_m2, 4)} м²</td></tr></tbody></table><p>В этой таблице учтена только самая высокая поверхность в каждой точке плана.</p><button data-roof-takeoff>Скаты под свесами, вычеты и ведомость материалов</button></div></div>
 ${n ? `<div class="card"><h3>Выбранная поверхность: ${V(n.label)}</h3><div class="formula">Z = ${U(n.plane[0], 9)} × X + ${U(n.plane[1], 9)} × Y + ${U(n.plane[2], 6)} мм<br>Видимая часть: ${U(n.surface_area_m2, 6)} м²</div></div>` : ""}
 <h3 class="space-before-heading">Ендова над входом</h3><p>На АР-8 пунктир показывает продолжение ендовы под свесом слухового окна к скату гаража. Нижний скат и боковина под свесом видны в 3D. Лист задаёт уклон 38°. Для оценки снегового мешка у стенки нужны снеговой район, ветровой перенос и расчёт местной нагрузки.</p><h3>Высотные примыкания</h3><p>У выступов есть перепады между верхним скатом и соседней кровлей. Их геометрия доступна отдельным янтарным слоем. Вынос свеса не позволяет назначить вертикальную стену прямо по линии наружной поверхности: материал, положение обшивки и узел примыкания требуют рабочей привязки. Объём стен из этих поверхностей не считается.</p>
 <details><summary>Все опорные точки, формулы и источники</summary><div class="table-wrap"><table><thead><tr><th>Точка</th><th>X / Y / Z, мм</th><th>Происхождение</th></tr></thead><tbody>${t.points.map((e) => `<tr><td>${V(e.id)}</td><td class="number">${[
		e.x_mm,
		e.y_mm,
		e.z_mm
	].map((e) => U(e, 6)).join(" / ")}</td><td><details><summary>Формулы</summary>${e.formulas.map((e, t) => `<p class="hash">${[
		"X",
		"Y",
		"Z"
	][t]} = ${V(e)}</p>`).join("")}${e.input_fact_ids.map((e) => W(e, R.get(e)?.label)).join("<br>")}</details></td></tr>`).join("")}</tbody></table></div></details>
 <div class="callout space-before-group"><b>Ограничения</b>${t.limitations.map(V).join("<br>")}</div>${G("house_1", 9)}${G("house_2", 22)}`);
}
function Gt() {
	return z(["facts", "roof"], () => {
		let e = I.roof_geometry, t = e.skin_takeoff, { outer: n, interior: r, edges: i, insulation: a } = t, o = {
			shingles: "Черепица",
			underlay: "Подкладочный ковёр",
			osb: "Плита OSB-3",
			membrane: "Гидроизоляционная мембрана",
			membrane_tape: "Лента к капельнику",
			membrane_field_tape: "Лента для стыков полотен",
			vapour: "Пароизоляция",
			lining: "Подшивка потолка",
			wool: "Межстропильное утепление",
			edge_shingles: "Коньково-карнизная черепица",
			eave_metal: "Карнизная планка",
			gutter: "Желоб"
		}, s = {
			osb_net: "Настил за вычетом проходок и контуров стропил",
			outer_net: "Чистая поверхность скатов",
			outer_net_reference: "Ориентир по наружным скатам",
			membrane_plane_reference: "Поверхность по верху стропил с вычетом проходок",
			vapour_plane_reference: "Скатный слой по низу утепления с вычетом проходок",
			membrane_drip_reference: "Линия приклейки мембраны к капельнику",
			open_membrane_seams: "Раскладка и проклейка стыков полотен открыты",
			soffit_surface_reference: "Горизонтальные полосы и наклонный обмер за фасадом",
			fascia_eaves_reference: "Длина горизонтальных карнизов обоих уровней",
			interior_slope_reference: "Ориентир по внутренним скатам",
			interior_slope: "Скатная часть подшивки",
			model_interrafter_reference: "Условная граница до наружной грани газобетона. Площадь эквивалентна объёму при толщине 200 мм.",
			aerator_full_run_reference: "Сметная проба по полным линиям коньков и хребтов",
			ridge_hip_and_horizontal_edges: "Коньки, рёбра и горизонтальные кромки",
			horizontal_edges: "Горизонтальные кромки",
			horizontal_eave_reference: "Длина кромок для оценки. Трасса желобов открыта.",
			open_layout: "Рабочая раскладка открыта"
		}, c = (e, t) => e == null ? "—" : `${U(e, 4)} ${t}`, l = (e) => e.mat ? W(e.mat, R.get(e.mat).value) : "—";
		K("АР-8 / АР-9 / АР-11 / КД-4", "Ведомость кровельного пирога", `
   <p>Верхние скаты ${c(n.upper_m2, "м²")} и нижние скаты под свесами ${c(n.below_overhangs_m2, "м²")}. Вырезы трёх шахт ${c(n.shaft_cuts_m2, "м²")} и трёх окон ${c(n.window_cuts_m2, "м²")}. Чистая площадь покрытия <b>${c(n.net_m2, "м²")}</b>.</p>
   <p>АР-1 даёт ${W(t.project_area.fact_id, c(+t.project_area.quantity, "м²"))} площади кровли, КД-4 указывает ${W("roof.osb.area", c(+R.get("roof.osb.area").value, "м²"))} OSB-3. Разница чистой площади с АР-1 ${c(t.delta_issued_roof_m2, "м²")}. Нахлёсты, рулоны, листы, упаковки и отходы требуют раскладки.</p>
   <div class="table-wrap"><table><thead><tr><th>Материал</th><th>Подпись на листе</th><th>Количество по геометрии</th><th>Основание расчёта</th></tr></thead><tbody>
   ${t.spec.map((e) => `<tr><th>${V(o[e.id] ?? R.get(e.mat).label)}</th><td>${l(e)}</td>
   <td>${e.count == null ? e.volume_m3 == null ? e.length_m == null ? e.reference_length_m == null ? c(e.area_m2, "м²") : `${c(e.reference_length_m, "м")} · ориентир` : c(e.length_m, "м") : c(e.area_m2, "м²") + " · " + U(e.volume_m3, 6) + " м³" : c(e.count, "шт.")}</td><td>${s[e.basis]}</td></tr>`).join("")}
   </tbody></table></div>
   <p>В варианте 3D нижний настил обходит стропила. Площадь вырезов ${c(n.osb_rafter_cuts_m2, "м²")}. Из объёма оставшихся плит вычтены ${U(t.spec.find((e) => e.id === "osb").overlap_m3, 6)} м³ в местах пересечения плит под свесами. Подрезку краёв требуется согласовать.</p>
   <p>В обмере минваты слой до вычетов даёт ${c(a.gross_m3, "м³")}. Вырезы шахт и окон занимают ${c(a.opening_cuts_m3, "м³")}, стены и пояс ${c(a.wall_and_belt_cuts_m3, "м³")}, каркас ${c(a.frame_cuts_m3, "м³")}. Рабочие примыкания, боковины перепадов и раскрой открыты.</p>
   <div class="buttons-row"><button data-roof-soffit>Подшивка свесов</button><button data-roof-membrane>Мембрана и капельники</button><button data-roof-vapour>Пароизоляция и примыкания</button><button data-roof-outlets>Выпуски вентиляции</button><button data-roof-wool>Минвата · 3D</button><button data-roof-batten-takeoff>Обмер обрешётки и контробрешётки</button><button data-roof-drainage>Сток к кромкам кровли</button></div>
   <details><summary>Площади скатов и вычеты</summary><div class="table-wrap"><table><thead><tr><th>Участок</th><th>До вырезов, м²</th><th>После вырезов, м²</th></tr></thead><tbody>
   ${t.groups.map((t) => `<tr><th>${V(e.features.find((e) => e.id === t.feature_id).label)}</th><td>${U(t.gross_m2, 4)}</td><td>${U(t.net_m2, 4)}</td></tr>`).join("")}
   </tbody></table></div><ul>${t.holes.map((e) => `<li>${e.kind === "window" ? "ОК-11 · помещение " + e.room_id : "ВК-" + e.id.slice(4)} · ${c(e.removed_m2, "м²")}</li>`).join("")}</ul></details>
   <details><summary>Подшивка и линии примыканий</summary><p>Скатная часть подшивки ${c(r.slope, "м²")}, боковины ${c(r.cheek, "м²")}, поверхности оконных откосов ${c(r.window_return, "м²")}. Рабочая граница теплоизоляции и тип обшивки открыты.</p><p>Наружные горизонтальные кромки ${c(i.horizontal_eave, "м")}, наклонные торцы ${c(i.rake, "м")}, коньки ${c(i.ridge, "м")}, наклонные рёбра ${c(i.hip, "м")}, ендовы верхней оболочки ${c(i.valley, "м")}. Линии дают ориентиры для узлов. Трассировка желобов, доборные участки и аэраторы открыты.</p></details>
   ${t.reference_sheets.map(([e, t, n]) => G(e, t, n)).join("")}`);
	});
}
function Kt() {
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		for (let e of q.layers.values()) e.visible = ["roof", "roofDeckConflicts"].includes(e.id);
		q.layers.get("roof").opacity = .34, q.labels = [], Q(), q.request();
	});
}
function qt() {
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		for (let e of q.layers.values()) e.visible = e.id === "roofWool";
		q.labels = [], B("roof-cover-toggle").hidden = !0, Q(), q.request();
	});
}
function Jt() {
	return z(["facts", "roof"], () => {
		let e = I.roof_geometry.skin_takeoff.outlets, t = (e) => U(100 * (1 - e.direct_open_area_m2 / e.slot_area_m2), 1);
		K("АР-8 / АР-11", "Выпуски вентиляции кровли", `
   <p>Девять линий прорезей общей длиной <b>${U(e.slot_length_m, 3)} м</b>. Проверены две полосы по 40 мм на скатах, от низа OSB до верха стропил. Из ${U(e.slot_area_m2, 4)} м² в направлении по нормали остаётся ${U(e.direct_open_area_m2, 4)} м². Красным показана проекция дерева на пробные прорези.</p>
   <div class="table-wrap"><table><thead><tr><th>Линия</th><th>Прорезь, м</th><th>Площадь перекрыта, %</th><th>Модули по полной линии, шт.</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th>${V(e.label)}</th><td>${U(e.slot_length_mm / 1e3, 3)}</td><td>${t(e)}</td><td>${e.full_run_modules}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Полные линии ${U(e.full_run_length_m, 3)} м дают ${e.full_run_modules} модулей ТЕХНОНИКОЛЬ УЛЬТРА при округлении каждой длины вверх. Раскладка аэраторов, живое сечение с фильтром, крепёж и сопряжение с RUFLEX открыты.</p>
   <div class="buttons-row"><button data-roof-outlet-focus>Прорези и перекрытия · 3D</button>${G("house_1", 9)}${G("house_1", 12)}</div>
   <p><a href="${V(e.product.installation)}" target="_blank" rel="noopener noreferrer">Инструкция производителя</a></p>`);
	});
}
function Yt() {
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		for (let e of q.layers.values()) e.visible = [
			"roof",
			"roofOutletSlots",
			"roofOutletShadows"
		].includes(e.id);
		q.layers.get("roof").opacity = .22, q.labels = [], Q(), q.request();
	});
}
function Xt() {
	return z(["facts", "roof"], () => {
		let e = I.roof_geometry.skin_takeoff.membrane, t = e.eaves.filter((e) => e.source === "under_eave"), n = Map.groupBy(t, (e) => e.facet_id), r = {
			main_восток: "Под восточным выступом",
			main_север: "Под северным слуховым окном",
			main_юг: "Под слуховым окном над входом"
		};
		K("АР-8 / АР-9 / АР-11", "Мембрана и капельники", `
   <p>Мембрана EUROTOP N35 показана по верху стропил, на ${U(e.normal_depth_from_osb_mm)} мм ниже верха OSB по нормали к скату. Площадь после вычета проёмов <b>${U(e.net_m2, 6)} м²</b>.</p>
   <p>Линия приклейки лентой HAUSBAND T1020 составляет <b>${U(e.drip_bond_m, 3)} м</b>. Наружные карнизы дают ${U(e.upper_eave_m, 3)} м, нижние участки под выступами ${U(e.under_eave_m, 3)} м.</p>
   <table><thead><tr><th>Нижние карнизы</th><th>Участки</th><th>Длина, м</th></tr></thead><tbody>
    ${[...n].map(([e, t]) => `<tr><th>${V(r[e] ?? e)}</th><td>${t.length}</td><td>${U(t.reduce((e, t) => e + t.length_m, 0), 3)}</td></tr>`).join("")}
   </tbody></table>
   <p>Раскладка и проклейка стыков полотен, заведения на шахты и окна, сечения капельников и крепёж открыты.</p>
   <div class="buttons-row"><button data-roof-membrane-focus>Мембрана и линии приклейки · 3D</button>${G("house_1", 12)}${G("house_1", 19)}</div>`);
	});
}
function Zt() {
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		for (let e of q.layers.values()) e.visible = [
			"roofMembrane",
			"roofUpperDripBond",
			"roofLowerDripBond"
		].includes(e.id);
		q.layers.get("roofMembrane").opacity = .55, q.labels = [], B("roof-cover-toggle").hidden = !0, Q(), q.request();
	});
}
function Qt() {
	return z(["facts", "roof"], () => {
		let e = I.roof_geometry.skin_takeoff.vapour, t = e.wall_level_jumps.filter((e) => e.height_mm > 3), n = (e) => e.kind === "wall" ? "Внутренняя грань наружных стен" : e.kind === "shaft" ? "ВК-" + e.id.slice(4) : "ОК-11 · помещение " + e.room_id;
		K("АР-9 / АР-10 / АР-11", "Пароизоляция и примыкания", `
   <p>Скатная плоскость FAKRO E-TOP 190 на ${U(e.normal_depth_from_osb_mm)} мм ниже верха OSB по нормали. От внутренней грани наружных стен после вычета окон и шахт получено <b>${U(e.net_m2, 6)} м²</b>. Пробные боковины перепадов дают отдельно ${U(e.cheek_reference_m2, 6)} м².</p>
   <p>Древесина и кладка пересекают расчётные плоскости на ${U(e.obstructed_m2, 6)} м². Участки показаны красным. У стен есть ${t.length} перепадов суммарной высотой ${U(t.reduce((e, t) => e + t.height_mm, 0) / 1e3, 3)} м. Напуски, обходы и расход ленты для швов открыты.</p>
   <table><thead><tr><th>Кромка слоя</th><th>Длина, м</th></tr></thead><tbody>
   ${e.interfaces.map((e) => `<tr><th>${V(n(e))}</th><td>${U(e.length_m, 3)}</td></tr>`).join("")}
   </tbody></table><div class="buttons-row"><button data-roof-vapour-focus>Скатный слой и примыкания · 3D</button>
   ${G("house_1", 10)}${G("house_1", 11)}${G("house_1", 12)}</div>`);
	});
}
function $t() {
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		for (let e of q.layers.values()) e.visible = [
			"roofVapour",
			"roofVapourEdges",
			"roofVapourInterruptions",
			"roofVapourCheeks"
		].includes(e.id);
		q.layers.get("roofVapour").opacity = .52, q.labels = [], B("roof-cover-toggle").hidden = !0, Q(), q.request();
	});
}
function en() {
	return z(["facts", "roof"], () => {
		let e = I.roof_geometry.skin_takeoff.soffit, t = (e) => U(e, 6) + " м²";
		K("АР-8 / АР-11 / АР-18", "Подшивка свесов", `
   <p>За наружной гранью лицевого кирпича находится ${t(e.outside_projection_m2)} в плане. Карнизные полосы с выходом к фасаду показаны горизонтально, остальные наружные участки обмерены по наклонной плоскости. Справочная сумма <b>${t(e.outside_panel_area_m2)}</b>.</p>
   <table><thead><tr><th>Участок</th><th>Площадь</th></tr></thead><tbody>
    <tr><th>Горизонтальные карнизные полосы</th><td>${t(e.horizontal_panel_m2)}</td></tr>
    <tr><th>Остальные наружные участки по наклонной плоскости</th><td>${t(e.other_exterior_sloping_m2)}</td></tr>
    <tr><th>Пробные участки над нижними скатами</th><td>${t(e.upper_eaves_over_lower_sloping_m2)}</td></tr>
   </tbody></table>
   <p>Над нижней кровлей выделено ${t(e.upper_panel_conflict_m2)}, где пробная плоскость доходит до нижнего настила или проходит ниже. Эти участки требуют формы узла по месту. Лобовая доска по горизонтальным карнизам даёт ${U(e.fascia_eave_m, 3)} м. Материал, опоры, отверстия вентиляции и крепёж открыты.</p>
   <div class="buttons-row"><button data-roof-soffit-focus>Подшивка и перепады · 3D</button>${G("house_1", 12)}${G("house_1", 19)}</div>`);
	});
}
function tn() {
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		for (let e of q.layers.values()) e.visible = [
			"roofFlatSoffit",
			"roofRakeSoffit",
			"roofRaisedSoffit",
			"roofSoffitOverlap"
		].includes(e.id);
		q.labels = [], B("roof-cover-toggle").hidden = !0, Q(), q.request();
	});
}
var nn = {
	horizontal_eave: "Карнизы",
	valley: "Ендовы",
	height_step: "Перепады скатов",
	plane_residual: "Стыки с перепадом до 3 мм",
	opening: "Проходки и окна",
	hip: "Наклонные рёбра",
	ridge: "Коньки",
	rake: "Наклонные торцы",
	unmatched: "Границы без привязки"
};
function rn(e) {
	let t = {
		west: "запад",
		east: "восток",
		north: "север",
		south: "юг"
	};
	if (e.kind === "horizontal_eave") return "Карниз " + e.id.split("-")[1] + (e.side ? " · " + t[e.side] : "");
	if (e.kind === "opening") return e.opening_kind === "shaft" ? "ВК-" + e.id.slice(4) : "ОК-11 · помещение " + e.room_id;
	if (e.kind === "unmatched") return "Границы без привязки";
	let n = e.id.split(/[-_]/).at(-1);
	return e.kind === "valley" ? "Ендова · участок " + n : e.kind === "height_step" ? "Перепад скатов " + n : "Стык плоскостей " + n;
}
function an() {
	return z(["roof", "facts"], () => {
		let e = I.roof_geometry.drainage, t = e.rows.filter((e) => e.kind === "horizontal_eave"), n = e.source_fact_ids.slice(1).map((e) => W(e, R.get(e)?.label)).join(" ");
		K("АР-8 / АР-11 / АР-18", "Сток к кромкам кровли", `
   <p>Стрелки идут по наибольшему уклону до первой кромки, ендовы, границы перепада или проходки. Площади даны в проекции на план верхних скатов, после вычета отверстий. Обходы проходок и распределение потока по водостокам требуют монтажных узлов.</p>
   <div class="table-wrap"><table id="roof-drainage-summary"><thead><tr><th>Первая граница</th><th>Площадь, м²</th></tr></thead><tbody>
   ${Object.entries(nn).filter(([t]) => e.categories[t] > 0).map(([t, n]) => `<tr><th>${n}</th><td>${U(e.categories[t], 6)}</td></tr>`).join("")}
   <tr><th>Всего</th><td>${U(e.plan_net_m2, 6)}</td></tr></tbody></table></div>
   <h4>Ендова над входом</h4>
   <p>От конька гаража вода спускается под свес над входом, выходит к краю основного ската и доходит до карниза гаража. Отметки по ходу воды в метрах: ${e.entrance_valley.points_mm.map((e) => "+" + U(e[2] / 1e3, 4)).join(" → ")}.</p>
   <p><button data-roof-drainage-focus="${e.entrance_valley.receiving_eave}">Принимающий карниз · 3D</button> АР-11 задаёт сечение желоба. Для модели выбраны воронка у южного торца и стояк у восточной стены гаража. В разделе «Трубы» включите «Дождевая вода · гараж» для просмотра маршрута до точки сбора.</p>
   <h4>Горизонтальные карнизы</h4>
   <p>Смежные отрезки на одной прямой и отметке объединены. Суммарная длина кромок ${U(e.horizontal_length_m, 3)} м. На АР-18 показан местный вариант узла. Разбивка желобов, воронки, стояки и шаг кронштейнов открыты. ${n}</p>
   <div class="table-wrap"><table id="roof-drainage-eaves"><thead><tr><th>Карниз</th><th>Длина, м</th><th>Прямая площадь, м²</th></tr></thead><tbody>
   ${t.map((e) => `<tr><th><button data-roof-drainage-focus="${e.id}">${rn(e)} · 3D</button></th><td>${U(e.length_m, 3)}</td><td>${U(e.area_m2, 6)}</td></tr>`).join("")}
   </tbody></table></div>
   <div class="row-controls"><label>Другая граница <select id="roof-drainage-target">
    ${e.rows.filter((e) => e.kind !== "horizontal_eave").map((e) => `<option value="${V(e.id)}">${rn(e)} · ${U(e.area_m2, 3)} м²</option>`).join("")}
   </select></label><button id="roof-drainage-open">Показать в 3D</button></div>
   <div class="dialog-links">${e.references.map((e) => G(...e)).join("")}</div>`), B("roof-drainage-open").onclick = () => on(B("roof-drainage-target").value), B("dialog-body").querySelectorAll("[data-roof-drainage-focus]").forEach((e) => {
			e.onclick = () => on(e.dataset.roofDrainageFocus);
		});
	});
}
function on(e) {
	let t = I.roof_geometry.drainage.rows.find((t) => t.id === e);
	return B("source-dialog").close(), $(L ? "roof" : "model", "roof", () => {
		let e = q;
		j.coverHidden = !1, ra(e);
		let n = e.addLayer("roofDrainage", [
			.14,
			.57,
			.6
		], {
			order: 27,
			depthBias: e.layers.get("roof").depthBias,
			showEdges: !1
		}), r = e.addLayer("roofDrainageArrows", [
			.99,
			.91,
			.59
		], {
			order: 28,
			showEdges: !1
		}), i = ([e, t, n], r) => [
			e,
			t,
			n + r
		], a = "drainage:" + t.id;
		Y.roofDrainage = ["Площадь стока · " + rn(t), n.color], Y.roofDrainageArrows = ["Направление стока", r.color];
		for (let r of t.patches) e.face(n, r.polygon_mm.map((e) => i(e, 8)), [
			0,
			0,
			1
		], a);
		for (let n of [...t.patches].sort((e, t) => t.area_m2 - e.area_m2).slice(0, 8)) {
			let t = i(n.from_mm, 54), a = i(n.to_mm, 54), o = a.map((e, n) => e - t[n]), s = Math.hypot(o[0], o[1]);
			if (s < 5) continue;
			let c = Math.min(240, s * .28), l = a.map((e, t) => e - o[t] * c / s), u = [
				-o[1] / s * c * .45,
				o[0] / s * c * .45,
				0
			];
			e.tube(r, t, a, 23, 6);
			for (let t of [-1, 1]) e.tube(r, a, l.map((e, n) => e + u[n] * t), 23, 6);
		}
		if (t.points_mm?.every((e) => e.length === 3)) {
			let n = t.points_mm.map((e) => i(e, 24));
			e.tube(r, n[0], n[1], 22, 8);
		}
		let o = t.patches.flatMap((e) => e.polygon_mm);
		if (o.length) {
			let t = [
				0,
				1,
				2
			].map((e) => [Math.min(...o.map((t) => t[e])), Math.max(...o.map((t) => t[e]))]);
			e.target = t.map(([e, t]) => (e + t) / 2), e.span = Math.max(4400, Math.hypot(...t.slice(0, 2).map(([e, t]) => t - e)) * 1.28) * e.fitAspect();
		}
		e.yaw = 0, e.pitch = .12, e.pan = [0, 0], e.labels = [], P(e, a, {
			title: rn(t),
			note: `Прямая площадь стока в плане ${U(t.area_m2, 6)} м². Трасса после первой границы открыта.`,
			facts: ["roof.pitch"],
			sheets: [["house_1", 9], ["house_1", 19]]
		}), e.commitLayer(n), e.commitLayer(r), F(e), Q(), e.request();
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-roof-geometry]") && Wt(), e.target.closest("[data-roof-takeoff]") && Gt(), e.target.closest("[data-roof-deck-conflicts]") && Kt(), e.target.closest("[data-roof-wool]") && qt(), e.target.closest("[data-roof-outlets]") && Jt(), e.target.closest("[data-roof-outlet-focus]") && Yt(), e.target.closest("[data-roof-membrane]") && Xt(), e.target.closest("[data-roof-membrane-focus]") && Zt(), e.target.closest("[data-roof-vapour]") && Qt(), e.target.closest("[data-roof-vapour-focus]") && $t(), e.target.closest("[data-roof-soffit]") && en(), e.target.closest("[data-roof-soffit-focus]") && tn(), e.target.closest("[data-roof-drainage]") && an();
});
function sn(e, t, n) {
	let r = X(e, "upperFrame", {
		visible: n,
		explodeOrder: 3,
		order: 14
	}), i = e.addLayer("roofBelt", [
		.53,
		.57,
		.58
	], {
		visible: n,
		explodeOrder: 3,
		order: 14
	});
	Y.roofBelt = ["Монолитный пояс Мп 2", [
		.53,
		.57,
		.58
	]], i.useTint = !0, i.faceTints = [];
	let a = (t, n) => {
		let r = i.vertices.length, [a, o, s, c] = t.bounds_mm;
		if (t.cad_mesh) Ia(e, i, t.cad_mesh, t.id);
		else if (t.top_limit_plane) for (let n of Wd(t)) M.prism(e, i, n, t.id);
		else e.box(i, a, o, t.bottom_mm, s, c, t.top_mm, t.id);
		for (let e = r; e < i.vertices.length; e += 6) i.faceTints.push(...n);
	};
	for (let e of I.floor2.roof_belt.runs) a(e, i.color);
	for (let e of I.floor2.roof_belt.insulation) a(e, [
		.71,
		.47,
		.28
	]);
	cn(e, n), J === "floor2" && (_n(e), ke(e, I.floor2.masonry_takeoff.reinforcement.variants.find((e) => e.id === De), () => !0, !0));
	let o = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2], s = J === "floor2" ? I.floor2.course_prisms : I.floor2.mesh_prisms.flatMap((e) => Jd(e));
	for (let n of s) {
		let i = n.material === "frame" ? r : t, a = n.polygon_mm, s = "upperwall:" + n.wall_id, c = a.map((e) => [...e, o(n.bottom_plane, e)]), l = a.map((e) => [...e, o(n.top_plane, e)]);
		Pd(e, i, l, [
			-n.top_plane[0],
			-n.top_plane[1],
			1
		], s), Pd(e, i, [...c].reverse(), [
			n.bottom_plane[0],
			n.bottom_plane[1],
			-1
		], s);
		for (let t = 0; t < a.length; t++) {
			let n = (t + 1) % a.length;
			Pd(e, i, [
				c[t],
				c[n],
				l[n],
				l[t]
			], null, s);
		}
	}
}
function cn(e, t = !0, n = Infinity) {
	let r = X(e, "upperLintels", {
		visible: t,
		explodeOrder: 3,
		order: 14
	}), i = X(e, "upperLintelXps", {
		visible: t,
		explodeOrder: 3,
		order: 14
	});
	for (let t of I.floor2.lintels.runs) for (let a of t.parts) {
		let o = a.material === "concrete" ? r : i;
		for (let r of rt(a, n)) M.prism(e, o, r, t.id);
	}
	if (e !== q) return;
	let a = I.floor2.lintels.south_dormer_fronton, o = I.floor2.lintels.runs.find((e) => e.id === a.lintel_id), [s, c, l, u] = ln.map((t, n) => X(e, t, {
		visible: !1,
		opacity: n === 3 ? .25 : .88,
		explodeOrder: 3,
		order: 16 + n
	}));
	for (let t of a.rows) {
		let n = "roof:dormer-fronton";
		for (let r of t.overlaps) M.prism(e, r.material === "concrete" ? s : c, r, n);
		for (let r of t.aac_patches_mm) e.face(l, r.map((e) => [...e, t.seat_level_mm + .05]), [
			0,
			0,
			1
		], n);
		let r = o.dormer_conflicts.find((e) => e.member_id === t.member_id), [i, a, d, f, p, m] = r.timber_bounds_mm;
		e.box(u, i, Math.max(a, r.pocket_bounds_mm[1] - 200), d, f, Math.min(p, r.pocket_bounds_mm[4] + 200), m, n);
	}
}
var ln = [
	"upperLintelConflict",
	"upperLintelXpsConflict",
	"dormerFrontonAac",
	"dormerFrontonTimber"
];
function un() {
	return z(["floor2", "facts"], () => {
		let e = I.floor2.lintels.south_dormer_fronton, t = (e, t) => U(e.overlaps.filter((e) => e.material === t).reduce((e, t) => e + t.area_mm2, 0));
		K("КЖ-12 / АР-4", "Опирание мауэрлатов южного слухового окна", `
   <p>Плоскость подошв +${U(e.rows[0].seat_level_mm / 1e3, 3)} м. Площади сняты с текущих тел кладки и ПР-1.</p>
   <div class="table-wrap"><table><thead><tr><th>Мауэрлат</th><th>Подошва над стеной, мм²</th><th>Контакт с AAC, мм²</th><th>Занято бетоном, мм²</th><th>Занято XPS, мм²</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th>${e.member_id.endsWith("-west") ? "Западный" : "Восточный"}</th>
    <td>${U(e.nominal_area_mm2)}</td><td>${U(e.aac_area_mm2)}</td><td>${t(e, "concrete")}</td><td>${t(e, "xps")}</td></tr>`).join("")}</tbody></table></div>
   <p>В 3D зелёным показано касание с кладкой, красным пересечение с бетоном, оранжевым пересечение с XPS. В примерке выборка снимает пересечение в обоих брусьях. Жёлтая полоса XPS исключена из площади несущей постели. При полном снеге 2,8 кПа в условиях 4б изгиб западного бруса 150 × 150 мм достигает 134 % расчётной способности ещё в полном сечении. Выборку в изготовление не передавать. Вариант 150 × 180 мм требует повторного расчёта с новым опиранием.</p>
   <div class="buttons-row">${G("house_2", 17, "КЖ-12 · перемычка")}${G("house_1", 5, "АР-4 · план")}</div>`);
	});
}
function dn(e, t) {
	let n = e.dormer_conflicts.find((e) => e.member_id === t.member_id), [r, i, a, o, s, c] = n.timber_bounds_mm, l = [Math.max(i, n.pocket_bounds_mm[1] - 200), Math.min(s, n.pocket_bounds_mm[4] + 200)], u = [Lo(t.member_id, "wood", Fo([
		r,
		l[0],
		o,
		l[1]
	]), [
		0,
		0,
		a
	], [
		0,
		0,
		c
	]).faces];
	for (let t of e.parts) {
		let n = Lo(e.id, t.material, t.polygon_mm, t.bottom_plane, t.top_plane);
		u = u.flatMap((e) => Ta(e, n));
	}
	return u;
}
function fn(e) {
	let t = (t, n, r, i) => (Y[t] = [n, r], e.addLayer(t, r, {
		visible: !0,
		opacity: i,
		showEdges: !0
	})), n = t("frontonFitWood", "Брусья с местной выборкой", [
		.67,
		.45,
		.25
	], 1), r = t("frontonFitConcrete", "ПР-1 · бетон", [
		.58,
		.63,
		.67
	], .42), i = t("frontonFitXps", "Полоса XPS", [
		.85,
		.62,
		.19
	], .45), a = t("frontonFitSteel", "ПР-1 · каркас", [
		.3,
		.35,
		.41
	], 1), o = I.floor2.lintels.south_dormer_fronton, s = I.floor2.lintels.runs.find((e) => e.id === o.lintel_id), c = "roof:dormer-fronton";
	for (let t of s.parts) M.prism(e, t.material === "concrete" ? r : i, t, c);
	let l = I.floor2.lintels.reinforcement.find((e) => e.lintel_id === s.id);
	for (let t of [l.longitudinal, l.stirrups]) for (let n of t.axes_mm) e.rod(a, n.map((e) => e.map(Number)), Number(t.diameter_mm) / 2, c);
	for (let t of o.rows) for (let r of dn(s, t)) for (let t of r) e.face(n, t, null, c), e.polyline(n, t, !0);
	for (let t of [
		n,
		r,
		i,
		a
	]) e.commitLayer(t);
}
function pn(e = !1) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor2", () => {
		for (let t of q.layers.values()) t.visible = e ? t.id === "dormerFrontonAac" : ln.includes(t.id);
		e && fn(q);
		let t = I.floor2.lintels.south_dormer_fronton.rows, n = t.flatMap((e) => e.seat_polygon_mm);
		q.target = [...[0, 1].map((e) => (Math.min(...n.map((t) => t[e])) + Math.max(...n.map((t) => t[e]))) / 2), t[0].seat_level_mm], q.span = 2700 * q.fitAspect(), q.pan = [0, 0], q.yaw = -.47, q.pitch = .77, q.labels = [], Q(), q.request();
	});
}
function mn(e = null) {
	return z([
		"floor1",
		"floor2",
		"facts"
	], () => {
		let t = I.floor2.lintels, n = t.runs.find((t) => t.id === e), r = t.runs.find((e) => e.arch), i = r.arch, a = t.runs.filter((e) => e.mark === "ПР-1"), o = I.floor1.lintel_takeoff.groups.find((e) => e.mark === "ПР-1"), s = t.runs.find((e) => e.opening_id === "upper-w8-south"), c = s.dormer_conflicts.flatMap((e) => e.parts).reduce((e, t) => e + t.timber_overlap_m3, 0);
		K("КЖ-12 / КЖ-13 / КЖ-14", n ? `${n.mark} · ${I.floor2.openings.find((e) => e.id === n.opening_id).label}` : "Перемычки мансарды", `
   ${n?.id === r.id ? `<pr5-bearing data-run="${V(n.id)}"></pr5-bearing>` : ""}
   <div class="table-wrap"><table><thead><tr><th>Перемычка</th><th>Пролёт, мм</th><th>Опоры, мм</th><th>Бетон, м³</th><th>XPS, м³</th></tr></thead><tbody>
   ${t.runs.map((e) => `<tr><th><button data-upper-lintel-focus="${V(e.id)}">${V(e.mark)} · ${V(I.floor2.openings.find((t) => t.id === e.opening_id).label)}<br><small>${V(I.floor2.walls.find((t) => t.id === e.wall_id).label)}</small></button></th>
    <td>${U(e.span_mm)}</td><td>${U(e.bearing_length_mm)} + ${U(e.bearing_length_mm)}</td><td>${U(e.concrete_m3, 6)}</td><td>${U(e.xps_m3, 6)}</td></tr>`).join("")}
   <tr><th>Всего по мансарде</th><td></td><td></td><td>${U(t.gross_concrete_m3, 6)}</td><td>${U(t.xps_m3, 6)}</td></tr>
   </tbody></table></div>
   <p>Из оболочки газобетона исключено ${U(t.masonry_replaced_m3, 6)} м³ занятых перемычками участков.</p>
   <p class="check-bad">Южная ПР-1 длиной ${U(s.span_with_seats_mm)} мм перекрывает проём спальни № 15 шириной ${U(s.span_mm)} мм. Длина опирания с каждой стороны ${U(s.bearing_length_mm)} мм, минимум для этого проёма по ответу проектировщика — ${U(s.minimum_bearing_mm)} мм. Два мауэрлата пересекают перемычку. Общий объём ${U(c, 6)} м³. Участки бетона и XPS выделены цветом в 3D.</p>
   <button data-dormer-fronton-seats>Опирание южных мауэрлатов</button>
   <p>Общедомовой комплект ПР-1: ${o.model_count} шт. в первом этаже и ${a.length} шт. в мансарде. По этим деталям модель даёт ${U(+o.model_concrete_m3 + a.reduce((e, t) => e + t.concrete_m3, 0), 6)} м³ бетона и ${U(+o.model_xps_m3 + a.reduce((e, t) => e + t.xps_m3, 0), 6)} м³ XPS. По КЖ-14 ${W("lintel.ПР-1.concrete_B25", "2,4 м³ бетона")} и ${W("lintel.ПР-1.xps_comfort", "0,4 м³ XPS")}.</p>
   <h3>Арматура прямых ПР-1</h3>
   ${t.reinforcement.map((t) => `<details ${t.lintel_id === e ? "open" : ""}><summary>${V(Ue("floor2", t))}</summary>
    ${Ke(t)}<button data-upper-lintel-cage="${V(t.lintel_id)}">Арматура в 3D</button></details>`).join("")}
   <h3>Арочная ПР-5</h3>
   <p>Нижняя цепь ${U(i.lower_chain_mm)} мм, верхняя ${U(i.upper_chain_mm)} мм. Для примерки торцы совмещены по нижней цепи. При сохранённой ширине наружной дуги верхние плечи по ${U(i.model_upper_shoulder_mm)} мм. Внутренняя дуга совпадает с вариантом проёма по R1620 и хорде 3150 мм. КЖ-14 указывает ${W("lintel.ПР-5.concrete_B25", "0,5 м³ бетона")} и ${W("lintel.ПР-5.xps_comfort", "0,1 м³ XPS")}.</p>
   ${Ge(t.arch_reinforcement)}
   <button data-upper-lintel-cage="${V(r.id)}">Арматура ПР-5 в 3D</button>
   <p>Положение фасадного уголка и его крепление требуют деталировки.</p>
   <div class="buttons-row">${G("house_2", 17, "КЖ-12 · расположение")}${G("house_2", 18, "КЖ-13 · ПР-5")}${G("house_2", 19, "КЖ-14 · ведомость")}</div>`);
		for (let e of B("dialog-body").querySelectorAll("[data-upper-lintel-cage]")) e.onclick = () => Je("floor2", e.dataset.upperLintelCage);
	});
}
function hn(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor2", () => {
		let t = I.floor2.lintels.runs.find((t) => t.id === e), n = I.floor2.openings.find((e) => e.id === t.opening_id).bounds_mm.map(Number);
		for (let e of q.layers.values()) e.visible = [
			"walls2",
			"upperLintels",
			"upperLintelXps"
		].includes(e.id) || ln.slice(0, 2).includes(e.id) && t.dormer_conflicts.length > 0;
		q.layers.get("walls2").opacity = .32, q.target = [
			(n[0] + n[3]) / 2,
			(n[1] + n[4]) / 2,
			t.arch?.inner_crown_mm ?? t.bottom_seat_mm
		], q.span = 5100 * q.fitAspect(), q.pan = [0, 0], q.labels = [], Q(), q.request();
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-upper-lintels]") && mn(), e.target.closest("[data-dormer-fronton-seats]") && un(), e.target.closest("[data-dormer-fronton-focus]") && pn(), e.target.closest("[data-dormer-fronton-fit]") && pn(!0);
	let t = e.target.closest("[data-upper-lintel-focus]");
	t && hn(t.dataset.upperLintelFocus);
});
var gn = [
	"roofBeltLongitudinal",
	"roofBeltVertical",
	"roofBeltTransverse"
];
function _n(e) {
	let t = I.floor2.roof_belt.material_register, n = gn.map((t) => X(e, t, {
		visible: !1,
		order: 15,
		explodeOrder: 3
	})), r = t.positions.map((e) => e.diameter.value / 2);
	for (let i of t.runs) i.positions.forEach((t, a) => {
		for (let [o, s] of t) e.tube(n[a], o, s, r[a], 8, i.run_id);
	});
}
function vn(e = null) {
	return z(["floor2", "facts"], () => {
		let t = I.floor2.roof_belt, n = t.material_register, r = t.runs.find((t) => t.id === e), i = (e) => W(e.fact_id, `${U(e.value)} ${vf(e.unit)}`);
		K("КЖ-10", "Материалы пояса Мп 2", `
   <div class="table-wrap"><table><thead><tr><th>Материал</th><th>Объём модели</th><th>Ведомость</th></tr></thead><tbody>
   <tr><td>Бетон В25</td><td>${U(n.model_mesh_concrete_m3, 7)} м³</td><td>${i(n.issued_concrete)}</td></tr>
   <tr><td>ПЕНОПЛЭКС КОМФОРТ</td><td>${U(n.model_xps_m3, 7)} м³</td><td>${i(n.issued_xps)}</td></tr>
   </tbody></table></div>
   <p>Объём бетона до вычета показанных отверстий ${U(n.model_gross_concrete_m3, 7)} м³. Утеплитель учтён по десяти полосам с подрезкой у восточного выступа.</p>
   <h3>Арматура Ø8 А500С</h3>
   <div class="table-wrap"><table><thead><tr><th>Поз.</th><th>Деталь</th><th>Ведомость</th><th>Модель</th><th>Масса модели</th></tr></thead><tbody>
   ${n.positions.map((e, t) => `<tr><td>${e.position}</td><td>${[
			"Продольные",
			"Вертикальные",
			"Поперечины"
		][t]}${e.length ? " · " + i(e.length) : ""}</td>
    <td>${i(e.quantity)}</td><td>${U(e.model_quantity, 3)} ${vf(e.quantity.unit)}</td><td>${U(e.model_mass_kg, 4)} кг</td></tr>`).join("")}
   </tbody></table></div>
   <p>Масса модели ${U(n.model_mass_kg, 4)} кг. По строкам КЖ-10 ${U(n.issued_mass_by_rows_kg, 2)} кг. С дополнительными ${i(n.issued_allowance)} получается ${U(n.issued_mass_with_allowance_kg, 3)} кг при итоговой строке ${i(n.issued_steel)}.</p>
   <p>${V(n.note_ru)}</p>
   <div class="buttons-row"><button data-mp2-focus="${V(r?.id ?? "mp2-main-east-south")}">${r ? "Каркас выбранного участка" : "Каркас у южных анкеров"}</button>
   ${G("house_2", 15, "КЖ-10 · сечение 1–1")}</div>`);
	});
}
function yn(e) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", "floor2", () => {
		let t = I.floor2.roof_belt.runs.find((t) => t.id === e), [n, r, i, a] = t.bounds_mm, o = [
			(n + i) / 2,
			(r + a) / 2,
			(t.bottom_mm + t.top_mm) / 2
		];
		e === "mp2-main-east-south" && (o[1] = 3650);
		for (let e of q.layers.values()) e.visible = e.id === "roofBelt" || gn.includes(e.id);
		q.layers.get("roofBelt").opacity = .26, q.labels = [], Object.assign(q, {
			target: o,
			span: 1650 * q.fitAspect(),
			pan: [0, 0],
			yaw: -.66,
			pitch: .82
		}), Q(), q.request();
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-mp2-materials]") && vn();
	let t = e.target.closest("[data-mp2-focus]");
	t && yn(t.dataset.mp2Focus);
});
function bn(e = null) {
	let t = I.floor2;
	return `<svg class="plan-svg" viewBox="-1200 -17100 16700 18600" role="img" aria-label="План стен мансарды по привязкам"><g transform="scale(1,-1)">${t.walls.map((t) => {
		let [n, r, i, a] = t.bounds_mm.map(Number);
		return `<rect x="${n}" y="${r}" width="${i - n}" height="${a - r}" fill="${e === t.id ? "var(--drawing-upper-selected)" : t.material === "frame" ? "var(--drawing-upper-frame)" : "var(--drawing-upper-wall)"}"><title>${V(t.label)}</title></rect>`;
	}).join("")}${t.openings.map((e) => {
		let [t, n, r, i, a] = e.bounds_mm.map(Number);
		return `<rect x="${t}" y="${n}" width="${i - t}" height="${a - n}" fill="var(--drawing-upper-outline)" stroke="var(--drawing-upper-opening)" stroke-width="17"><title>${V(e.label)}</title></rect>`;
	}).join("")}</g></svg>`;
}
function xn(e = null) {
	let t = I.floor2, n = t.walls.find((t) => t.id === e), r = t.openings.find((e) => e.arch).arch;
	K("АР-4 / АР-6 / РАЗМЕРНЫЙ ПЛАН", "Мансарда: план и условный верх", `<div class="callout"><b>Высота стен</b>Перегородки в 3D доходят до подшивки, кладка под семью карнизными полосами доходит до низа Мп 2. Точные высоты стен, крепления и стыки отделки требуют рабочего решения. План и проёмы связаны с исходными размерами.</div>
 <div class="section-grid"><div>${bn(e)}</div><div><h3>${n ? V(n.label) : t.walls.length + " участка стен · " + t.openings.length + " проёмов"}</h3><p>Газобетон 400 и каркасные перегородки 200 показаны отдельными слоями. Конфликты локальных цепей не распределены между простенками.</p>${n ? `<div class="formula">Границы XY: ${n.bounds_mm.join(" / ")} мм</div><details><summary>Все формулы и входные записи</summary>${n.formulas.map((e, t) => `<p class="hash">${[
		"X0",
		"Y0",
		"X1",
		"Y1"
	][t]} = ${V(e)}</p>`).join("")}${n.input_fact_ids.map((e) => W(e, R.get(e)?.label)).join("<br>")}</details>` : ""}<p>Лестница и межэтажный проём представлены отдельными размерными вариантами КЖ-15/КЖ-7. Отделка и точная мансардная площадь здесь не вычисляются.</p>${G("house_1", 5)}${G("house_1", 7)}${G("house_2", 20)}</div></div>
 <h3 class="space-before-heading">Арочное окно ОК-9</h3><div class="formula">R1620 + хорда 3150 → подъём ${U(r.rise_mm, 6)} мм<br>АР-17: 1245 мм → разница ${U(r.rise_residual_mm, 6)} мм</div><p>Показан вариант по радиусу и ширине; исходная высота 1245 не заменена. Дуга разбита с отклонением не более 0,25 мм. У самого блока подписаны 3100×1195 мм и R1600. В просмотрщике дуга блока проходит через его габарит.</p>${W("window.ОК-9.opening_radius", "R1620 · АР-17")}${W("window.ОК-9.opening_height", "1245 · АР-17")}
 <h3 class="space-before-heading">Проёмы и их высоты</h3><div class="table-wrap"><table><thead><tr><th>Проём</th><th>Границы X/Y/Z, мм</th><th>Источник</th></tr></thead><tbody>${t.openings.filter((e) => !n || e.wall_id === n.id).map((e) => `<tr><td>${V(e.label)}</td><td class="number">${e.bounds_mm.join(" / ")}</td><td><details><summary>Формулы и подписи</summary>${e.formulas.map(V).join("<br>")}${e.input_fact_ids.map((e) => W(e, R.get(e)?.label)).join("<br>")}</details></td></tr>`).join("")}</tbody></table></div><p class="tiny muted">Поперечное расширение выреза на 1 мм — параметр булевой операции, не монтажный зазор.</p>
 <button data-upper-partitions>Каркасные перегородки · площади и опирание</button>
 <div class="callout">${t.limitations.map(V).join("<br>")}</div>`);
}
function Sn() {
	return z(["facts", "floor2"], () => {
		let e = I.floor2, t = e.partitions, n = new Map(e.walls.map((e) => [e.id, e])), r = t.rows.find((e) => e.wall_id === "upper-stair-west"), i = t.rows.map((e) => `<tr><th>${V(n.get(e.wall_id).label)}</th><td>${U(e.base_area_m2, 4)}</td>
   ${e.supports.map((e) => `<td>${U(e.outside_slab_m2, 4)}</td>`).join("")}</tr>`).join("");
		K("АР-4 / АР-6 / КЖ-7", "Каркасные перегородки мансарды", `
   <p>${t.total.partitions} участков 200 мм и ${t.total.doors} проёмов марки 8 размером 810 × 2100 мм. Чистые площади продольных граней отсчитаны от пола +${U(t.finish_floor_mm / 1e3, 3)} м до подшивки с вычетом проёмов, примыканий, шахт и карманов под древесину.</p>
   <div class="table-wrap"><table><thead><tr><th>Участок</th><th>Длина по плану, м</th><th>Первая грань, м²</th><th>Вторая грань, м²</th><th>Объём оболочки, м³</th></tr></thead><tbody>
   ${t.rows.map((e) => {
			let t = n.get(e.wall_id), r = t.axis === 0 ? "Y" : "X";
			return `<tr><th><button data-upper-wall="${V(t.id)}">${V(t.label)}</button></th><td>${U(e.length_mm / 1e3, 3)}</td>
    ${e.faces.map((e, t) => `<td>${U(e.area_m2, 3)} <small>${r}${t === 0 ? "−" : "+"}</small></td>`).join("")}<td>${U(e.envelope_m3, 3)}</td></tr>`;
		}).join("")}
   <tr><th colspan="2">Всего</th><td colspan="2">${U(t.total.longitudinal_faces_m2, 3)} м²</td><td>${U(t.total.envelope_m3, 3)}</td></tr></tbody></table></div>
   <p>Объём относится ко всей толщине оболочки от Пм 1, включая место для стоек, заполнения и обшивки. Сечения, число слоёв, материал заполнения, крепёж и раскрой открыты.</p>
   <details><summary>Опирание на Пм 1</summary><p>У перегородки западнее лестницы модель даёт ${r.supports.map((e) => U(e.stair_side_clearance_mm)).join(" или ")} мм до края проёма по двум привязкам. Рабочий зазор и анкеровка требуют уточнения.</p>
   <div class="table-wrap"><table><thead><tr><th>Участок</th><th>След на +${U(t.base_mm / 1e3, 3)} м, м²</th><th>Вне Пм 1 · нижняя цепь, м²</th><th>Вне Пм 1 · верхняя цепь, м²</th></tr></thead><tbody>${i}</tbody></table></div></details>
   ${t.reference_sheets.map(([e, t, n]) => G(e, t, n)).join("")}`);
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-upper-geometry]") && xn(), e.target.closest("[data-upper-partitions]") && Sn();
});
var Cn = {
	layout: null,
	parameters: null,
	solid: !1,
	family: "all",
	selected: null
}, wn = {
	1: "bottom",
	2: "top",
	3: "chair",
	4: "beamL",
	5: "beamPinExt",
	6: "beamsteel",
	7: "edgesteel",
	8: "beamPinInt"
}, Tn = {
	1: "Нижняя сетка",
	2: "Верхняя сетка · поле 200",
	3: "Фиксаторы · шахматно",
	4: "Г-образные детали ростверка",
	5: "Наружные шпильки · габарит",
	6: "Продольные трассы ростверка",
	7: "П-детали · гипотеза края",
	8: "Внутренние шпильки · габарит"
};
function En() {
	let e = Cn;
	return e.layout || (e.parameters = { ...I.foundation_rebar_layout_summary.parameters }, e.layout = p.build(I.foundation, ff.facts, e.parameters), Dn(e.layout)), e.layout;
}
function Dn(e) {
	let t = I.foundation, n = t.splice_study, r = n.preferred_stock_length_mm, i = I.foundation_rebar_layout_summary.parameters;
	if ([
		"phase_x_mm",
		"phase_y_mm",
		"axis_inset_mm",
		"edge_scope"
	].some((t) => e.parameters[t] !== i[t])) return;
	let a = n.scenarios.find((e) => e.limit_mm === r), o = t.passage_splice_refit.scenarios.find((e) => e.limit_mm === r), s = new Map(a.directions.flatMap((e) => e.rows.map((e) => [e.id, e]))), c = new Map(o.affected_rows.map((e) => [e.id, e])), l = new Map(o.straight_adjustments.map((e) => [[
		e.position,
		e.row_id,
		e.piece_index
	].join("/"), e.after_mm]));
	for (let t of e.rods) {
		if (t.position !== 1 && t.position !== 2) continue;
		let e = t.axis === "X", n = +!e, i = t.points_mm[0][2], a = [
			"fm1-splice",
			r,
			t.axis.toLowerCase(),
			t.fixed_mm,
			t.points_mm[0][n]
		].join("-"), o = s.get(a), u = c.get(t.id);
		if (!o) continue;
		let d = (t, n) => e ? [
			n,
			t,
			i
		] : [
			t,
			n,
			i
		];
		t.cutPaths = (u?.pieces_mm || o.pieces).map((e, n) => {
			let [r, o, s] = l.get([
				t.position,
				a,
				n
			].join("/")) || e, c = n === u?.bent_piece_index ? u.route.points_mm.map(([e, t]) => [
				e,
				t,
				i
			]) : [];
			return [
				d(r, o),
				...c,
				d(r, s)
			];
		});
	}
}
function On(e, t) {
	let n = En(), r = Cn;
	t[4] = X(e, "beamL", { visible: !1 }), t[5] = X(e, "beamPinExt", { visible: !1 }), t[8] = X(e, "beamPinInt", { visible: !1 });
	for (let i of n.rods) {
		let n = t[i.position];
		n.edgeAlpha = .98;
		for (let t of i.cutPaths || [i.points_mm]) for (let a = 1; a < t.length; a++) {
			let o = t[a - 1], s = t[a];
			r.solid && e.tube(n, o, s, i.diameter_mm / 2), e.line(n, o, s, "rebar:" + i.id);
		}
	}
	let i = X(e, "rebarChecks", { visible: J === "rebar" });
	for (let t of n.omissions) {
		let [n, r] = t.at_mm;
		e.line(i, [
			n - 70,
			r - 70,
			-60
		], [
			n + 70,
			r + 70,
			-60
		]), e.line(i, [
			n - 70,
			r + 70,
			-60
		], [
			n + 70,
			r - 70,
			-60
		]);
	}
	let a = e.addLayer("rebarSelected", [
		.95,
		.59,
		.16
	], {
		visible: J === "rebar",
		order: 21
	});
	if (r.selected) {
		let t = n.rods.find((e) => e.id === r.selected);
		if (t) {
			a.dependsOn = wn[t.position];
			for (let n of t.cutPaths || [t.points_mm]) e.rod(a, n, Math.max(14, t.diameter_mm));
		}
	}
}
function kn() {
	let e = Cn, t = q, n = t?.layers.get("rebarSelected");
	if (!n) return;
	n.vertices = [], n.edges = [];
	let r = e.layout?.rods.find((t) => t.id === e.selected);
	if (n.visible = !!r, r) {
		n.dependsOn = wn[r.position];
		for (let e of r.cutPaths || [r.points_mm]) t.rod(n, e, Math.max(14, r.diameter_mm));
	}
	t.commitLayer(n), t.request();
}
function An(e) {
	let t = Cn;
	if (En(), t.selected = t.layout.rods.some((t) => t.id === e) ? e : null, t.selected) {
		let n = t.layout.rods.find((t) => t.id === e);
		t.family !== "all" && +t.family !== n.position && (t.family = "all");
	}
	kn(), jn(), Nn();
}
function jn() {
	let e = B("rebar-tools");
	if (e.hidden = J !== "rebar", e.hidden) return;
	let t = Cn, n = En(), r = n.rods.filter((e) => t.family === "all" || e.position === +t.family);
	e.innerHTML = `<label>Показать позицию<select id="rebar-family"><option value="all">Все 8 позиций</option>${n.families.map((e) => `<option value="${e.position}" ${t.family === String(e.position) ? "selected" : ""}>${e.position}. ${Tn[e.position]}</option>`).join("")}</select></label><label class="rebar-element-control">Элемент схемы<select id="rebar-element"><option value="">Выбрать в 3D или из ${r.length} элементов</option>${r.map((e) => `<option value="${e.id}" ${e.id === t.selected ? "selected" : ""}>Поз.${e.position} · ${e.id}${e.axis === "X" || e.axis === "Y" ? " · " + e.axis : ""}</option>`).join("")}</select></label><label class="rebar-solid-control"><input type="checkbox" id="rebar-solid" ${t.solid ? "checked" : ""}> Показать Ø · схемно</label><button data-rebar-layout>Параметры ↗</button>       `, B("rebar-family").onchange = (e) => {
		t.family = e.target.value, t.selected = null;
		for (let [e, n] of Object.entries(wn)) q.layers.get(n).visible = t.family === "all" || +t.family == +e;
		kn(), Bl(), Q(), jn(), Nn(), q.request();
	}, B("rebar-element").onchange = (e) => An(e.target.value), B("rebar-solid").onchange = (e) => {
		t.solid = e.target.checked, Z("rebar");
	};
}
var Mn = "<p>У восточного простенка ворот согласованы прямые окончания. Оси до грани бетона служат для предварительного обмера. Защитный слой торца и отрезную длину определяет расчёт.</p><button data-gate-jamb>Узел ворот · поз. 6</button>";
function Nn() {
	let e = Cn, t = En(), n = t.rods.find((t) => t.id === e.selected);
	if (!n) {
		B("inspector").innerHTML = `<div class="eyebrow">КЖ-2 / КЖ-3 / КЖ-4</div><h3>Арматура всей плиты</h3><span class="status amber">Схема расположения</span><p>${t.rods.length} элементов схемы. Выберите позицию, отдельную линию в 3D или элемент из списка. Золотая подсветка — выбранная трасса.</p><div class="detail-list">${t.families.map((e) => `<div class="detail-row"><span>Поз.${e.position}</span><b>${e.count} в сцене</b></div>`).join("")}</div><div class="callout"><b>Схема не заменяет рабочий раскрой</b>Фазы, высотные контакты, стыки и анкеровка не установлены. Позиция 7 по всему периметру — гипотеза; крюки5/8 не построены. На ${t.omissions.length} случаях стоят метки проверки.</div><button data-rebar-layout>Все количества, параметры и пропуски ↗</button>${G("house_2", 7)}${G("house_2", 8)}${G("house_2", 9)}`;
		return;
	}
	let r = "foundation.Фм1.rebar." + n.position, i = t.families.find((e) => e.position === n.position);
	B("inspector").innerHTML = `<div class="eyebrow">ВЫБРАННЫЙ ЭЛЕМЕНТ / ${n.id}</div><h3>Поз.${n.position} · ${Tn[n.position]}</h3><span class="status amber">Осевая схема</span><div class="detail-list"><div class="detail-row">Сталь<b>${V(i.source_grade)} · Ø${n.diameter_mm}</b></div><div class="detail-row">Видимая линия<b>${U(n.visible_axis_length_mm, 3)} мм</b></div><div class="detail-row">Заготовка КЖ-4<b>${n.source_blank_length_mm ? U(n.source_blank_length_mm) + " мм" : "погонные метры"}</b></div><div class="detail-row">Количество проекта<b>${U(i.source_quantity)} ${vf(i.source_quantity_unit)}</b></div></div><p>${[5, 8].includes(n.position) ? "Показана размерная линия между крайними точками загибов." : "Длина линии схемы хранится отдельно от длины рабочей заготовки; нахлёсты, анкеровка и радиусы гибов не добавлены."}</p>${n.position === 4 ? `<p>Лапа: ${n.foot_direction === "towards_plate_field" ? "в поле плиты" : "от оси ростверка"}. Направление сверено по изображению сечения; это интерпретация рисунка.</p>` : ""}${n.position === 6 ? Mn : ""}${W(r + ".diameter", "Ø · КЖ-4")}${W(r + ".quantity", "Количество · КЖ-4")}<button data-rebar-element-details>Координаты, формулы и источники ↗</button><div class="callout"><b>Положение стержней</b>Отступы осевых линий и фазы — параметры сценария. Нельзя считать их автоматически рабочим защитным слоем и положением стыков.</div>`;
}
function Pn(e) {
	let t = En().families.find((t) => t.position === e), n = "foundation.Фм1.rebar." + e;
	B("inspector").innerHTML = `<div class="eyebrow">КЖ-3 / КЖ-4 / ПОЗ.${e}</div><h3>${Tn[e]}</h3><span class="status amber">Схема с открытыми привязками</span><div class="detail-list"><div class="detail-row">По ведомости<b>${U(t.source_quantity)} ${vf(t.source_quantity_unit)}</b></div><div class="detail-row">В общей схеме<b>${t.count} элементов</b></div><div class="detail-row">Заготовка<b>${t.source_blank_length_mm ? t.source_blank_length_mm + " мм" : "погонные метры"}</b></div></div><p>${[5, 8].includes(e) ? "В общей схеме показан размерный пролёт без крюков. Рабочая форма по одной разнице длин не назначается." : "Геометрическая схема и исходная ведомость сохранены отдельно. Фазы, стыки и контакты ещё требуют рабочей привязки."}</p>${e === 6 ? Mn : ""}${W(n + ".quantity", "Количество · КЖ-4")}${W(n + ".diameter", "Диаметр · КЖ-4")}${t.source_blank_length_mm ? W(n + ".length", "Заготовка · КЖ-4") : ""}<button data-rebar-layout>Параметры позиций ↗</button>${G("house_2", 8)}`;
}
function Fn() {
	let e = Cn, t = En(), n = e.selected ? t.rods.find((t) => t.id === e.selected)?.position : e.family === "all" ? 1 : +e.family;
	return `<svg class="plan-svg" viewBox="-1200 -17000 19500 19000" role="img" aria-label="План осевых линий арматуры"><g transform="scale(1,-1)"><polygon points="${I.foundation.slab.render_polygon_mm.map((e) => e.join(",")).join(" ")}" fill="var(--drawing-rebar-slab)" stroke="var(--drawing-rebar-edge)" stroke-width="25"/>${t.rods.filter((e) => e.position === n).map((t) => `<polyline points="${t.points_mm.map((e) => e.slice(0, 2).join(",")).join(" ")}" fill="none" stroke="${t.id === e.selected ? "var(--drawing-rebar-selected)" : "var(--drawing-rebar-rod)"}" stroke-width="${t.id === e.selected ? 65 : 14}"><title>${t.id}</title></polyline>`).join("")}</g><text x="0" y="1500" font-size="230" fill="var(--drawing-rebar-text)">Поз.${n} · сценарий</text></svg>`;
}
function In() {
	return `<div class="table-wrap"><table><thead><tr><th>Поз.</th><th>В сцене</th><th>КЖ-4</th></tr></thead><tbody>${En().families.map((e) => {
		let t = e.source_quantity_unit === "m" ? e.visible_axis_length_m : e.count;
		return `<tr><td>${e.position}<br><small>${Tn[e.position]}</small></td><td class="number updated">${U(t, 3)} ${vf(e.source_quantity_unit)}</td><td class="number"><del>${U(e.source_quantity)} ${vf(e.source_quantity_unit)}</del></td></tr>`;
	}).join("")}</tbody></table></div>`;
}
var Ln = {
	bar_axis: "До оси крайнего ряда",
	steel_face: "До наружной поверхности стали"
};
function Rn() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.mesh_seat_study, t = I.foundation.material_register.mesh_crossings;
		K("ФМ 1 / КЖ-2…4", "Посадка фиксатора между сетками", `
   <p>Сравниваются два прочтения размера ${W("foundation.Фм1.rebar_cover", U(e.cover_dimension_mm) + " мм")} по сечению 1–1. Направления каждой сетки соприкасаются после разведения по высоте. Лапы фиксатора лежат на нижней сетке. Высота по эскизу КЖ-4 ${W("foundation.Фм1.rebar.3.sketch_height", U(e.chair_height_mm) + " мм")} принята между осями лап и верха.</p>
   <div class="table-wrap"><table id="mesh-seat-comparison"><thead><tr><th>Откуда доходит размер 50 мм</th><th>От бетона до стали, мм</th><th>Просвет между сетками, мм</th><th>Доступно между осями фиксатора, мм</th><th>Верх выше места касания, мм</th></tr></thead><tbody>
   ${e.cases.map((e) => `<tr data-mesh-seat-row="${e.id}"><th><button data-mesh-seat-case="${e.id}">${Ln[e.id]} · 3D</button></th><td>${e.concrete_to_steel_mm.map((e) => U(e)).join(" / ")}</td><td>${U(e.mesh_clear_gap_mm)}</td><td>${U(e.possible_chair_axis_height_mm)}</td><td>${U(e.chair_overheight_mm)}</td></tr>`).join("")}</tbody></table></div>
   <p>В базовой раскладке ${U(t.lower)} пересечений нижней сетки и ${U(t.upper)} верхней. Для вязальной проволоки нужно определить, какие пересечения и опорные детали вяжутся, а также диаметр проволоки и длину на узел.</p>
   <p>В 3D показан один участок поля с локальным пересечением в центре. Маркер соединяет ось верха фиксатора с отметкой, при которой он коснулся бы верхней сетки снизу.</p>
   <div class="dialog-links">${G("house_2", 7, "КЖ-2 · установка фиксатора")}${G("house_2", 8, "КЖ-3 · сечение 1–1")}${G("house_2", 9, "КЖ-4 · эскиз поз. 3")}</div>`);
	});
}
function zn(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let t = q, n = I.foundation.mesh_seat_study, r = n.cases.find((t) => t.id === e);
		for (let e of t.layers.values()) e.visible = !1;
		let i = X(t, "meshSeatLower", { showEdges: !1 }), a = X(t, "meshSeatUpper", { showEdges: !1 }), o = X(t, "meshSeatChair", { showEdges: !1 }), s = X(t, "meshSeatOutline");
		for (let e of r.mesh_bars) {
			let n = e.position === 1 ? i : a;
			t.tube(n, ...e.points_mm, e.diameter_mm / 2, 24, n.id);
		}
		r.chair_points_mm.slice(1).forEach((e, i) => t.tube(o, r.chair_points_mm[i], e, n.chair_diameter_mm / 2, 24, o.id));
		let c = n.half_patch_mm, l = [
			[-c, -c],
			[c, -c],
			[c, c],
			[-c, c]
		], [u, d] = n.concrete_span_mm;
		for (let e of [u, d]) t.polyline(s, l.map((t) => [...t, e]), !0);
		for (let e of l) t.line(s, [...e, u], [...e, d]);
		let f = X(t, "meshSeatMarker"), p = n.chair_diameter_mm * 2, m = n.chair_diameter_mm * 2;
		for (let e of [r.target_chair_head_z_mm, r.chair_head_z_mm]) t.line(f, [
			0,
			m,
			e
		], [
			p,
			m,
			e
		], f.id);
		t.line(f, [
			p,
			m,
			r.target_chair_head_z_mm
		], [
			p,
			m,
			r.chair_head_z_mm
		], f.id);
		for (let e of [
			i,
			a,
			o,
			s,
			f
		]) t.commitLayer(e);
		t.labels = [], t.homeView = {
			target: [
				0,
				0,
				(u + d) / 2
			],
			yaw: -.34,
			pitch: .84,
			span: n.half_patch_mm * 3.3
		}, t.home(), B("scene-title").textContent = "Фиксатор · " + Ln[e].toLowerCase(), B("scene-status").textContent = "Проверка посадки", B("scene-notice").textContent = "Избыток высоты фиксатора " + U(r.chair_overheight_mm) + " мм.", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<p>Верх фиксатора на ${U(r.chair_overheight_mm)} мм выше отметки касания.</p><div class="buttons-row"><button id="mesh-seat-back">К общей схеме</button></div>`, B("mesh-seat-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>Посадка фиксатора</h3><p>Нижняя сетка синяя, верхняя зелёная, фиксатор оранжевый.</p><p>Просвет между сетками ${U(r.mesh_clear_gap_mm)} мм. При Ø${U(n.chair_diameter_mm)} между осями фиксатора доступно ${U(r.possible_chair_axis_height_mm)} мм.</p>${G("house_2", 8, "КЖ-3 · сечение")}${G("house_2", 9, "КЖ-4 · фиксатор")}`, F(t), Q(), t.request();
	});
}
function Bn() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.edge_link_study, t = e.current.phase, n = e.phase_rows.map((e) => e.full_edge), r = e.phase_rows.map((e) => e.free_edge), i = (e) => U(Math.min(...e)) + "–" + U(Math.max(...e)), a = (t) => Math.max(...t.rod_ids.map((t) => {
			let [n, r] = e.shifts_mm[t] || [0, 0];
			return Math.hypot(n, r);
		}));
		K("ФМ 1 / КЖ-2…4", "Краевые хомуты Фм 1 · позиция 7", `
   <p>На КЖ-3 у края показан шаг ${W("foundation.Фм1.edge_link_spacing", U(e.step_mm) + " мм")}. В КЖ-4 указано ${W("foundation.Фм1.rebar.7.quantity", U(e.issued.quantity) + " шт.")} с эскизом 400 × 220 мм и длиной ${W("foundation.Фм1.rebar.7.length", U(e.nominal_axis_length_mm) + " мм")}.</p>
   <div class="table-wrap"><table id="edge-link-counts"><thead><tr><th>Контур или схема</th><th>Периметр, м</th><th>Количество</th><th>Условие подсчёта</th></tr></thead><tbody>
   <tr><th>Исходный контур с дугой</th><td>${U(e.archive.perimeter_mm / 1e3, 3)}</td><td>${U(e.archive.stations_rounded_up)}</td><td>Длина / шаг с округлением вверх</td></tr>
   <tr><th>Действующий контур</th><td>${U(e.current.perimeter_mm / 1e3, 3)}</td><td>${U(e.current.stations_with_minimum_closed_step)}</td><td>Верхняя оценка при расстоянии от 200 мм по замкнутому контуру</td></tr>
   <tr><th>Базовая схема</th><td>${U(e.current.perimeter_mm / 1e3, 3)}</td><td>${U(t.full_edge)} / ${U(t.free_edge)}</td><td>Весь периметр / свободный край при фазе ${U(t.phase_mm)} мм</td></tr>
   <tr><th>Перебор ${U(e.phase_rows.length)} целых фаз</th><td>${U(e.current.perimeter_mm / 1e3, 3)}</td><td>${i(n)} / ${i(r)}</td><td>До проверки коллизий лап у углов</td></tr>
   </tbody></table></div>
   <p>Исходный периметр получен заменой хорды ${U(e.archive.chord_mm)} мм на подписанную дугу ${W("foundation.plan.arc_length_label", U(e.archive.arc_label_mm) + " мм")}. Совпадение с 336 объясняет порядок величины. По табличной массе единицы на 307 хомутов приходится ${U(e.current.mass_kg, 2)} кг, по ведомости ${U(e.issued.mass_kg, 2)} кг. Замкнутая раскладка и границы поз. 7 требуют отдельной привязки.</p>
   <h3>Углы и соседняя арматура</h3>
   <p>При 50 мм до крайних осей сеток для касания лап нужна высота между осями ${U(e.cover_cases[0].required_axis_height_mm)} мм. При 50 мм до стали нужна высота ${U(e.cover_cases[1].required_axis_height_mm)} мм. Во второй примерке хомуты с высотой 220 мм получают по ${U(e.cover_cases[1].lower_gap_mm)} мм просвета к сеткам до разнесения.</p>
   <p>При общей высоте лап найдено ${U(e.flat_counts.penetrations[7])} пересекающихся пар. В пробе лапы разных направлений подняты и опущены на 4 мм. Минимальный слой бетона над габаритом хомута в этой пробе ${U(e.corner_min_cover_mm)} мм.</p>
   <div class="table-wrap"><table id="edge-link-corners"><thead><tr><th>Угол X / Y, мм</th><th>Пересечения на одной высоте</th><th>После разнесения</th><th>Макс. сдвиг в плане, мм</th><th>Крупный план</th></tr></thead><tbody>
   ${e.corners.map((e) => `<tr><th>${e.point_mm.map((e) => U(e)).join(" / ")}</th><td>${U(e.flat_pairs)}</td><td>${U(e.adjusted_pairs)}</td><td>${U(a(e))}</td><td><button data-edge-link-corner="${e.id}">Угол в 3D</button></td></tr>`).join("")}
   </tbody></table></div>
   <p>После разнесения между хомутами остаются ${U(e.trial_counts.tangencies[7])} касаний. В соседней арматуре обнаружено ${U(e.trial_counts.penetrations[4])} пересечений с поз. 4. Рабочие радиусы гибов, шаг в углах, защитный слой и примыкания к ростверку открыты.</p>
   <button data-edge-link-beam>Пересечение с поз. 4 · 3D</button>
   <div class="dialog-links">${G("house_2", 7, "КЖ-2 · контур")}${G("house_2", 8, "КЖ-3 · сечение 3–3")}${G("house_2", 9, "КЖ-4 · поз. 7")}</div>`);
	});
}
var Vn = {
	layout: "Базовая осевая схема",
	bar_axis_x: "До оси сетки · опора на ряд X",
	bar_axis_y: "До оси сетки · опора на ряд Y",
	steel_face_x: "До стали сетки · опора на ряд X",
	steel_face_y: "До стали сетки · опора на ряд Y",
	separated: "Разнесение и сдвиг фазы"
};
function Hn() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.beam_starter_study, t = e.phase_rows.map((e) => e.external + e.internal), n = [
			e.baseline,
			...e.seats,
			e.separated
		];
		K("ФМ 1 / КЖ-3 И КЖ-4", "Г-образные стержни ростверка · позиция 4", `
   <p>Сталь ${W("foundation.Фм1.rebar.4.diameter", "Ø" + e.dia_mm)} А500С. Эскиз ${e.rise_mm} × ${e.foot_mm} мм, заготовка ${W("foundation.Фм1.rebar.4.length", e.stock_length_mm + " мм")}. В наружных ростверках лапы направлены в поле, во внутренних — от оси в обе стороны.</p>
   <div class="table-wrap"><table id="beam-starter-quantities"><thead><tr><th>Раскладка</th><th>Детали</th><th>Длина, м</th><th>Масса, кг</th></tr></thead><tbody>
   ${[
			["КЖ-4", e.issued],
			["Базовая схема", e.current],
			["Пробная фаза " + e.separated.phase_mm + " мм", e.trial_quantity]
		].map(([e, t]) => `<tr><th>${e}</th><td>${U(t.count)}</td><td>${U(t.blank_total_m, 3)}</td><td>${U(t.mass_kg, 2)}</td></tr>`).join("")}</tbody></table></div>
   <p>В базовой схеме ${U(e.current.by_kind.external)} детали снаружи и ${U(e.current.by_kind.internal)} внутри. Перебор фаз на шаге ${e.pitch_mm} мм дал ${U(Math.min(...t))}–${U(Math.max(...t))} деталей. Окончания и углы требуют рабочей раскладки.</p>
   <h3>Посадка на нижнюю сетку и пересечения</h3>
   <div class="table-wrap"><table id="beam-starter-seats"><thead><tr><th>Положение лапы</th><th>Ось лапы, Z мм</th><th>До верха бетона от торца, мм</th><th>Пары с поз. 6</th><th>Пары с поз. 7</th></tr></thead><tbody>
   ${n.map((e) => `<tr data-beam-seat-row="${e.id}"><th>${e.sample ? `<button data-beam-starter-case="${e.id}">${Vn[e.id]} · 3D</button>` : Vn[e.id]}</th><td>${U(e.foot_axis_z_mm)}</td><td>${U(e.beam_top_to_cut_tip_mm)}</td><td>${U(e.contacts.penetrations[6] || 0)}</td><td>${U(e.contacts.penetrations[7] || 0)}</td></tr>`).join("")}</tbody></table></div>
   <p>В последней пробе продольные стержни поз. 6 отодвинуты от осей вертикалей на сумму радиусов ${U(e.longitudinal_side_move_mm)} мм. Фаза поз. 4 смещена до ${U(e.separated.phase_mm)} мм, лапы подняты до контакта с верхним рядом нижней сетки при ориентире 50 мм до оси. Остаются пересечения с продольными стержнями на примыканиях, с верхней сеткой и между деталями поз. 4. Требуют решения защитный слой у торца, гибы, стыки, шпильки и проходки.</p>
   <div class="dialog-links">${G("house_2", 8, "КЖ-3 · сечения 2–2 и 4–4")}${G("house_2", 9, "КЖ-4 · поз. 4")}</div>`);
	});
}
function Un(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let t = q, n = I.foundation, r = n.beam_starter_study, i = e === "layout" ? r.baseline : r.separated, a = i.sample;
		for (let e of t.layers.values()) e.visible = !1;
		let o = Object.fromEntries([
			1,
			2,
			4,
			6,
			7
		].map((e) => [e, X(t, "beamStarter" + e, { showEdges: !1 })])), s = X(t, "beamStarterConcrete");
		for (let e of a.profiles) {
			let n = o[e.position];
			e.points_mm.slice(1).forEach((r, i) => t.tube(n, e.points_mm[i], r, e.diameter_mm / 2, 16, n.id));
		}
		let [c, l, u] = r.concrete_z_mm;
		for (let e of [c, l]) t.polyline(s, pf.map((t) => [...t, e]), !0);
		let [d, f, , p, m] = a.window_mm;
		for (let e of n.plinth.disjoint_rectangles_mm) {
			let [n, r, i, a] = e.map(Number), [o, c, l, h] = [
				Math.max(n, d),
				Math.max(r, f),
				Math.min(i, p),
				Math.min(a, m)
			];
			o < l && c < h && t.polyline(s, [
				[
					o,
					c,
					u
				],
				[
					l,
					c,
					u
				],
				[
					l,
					h,
					u
				],
				[
					o,
					h,
					u
				]
			], !0);
		}
		for (let e of [...Object.values(o), s]) t.commitLayer(e);
		t.labels = [], t.homeView = {
			target: a.focus_mm,
			yaw: -.58,
			pitch: .78,
			span: 1160
		}, t.home(), B("scene-title").textContent = "Поз. 4 · " + Vn[e], B("scene-status").textContent = "Проверка посадки", B("scene-notice").textContent = "Прямые участки стержней по типовым сечениям КЖ-3.", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<p>Фаза ${i.phase_mm} мм. От торца поз. 4 до верха ростверка ${U(i.beam_top_to_cut_tip_mm)} мм.</p><div class="buttons-row"><button data-beam-starter-case="${e === "layout" ? "separated" : "layout"}">${e === "layout" ? "Пробное разнесение" : "Базовая схема"}</button><button id="beam-starter-back">К общей схеме</button></div>`, B("beam-starter-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>Сопряжение ростверка с плитой</h3><p>Сталь поз. 4 показана красным, продольные стержни — жёлтым, краевой хомут — синим. Нижняя сетка серая, верхняя зелёная.</p>${G("house_2", 8, "КЖ-3 · сечение")}${G("house_2", 9, "КЖ-4 · эскиз")}`, F(t), Q(), t.request();
	});
}
function Wn(e, t = !0) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let n = q, r = I.foundation.edge_link_study, i = r.corners.find((t) => t.id === e), a = i ? null : r.trial_contacts.find((e) => e.position === 4 && e.gap_mm < 0), o = i ? i.rod_ids : a.ids, s = r.profiles.filter((e) => o.includes(e.id));
		for (let e of n.layers.values()) e.visible = !1;
		let c = X(n, "edgeLinksX", { showEdges: !1 }), l = X(n, "edgeLinksY", { showEdges: !1 }), u = X(n, "edgeLinksConcrete"), d = X(n, "edgeLinksBeam", { showEdges: !1 });
		for (let e of s) {
			let i = t ? r.shifts_mm[e.id] ?? [
				0,
				0,
				0
			] : [
				0,
				0,
				0
			], a = e.points_mm.map((e) => e.map((e, t) => e + i[t])), o = a[0][0] === a[1][0] ? l : c;
			a.slice(1).forEach((t, r) => n.tube(o, a[r], t, e.diameter_mm / 2, 16, o.id));
		}
		if (a) {
			let e = r.other_collision_bars.find((e) => e.id === a.ids[1]);
			e.points_mm.slice(1).forEach((t, r) => n.tube(d, e.points_mm[r], t, e.diameter_mm / 2, 16, d.id));
		}
		for (let e of r.concrete_z_mm) n.polyline(u, pf.map((t) => [...t, e]), !0);
		for (let e of [
			c,
			l,
			u,
			d
		]) n.commitLayer(e);
		let f = i ? i.point_mm : s[0].points_mm[1].slice(0, 2);
		n.labels = [], n.homeView = {
			target: [...f, -650],
			yaw: -.58,
			pitch: .88,
			span: 1350
		}, n.home(), B("scene-title").textContent = a ? "Хомут и стержень поз. 4" : "Краевые хомуты · " + (t ? "разнесение лап" : "одна высота лап"), B("scene-status").textContent = "Проверка посадки", B("scene-notice").textContent = "Прямые осевые участки по эскизу КЖ-4.", B("experience-tools").innerHTML = "";
		let p = i ? `${U(t ? i.adjusted_pairs : i.flat_pairs)} пересекающихся пар хомутов в этом углу.` : `Проверка огибающих хомута ${a.ids[0]} и стержня поз. 4 ${a.ids[1]}.`;
		B("rebar-tools").innerHTML = `<p>${p}</p><div class="buttons-row">${i ? `<button id="edge-link-toggle">${t ? "Одна высота лап" : "Разнести лапы"}</button>` : ""}<button id="edge-link-back">К общей схеме</button></div>`, i && (B("edge-link-toggle").onclick = () => Wn(e, !t)), B("edge-link-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>${a ? "Проверка стержня ростверка" : "Посадка краевых хомутов"}</h3><p>Синим и оранжевым показаны хомуты двух направлений. Сталь ростверка показана красным.</p>${G("house_2", 8, "КЖ-3 · сечение")}${G("house_2", 9, "КЖ-4 · хомут")}`, F(n), Q(), n.request();
	});
}
var Gn = {
	axis: "До осей крайних точек загибов",
	steel: "По наружному габариту стали"
}, Kn = {
	5: "Наружный ростверк",
	8: "Внутренний ростверк"
};
function qn() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.beam_pin_study;
		K("ФМ 1 / КЖ-3 И КЖ-4", "Шпильки ростверков · позиции 5 и 8", `
   <p>КЖ-3 показывает шпильки в двух ярусах с шагом 400 мм. На КЖ-4 подписаны поперечные габариты между крайними точками загибов и полные длины заготовок. Радиусы и длины прямых возвратов на эскизе без размеров.</p>
   <div class="table-wrap"><table id="beam-pin-quantities"><thead><tr><th>Поз.</th><th>Габарит / заготовка, мм</th><th>КЖ-4, шт. / кг</th><th>Базовая схема, шт. / кг</th><th>По всем целым фазам, шт.</th></tr></thead><tbody>
   ${Object.entries(e.quantity).map(([e, t]) => `<tr data-pin-quantity="${e}"><th>${e} · ${Kn[e]}</th><td>${t.span_mm} / ${t.blank_mm}</td><td>${t.issued.count} / ${U(t.issued.mass_kg, 2)}</td><td>${t.model.count} / ${U(t.model.mass_kg, 2)}</td><td>${t.phase_range.join("–")}</td></tr>`).join("")}</tbody></table></div>
   <h3>Примерка загибов вокруг поз. 6</h3>
   <div class="table-wrap"><table id="beam-pin-profiles"><thead><tr><th>Отсчёт размера</th><th>Радиус оси загиба, мм</th><th>Длина возврата, мм</th><th>Просвет крюка у поз. 6, мм</th><th>До боковой грани, мм</th><th>Сечения в 3D</th></tr></thead><tbody>
   ${e.comparisons.map((e) => {
			let t = e.profiles[5];
			return `<tr data-pin-convention="${e.id}"><th>${Gn[e.id]}</th><td>${U(t.hook_axis_radius_mm)}</td><td>${U(t.return_mm, 3)}</td><td>${U(t.radial_clearance_to_bar_mm)}</td><td>${U(e.coordination.minimum_side_cover_mm[5])}</td><td>${[5, 8].map((t) => `<button data-beam-pin-case="${e.id}" data-pin-pos="${t}">Поз. ${t}</button>`).join(" ")}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>Обе примерки используют полуокружности и центры продольных стержней после бокового разнесения на ${U(e.longitudinal_side_move_mm)} мм. При фазах ${e.pin_phase_mm} мм для шпилек и ${e.starter_phase_mm} мм для вертикалей огибающие поз. 5 и 8 проходят вне поз. 4 и охватывают обе продольные оси на каждом месте.</p>
   <p>В угловой пробе сдвинуты ${Object.keys(e.corner_trial.shifts_mm).length} шпилек. Минимальный шаг вдоль ростверка ${e.corner_trial.minimum_pitch_mm} мм, просвет у продольной арматуры от ${e.corner_trial.coordination.minimum_radial_clearance_mm} мм. Рабочие углы и размеры загибов требуют деталировки.</p>
   ${e.corner_trial.sample.aligned.length ? "<button data-beam-pin-corner=\"aligned\">Угловая проба в 3D</button>" : ""}
   <div class="dialog-links">${G("house_2", 8, "КЖ-3 · сечения 2–2 и 4–4")}${G("house_2", 9, "КЖ-4 · поз. 5 и 8")}</div>`);
	});
}
function Jn(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let t = q, n = I.foundation.beam_pin_study.corner_trial;
		for (let e of t.layers.values()) e.visible = !1;
		let r = X(t, "pinCasePins", { showEdges: !1 }), i = X(t, "pinCaseTurning", { showEdges: !1 }), a = X(t, "pinCaseConcrete");
		for (let a of n.sample[e]) {
			let [e, n] = a.points_mm, o = e[0] === n[0] ? i : r;
			a.points_mm.slice(1).forEach((e, n) => t.tube(o, a.points_mm[n], e, a.diameter_mm / 2, 16, o.id));
		}
		for (let e of [-500, -130]) for (let n of I.foundation.plinth.boundary_edges_mm) t.line(a, [...n[0].map(Number), e], [...n[1].map(Number), e]);
		for (let e of [
			r,
			i,
			a
		]) t.commitLayer(e);
		t.labels = [], t.homeView = {
			target: n.sample_focus_mm,
			yaw: -.66,
			pitch: .7,
			span: 1150
		}, t.home(), B("scene-title").textContent = "Угол наружного ростверка · поз. 5", B("scene-status").textContent = "Проверка пересечений", B("scene-notice").textContent = e === "aligned" ? "Шпильки соседних ростверков на одной высоте." : "Шпильки приподняты на 4 мм и опущены на 5 мм.", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<div class="buttons-row"><button data-beam-pin-corner="${e === "aligned" ? "offset" : "aligned"}">${e === "aligned" ? "Разнести по высоте" : "Одна высота"}</button>
   <button id="beam-pin-back">К общей схеме</button></div>`, B("beam-pin-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>Шпильки двух направлений</h3><p>В показанном углу проверены верхний и нижний ярусы. Высоты относятся к угловой пробе.</p>${G("house_2", 8, "КЖ-3 · сечения")}${G("house_2", 9, "КЖ-4 · эскиз")}`, F(t), Q(), t.request();
	});
}
function Yn(e, t) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let n = q, r = I.foundation.beam_pin_study.comparisons.find((t) => t.id === e), i = r.samples[t], a = r.profiles[t];
		for (let e of n.layers.values()) e.visible = !1;
		let o = X(n, "pinCasePins", { showEdges: !1 }), s = X(n, "pinCaseLong", { showEdges: !1 }), c = X(n, "pinCaseStarters", { showEdges: !1 }), l = X(n, "pinCaseConcrete");
		for (let e of [...i.pins, ...i.context]) {
			let r = e.position === t ? o : e.position === 6 ? s : c;
			e.points_mm.slice(1).forEach((t, i) => n.tube(r, e.points_mm[i], t, e.diameter_mm / 2, 16, r.id));
		}
		let [u, d] = i.focus_mm, f = i.station_axis, p = H("foundation.Фм1." + (t === 5 ? "external" : "internal") + "_beam_width") / 2, m = f === 0 ? [
			[u - 250, d - p],
			[u + 250, d - p],
			[u + 250, d + p],
			[u - 250, d + p]
		] : [
			[u - p, d - 250],
			[u + p, d - 250],
			[u + p, d + 250],
			[u - p, d + 250]
		];
		for (let e of [-500, -130]) n.polyline(l, m.map((t) => [...t, e]), !0);
		for (let e of [
			o,
			s,
			c,
			l
		]) n.commitLayer(e);
		n.labels = [], n.homeView = {
			target: i.focus_mm,
			yaw: f === 0 ? -.6 : .97,
			pitch: .54,
			span: 1050
		}, n.home(), B("scene-title").textContent = Kn[t] + " · поз. " + t, B("scene-status").textContent = "Примерка шпильки", B("scene-notice").textContent = Gn[e] + ".", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<p>Радиус оси ${U(a.hook_axis_radius_mm)} мм. Просвет к продольному стержню ${U(a.radial_clearance_to_bar_mm)} мм.</p><div class="buttons-row">
   <button data-beam-pin-case="${e === "axis" ? "steel" : "axis"}" data-pin-pos="${t}">${Gn[e === "axis" ? "steel" : "axis"]}</button>
   <button id="beam-pin-back">К общей схеме</button></div>`, B("beam-pin-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>${Kn[t]}</h3><p>Фиолетовые шпильки охватывают жёлтые продольные стержни поз. 6. Стойки поз. 4 показаны красным.</p>${G("house_2", 8, "КЖ-3 · сечение")}${G("house_2", 9, "КЖ-4 · эскиз")}`, F(n), Q(), n.request();
	});
}
var Xn = {
	overview: "Все трассы",
	corner: "Южный угол",
	junction: "Примыкание по оси Е"
};
function Zn() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.beam_longitudinal_study, t = e.trial, n = e.internal_ends.filter((e) => !e.opening_id), r = n.map((e) => e.centreline_gap_mm);
		K("ФМ 1 / КЖ-2…4", "Продольная арматура ростверков · позиция 6", `
   <p>По КЖ-3 четыре стержня на сечение, по два в каждом ярусе. На КЖ-4 указаны Ø8 А500С и погонная длина. Отметки осей в модели −0,220 и −0,420 м.</p>
   ${Mn}
   <div class="table-wrap"><table id="longitudinal-quantities"><thead><tr><th>Раскладка</th><th>Длина, м</th><th>Масса, кг</th><th>Трассы</th></tr></thead><tbody>
   <tr><th>Ведомость КЖ-4</th><td>${U(e.issued.length_m)}</td><td>${U(e.issued.mass_kg, 3)}</td><td>—</td></tr>
   <tr><th>Базовая схема</th><td>${U(e.baseline.length_m)}</td><td>${U(e.baseline.mass_kg, 3)}</td><td>${e.baseline.trace_count}</td></tr>
   <tr><th>Проба с сопряжениями</th><td>${U(t.length_m, 3)}</td><td>${U(t.mass_kg, 3)}</td><td>${t.paths.length}</td></tr>
   </tbody></table></div>
   <p>Сопряжение осей в наружных углах даёт те же ${U(t.orthogonal_m)} м. При пробном радиусе по оси ${t.bend_radius_mm} мм получено ${t.bend_count} загибов. До боковых граней остаётся от ${U(t.side_cover_mm)} мм. У ${n.length} торцов внутренних трасс расстояние до соседней оси ${U(Math.min(...r), 3)}–${U(Math.max(...r), 3)} мм. Рабочие примыкания, анкеровка и загибы требуют привязки.</p>
   <p>Обе прямые продольные оси проходят через загибы ${e.pin_support.pins_on_two_straight_axes} из ${e.pin_support.checked_pins} шпилек. Угловые шпильки из оставшихся позиций требуют увязки с поворотами продольных трасс.</p>
   <div class="buttons-row">${Object.entries(Xn).map(([e, t]) => `<button data-longitudinal-view="${e}">${t} · 3D</button>`).join("")}</div>
   <h3>Чувствительность расхода к стыкам</h3>
   <p>До количества КЖ-4 остаётся ${U(t.remaining_to_issued_m, 3)} м. В таблице приведены нижние оценки по длине. Прямые зоны стыков, анкеровка и остатки мерных стержней открыты. Деталь 600 мм на КЖ-2 относится к полевым сеткам Ø12.</p>
   <div class="table-wrap"><table id="longitudinal-stock"><thead><tr><th>Предел детали, м</th><th>Пробная длина стыка, мм</th><th>Отрезки, от</th><th>Стыки, от</th><th>Длина, от, м</th></tr></thead><tbody>
   ${e.stock_sensitivity.map((e) => `<tr><td>${e.stock_mm / 1e3}</td><td>${e.test_overlap_mm}</td><td>${e.minimum_pieces}</td><td>${e.minimum_joints}</td><td>${U(e.minimum_length_m, 3)}</td></tr>`).join("")}</tbody></table></div>
   <div class="dialog-links">${G("house_2", 7, "КЖ-2 · план ростверков")}${G("house_2", 8, "КЖ-3 · сечения")}${G("house_2", 9, "КЖ-4 · поз. 6")}</div>`);
	});
}
function Qn(e, t = !0) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let n = q, r = I.foundation, i = r.beam_longitudinal_study, a = i.views[e];
		for (let e of n.layers.values()) e.visible = !1;
		let o = X(n, "longitudinalUpper", { showEdges: !1 }), s = X(n, "longitudinalLower", { showEdges: !1 }), c = X(n, "longitudinalConcrete"), l = (e) => {
			let t = e[0][2] > -300 ? o : s;
			e.slice(1).forEach((r, a) => n.tube(t, e[a], r, i.trial.diameter_mm / 2, 12, t.id));
		};
		if (a) for (let e of t ? a.trial_paths_mm : a.baseline_paths_mm) l(e);
		else for (let e of i.trial.paths) for (let t of e.parts) {
			if (t.kind === "line") {
				l(t.points_mm);
				continue;
			}
			let e = t.points_mm[0], n = t.points_mm[2], r = t.centre_mm;
			l(Array.from({ length: 9 }, (t, i) => r.map((t, r) => t + (e[r] - t) * Math.cos(i * Math.PI / 16) + (n[r] - t) * Math.sin(i * Math.PI / 16))));
		}
		let u = a ? a.concrete_edges_mm : r.plinth.boundary_edges_mm;
		for (let e of u) n.line(c, [...e[0].map(Number), -130], [...e[1].map(Number), -130]);
		for (let e of [
			o,
			s,
			c
		]) n.commitLayer(e);
		n.labels = [], n.homeView = a ? {
			target: [...a.centre_mm, -280],
			yaw: -.66,
			pitch: .85,
			span: 1740
		} : {
			target: [
				7e3,
				7900,
				-280
			],
			yaw: -.45,
			pitch: 1.28,
			span: 20500
		}, n.home(), B("scene-title").textContent = Xn[e] + " · поз. 6", B("scene-status").textContent = t ? "Проба сопряжений" : "Прямые оси", B("scene-notice").textContent = e === "junction" ? "У внутренних ветвей показаны торцы перед примыканием." : "Синим и жёлтым показаны оси двух ярусов. У восточного простенка ворот оси доведены до грани бетона для предварительного обмера. Рабочая длина стержней уточняется расчётом.", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<div class="buttons-row">${a ? `<button id="longitudinal-toggle">${t ? "Прямые оси" : "Показать сопряжения"}</button>` : ""}
   <button id="longitudinal-back">К общей схеме</button></div>`, a && (B("longitudinal-toggle").onclick = () => Qn(e, !t)), B("longitudinal-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>${Xn[e]}</h3><p>Наружные оси соединены по углам. Разрывы под проёмами и торцы внутренних ветвей видны в модели.</p>${G("house_2", 7, "КЖ-2 · план")}${G("house_2", 9, "КЖ-4 · ведомость")}`, F(n), Q(), n.request();
	});
}
var $n = {
	source_return: "Верхний уступ КЖ-2",
	free_upper_side: "Верхний свободный участок восточной кромки"
}, er = {
	baseline: "Поле 200 мм",
	replacement: "Замена в полосе",
	supplement: "Добавка к полю 200 мм"
};
function tr() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.edge_mesh_study;
		K("ФМ 1 / КЖ-2 И КЖ-3", "Верхняя сетка у края · шаг 150 мм", `
   <p>На КЖ-2 сечение 3–3 пересекает северный участок восточной кромки. На КЖ-3 выноска «поз. 2 ш.150» указывает на оба направления верхней сетки. Граница полосы в плане открыта.</p>
   <p>Ширина полосы ${e.width_mm} мм принята для сравнения по длине лапы хомута поз. 7. Для одной границы сохранён диапазон Y исходного верхнего уступа. Вторая охватывает весь верхний свободный участок кромки. Исходное положение кромки X = ${U(e.historic_edge_x_mm)} мм, действующее X = ${U(e.recent_edge_x_mm)} мм.</p>
   <div class="table-wrap"><table id="edge-mesh-quantities"><thead><tr><th>Граница и вариант</th><th>Вся верхняя сетка, м</th><th>Добавка, м</th><th>Добавка, кг</th><th>Торцы на переходе</th><th>3D</th></tr></thead><tbody>
   ${e.zones.map((e) => `<tr><th colspan="6">${$n[e.id]} · Y ${U(e.bounds_mm[1])}–${U(e.bounds_mm[3])} мм</th></tr>${e.variants.map((t) => `<tr data-edge-mesh-row="${e.id}-${t.id}"><th>${er[t.id]}</th><td>${U(t.total_m, 3)}</td><td>${U(t.delta_m, 3)}</td><td>${U(t.delta_mass_kg, 3)}</td><td>${U(t.seam_ends.length)}</td><td><button data-edge-mesh-zone="${e.id}" data-edge-mesh-mode="${t.id}">Открыть</button></td></tr>`).join("")}`).join("")}</tbody></table></div>
   <p>При замене шаг внутри полосы 150 мм в обоих направлениях. При добавке сохранены все оси полевой сетки, шаги в полосе 50–150 мм. Совпадающие отрезки учтены один раз. В таблице приведена чистая длина. Нахлёсты, анкеровка торцов и рабочая граница сгущения остаются открытыми.</p>
   <div class="dialog-links">${G("house_2", 7, "КЖ-2 · выноска сечения")}${G("house_2", 8, "КЖ-3 · сечение 3–3")}${G("house_2", 9, "КЖ-4 · ведомость")}</div>`);
	});
}
function nr(e, t) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let n = q, r = I.foundation.edge_mesh_study.zones.find((t) => t.id === e), i = r.variants.find((e) => e.id === t);
		for (let e of n.layers.values()) e.visible = !1;
		let a = X(n, "edgeMeshX", { showEdges: !1 }), o = X(n, "edgeMeshY", { showEdges: !1 }), s = X(n, "edgeMeshOutline"), c = X(n, "edgeMeshEnds", { showEdges: !1 });
		for (let e of i.preview) {
			let [t, r] = e.points_mm, i = t[0] === r[0] ? o : a;
			n.tube(i, t, r, e.diameter_mm / 2, 12, i.id);
		}
		for (let e of i.seam_ends) {
			let [t, r, i] = e.point_mm;
			e.axis === "X" ? n.tube(c, [
				t,
				r - 17,
				i + 10
			], [
				t,
				r + 17,
				i + 10
			], 3, 8, c.id) : n.tube(c, [
				t - 17,
				r,
				i + 10
			], [
				t + 17,
				r,
				i + 10
			], 3, 8, c.id);
		}
		let [l, u, d, f] = r.bounds_mm, p = H("foundation.Фм1.top_elevation") * 1e3;
		n.polyline(s, [
			[
				l,
				u,
				p
			],
			[
				d,
				u,
				p
			],
			[
				d,
				f,
				p
			],
			[
				l,
				f,
				p
			]
		], !0);
		for (let e of [
			a,
			o,
			c,
			s
		]) n.commitLayer(e);
		n.labels = [], n.homeView = {
			target: [
				l - 100,
				(u + f) / 2 - 40,
				-560
			],
			yaw: -.63,
			pitch: 1.2,
			span: (f - u) * 1.24
		}, n.home(), B("scene-title").textContent = $n[e], B("scene-status").textContent = er[t], B("scene-notice").textContent = "Рамка показывает пробную границу сгущения. Красные метки показывают торцы на переходе.", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<p>К полевой раскладке ${U(i.delta_m, 3)} м. Торцы на переходе ${i.seam_ends.length}.</p><div class="buttons-row">
   ${r.variants.filter((e) => e.id !== t).map((t) => `<button data-edge-mesh-zone="${e}" data-edge-mesh-mode="${t.id}">${er[t.id]}</button>`).join("")}
   <button id="edge-mesh-back">К общей схеме</button></div>`, B("edge-mesh-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>${er[t]}</h3><p>Синий цвет показывает направление X, зелёный — Y.</p>${G("house_2", 8, "КЖ-3 · сечение 3–3")}`, F(n), Q(), n.request();
	});
}
function rr() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.splice_study, t = e.scenarios[0], n = e.scenarios[1], r = t.stock_comparison.find((e) => e.blanks < t.pooled_stock.count), i = t.directions.flatMap((e) => e.disjoint_forced_pairs), a = i[0];
		K("ФМ 1 / КЖ-2 И КЖ-4", "Нахлёсты полевых сеток Фм 1", `
   <p>Длина нахлёста ${W("foundation.Фм1.lap_length", U(e.lap_length_mm) + " мм")}, чистый промежуток между нахлёстами соседних рядов ${W("foundation.Фм1.lap_min_stagger", U(e.clear_between_laps_mm) + " мм")}. В каждом ярусе ${U(t.per_mesh.projected_without_laps_m)} м непрерывных линий. В КЖ-4 указано по ${U(e.issued_lengths_m[0])} м.</p>
   <div class="table-wrap"><table id="fm1-splice-summary"><thead><tr><th>Предел детали</th><th>Деталей на сетку</th><th>Стыков на сетку</th><th>Сталь на стыки, м</th><th>Всего на сетку, м</th><th>Заготовок на две сетки</th><th>Остаток, м</th></tr></thead><tbody>
   ${e.scenarios.map((e) => {
			let t = e.per_mesh, n = e.pooled_stock;
			return `<tr data-fm1-splice-row="${e.limit_mm}"><th><button data-fm1-splice-view="${e.limit_mm}">${U(e.limit_mm / 1e3)} м · 3D</button></th><td>${U(t.pieces)}</td><td>${U(t.laps)}</td><td>${U(t.added_lap_m, 3)}</td><td>${U(t.cut_length_m, 3)}</td><td>${U(n.count)}</td><td>${U(n.offcut_m, 3)}</td></tr>`;
		}).join("")}
   </tbody></table></div>
   <p>Для 6 м найдено ${U(i.length)} пар без общих стержней, где разбежка требует добавить стык. Например, при X = ${a.stations_mm.map((e) => U(e)).join(" и ")} мм первые нахлёсты двух рядов можно разнести максимум на ${U(a.max_start_separation_mm)} мм при нужных ${U(e.lap_length_mm + e.clear_between_laps_mm)} мм. Вместе с ${U(t.per_mesh.arithmetical_minimum_laps)} стыками по длинам это даёт ${U(t.per_mesh.stagger_lower_bound)} на сетку.</p>
   <p>Для 6 м показана раскладка с минимальным числом стыков. ${r ? `В ещё одной шестиметровой пробе по ${U(r.laps)} стыков, а на обе сетки уходит ${U(r.blanks)} заготовки. ` : ""}В раскрое принят нулевой припуск на рез. Для 12 м длина деталей на две сетки вместе ${U(n.both_meshes.cut_length_m, 3)} м.</p>
   <h3>Привязки у проходок в плане</h3>
   <div class="table-wrap"><table id="fm1-splice-sleeves"><thead><tr><th>Предел детали</th><th>Гильза</th><th>Рядов в базовой сетке</th><th>Рядов до / после увязки</th><th>Нахлёстов до / после</th><th>Просвет до нахлёста после, мм</th></tr></thead><tbody>
   ${e.scenarios.map((e) => e.sleeve_checks_before.filter((e) => e.lap_ids.length || e.baseline_row_ids.length !== e.trial_row_ids.length).map((t) => {
			let n = e.sleeve_checks.find((e) => e.id === t.id);
			return `<tr><td>${U(e.limit_mm / 1e3)} м</td><td><button data-fm1-splice-view="${e.limit_mm}" data-fm1-splice-site="${V(t.id)}">${V(t.id)} · 3D</button></td><td>${U(t.baseline_row_ids.length)}</td><td>${U(t.trial_row_ids.length)} / ${U(n.trial_row_ids.length)}</td><td>${U(t.lap_ids.length)} / ${U(n.lap_ids.length)}</td><td>${U(n.minimum_lap_gap_mm, 3)}</td></tr>`;
		}).join("")).join("")}</tbody></table></div>
   <p>У К1-4 изменена сторона бокового смещения стержня. У К1-5 перенесены два нахлёста одного ряда. Положение гильз взято по текущим ориентирам. Рабочие допуски, зоны стыков, усиления у проходок и зона шага 150 мм открыты. Для поставки предварительно выбраны прутки по ${U(e.preferred_stock_length_mm / 1e3)} м.</p>
   <div class="dialog-links">${G("house_2", 7, "КЖ-2 · деталь нахлёста")}${G("house_2", 9, "КЖ-4 · ведомость")}</div>`);
	});
}
function ir(e, t = 1, n = null) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "rebar", () => {
		let r = q, i = I.foundation, a = i.splice_study, o = a.scenarios.find((t) => t.limit_mm === e), s = i.mesh_seat_study, [c, l] = s.concrete_span_mm, u = s.cases[0].axes_mm, d = t === 1 ? "lower" : "upper";
		for (let e of r.layers.values()) e.visible = !1;
		let f = X(r, "fm1SpliceSteel", { showEdges: !1 }), p = X(r, "fm1SpliceMarks"), m = X(r, "fm1SpliceOutline"), h = X(r, "fm1SpliceSleeves"), g = a.lateral_axis_spacing_mm / 2;
		for (let e of o.directions) {
			let t = u[d + "_" + e.axis], n = (t, n, r) => e.axis === "x" ? [
				n,
				t,
				r
			] : [
				t,
				n,
				r
			];
			for (let i of e.rows) for (let [e, [a, o, s]] of i.pieces.entries()) {
				let c = e ? i.laps[e - 1][1] : o;
				e && (r.tube(p, n(a, o, t), n(a, c, t), g, 8, i.id), r.line(p, n(a, o, t + g), n(a, c, t + g), p.id)), r.tube(f, n(a, c, t), n(a, s, t), g, 8, i.id);
			}
		}
		for (let e of [c, l]) r.polyline(m, pf.map((t) => [...t, e]), !0);
		let _ = i.sleeve_review.cases;
		r.labels = [];
		for (let e of o.sleeve_checks_before) if (e.lap_ids.length || e.trial_row_ids.length !== e.baseline_row_ids.length) {
			let t = _.find((t) => t.id === e.id), [n, i] = t.centre_mm;
			r.ring(h, n, i, l, t.diameter_mm / 2), r.labels.push({
				text: e.id,
				p: [
					n,
					i,
					l + 40
				],
				id: h.id,
				layer: h.id,
				color: "#953f27"
			});
		}
		for (let e of [
			f,
			p,
			m,
			h
		]) r.commitLayer(e);
		let v = _.find((e) => e.id === n);
		v && (r.homeView = {
			target: [...v.centre_mm, l],
			yaw: 0,
			pitch: .15,
			span: 1850
		}), r.home("rebar");
		let y = o.per_mesh;
		B("scene-title").textContent = "Нахлёсты Фм 1 · детали до " + U(e / 1e3) + " м", B("scene-status").textContent = "Примерка раскроя", B("scene-notice").textContent = "Жёлтые отрезки показывают нахлёсты 600 мм.", B("experience-tools").innerHTML = "", B("rebar-tools").innerHTML = `<label>Сетка <select id="fm1-splice-level"><option value="1">Нижняя</option><option value="2">Верхняя</option></select></label><p>${U(y.laps)} стыков на сетку. Жёлтым отмечены нахлёсты, красным — места увязки с гильзами.</p><div class="buttons-row"><button id="fm1-splice-back">К общей схеме</button></div>`, B("fm1-splice-level").value = t, B("fm1-splice-level").onchange = (t) => ir(e, +t.target.value, n), B("fm1-splice-back").onclick = () => Z("rebar"), B("inspector").innerHTML = `<h3>${v ? "Гильза " + V(v.id) : "Нахлёсты полевой сетки"}</h3><p>${U(y.pieces)} деталей длиной ${U(y.cut_length_m, 3)} м на ярус. Высоты показаны в варианте отсчёта 50 мм до осей крайних рядов.</p>${G("house_2", 7, "КЖ-2 · нахлёсты")}`, F(r), Q(), r.request();
	});
}
function ar(e = !1) {
	let t = Cn, n = En(), r = n.rods.find((e) => e.id === t.selected);
	K("КЖ-2…4 / ОБЩАЯ СХЕМА", e && r ? "Поз." + r.position + " · " + r.id : "Армирование · схема", `<div class="callout"><b>Раскладка для обмера</b>Показаны 8 позиций. По проекту связаны диаметры, типовые сечения и шаги. Фазы и часть положений ещё условны; неизвестные стыки/радиусы/анкеровка не заменяются предполагаемыми числами.</div>
 <div class="section-grid"><div>${Fn()}${r ? `<h3>${V(r.id)} · координаты осевой линии</h3><div class="formula">${r.points_mm.map((e) => e.map((e) => U(e, 6)).join(" / ")).join("<br>")}<br>Σ√(ΔX²+ΔY²+ΔZ²) = ${U(r.visible_axis_length_mm, 6)} мм</div><details><summary>Правило вычисления координат</summary><p class="hash">${V(n.coordinate_rules[r.geometry_rule_id].formula)}</p></details><p>Размеры/высоты этой схемы и рабочая длина заготовки — разные величины.</p><details><summary>Все входные записи</summary>${r.input_fact_ids.map((e) => W(e, R.get(e)?.label + " / " + R.get(e)?.property)).join("<br>")}</details>` : ""}</div><div><h3>Количество сцены и ведомость</h3>${In()}<p>В погонных метрах сравниваются только непрерывные линии 1/2/6 без стыков и анкеровки. Для остальных позиций сравнивается число изображённых элементов; видимая линия 5/8 не включает крюки. Остатки не скрыты и не подогнаны.</p><p>Исходный итог: ${W("foundation.Фм1.steel_kg_total", "5748,9 кг · 5% уже учтены")}</p></div></div>
 <div class="callout"><b>Класс стали позиции 7</b>В строке 7 напечатано А500, в группе итоговых масс — А500С. Оба написания сохранены; класс изделия автоматически не исправлен.</div><h3 class="space-before-heading">Изменяемые параметры схемы</h3><p>Это варианты привязки осевых линий. Они не являются подписями проекта и не назначают рабочий защитный слой. Высотное разведение направлений сетки и контакты фиксаторов ещё не восстановлены.</p><form id="rebar-parameters" class="input-grid"><label>Фаза сетки X, мм<input name="phase_x_mm" type="number" min="0" max="199" step="1" value="${t.parameters.phase_x_mm}" required></label><label>Фаза сетки Y, мм<input name="phase_y_mm" type="number" min="0" max="199" step="1" value="${t.parameters.phase_y_mm}" required></label><label>Отступ линий сеток / поз.7, мм<input name="axis_inset_mm" type="number" min="1" max="150" step="1" value="${t.parameters.axis_inset_mm}" required></label><label>Позиция 7 · область<select name="edge_scope"><option value="entire_perimeter_hypothesis" ${t.parameters.edge_scope === "entire_perimeter_hypothesis" ? "selected" : ""}>Весь периметр · гипотеза</option><option value="free_edge_hypothesis" ${t.parameters.edge_scope === "free_edge_hypothesis" ? "selected" : ""}>Свободные края · гипотеза</option></select></label><div><button type="submit">Показать этот сценарий</button></div></form>
 <details class="space-before-group"><summary>Прочие условные положения</summary><div class="formula">Фиксаторы: X=${t.parameters.chair_phase_x_mm}, Y=${t.parameters.chair_phase_y_mm} мм; соседние ряды смещены на400 мм при шаге800.<br>Фаза поперечных деталей: ${t.parameters.beam_station_phase_mm} мм.<br>Отступ окончания продольной линии: ${t.parameters.beam_end_inset_mm} мм.<br>Фаза P7 вдоль периметра: ${t.parameters.edge_station_phase_mm} мм.<br>Z линий сеток: ${n.z_convention.bottom_mm} / ${n.z_convention.top_mm} мм; направлений по диаметрам здесь не разнесено.<br>Z лап фиксатора: ${n.z_convention.chair_foot_mm} мм = Z нижней линии + ${t.parameters.chair_base_lift_mm} мм; добавка — условный параметр, контакты схемные.</div></details>
 <div class="callout space-before-group">${n.limitations.map(V).join("<br>")}</div>${G("house_2", 7)}${G("house_2", 8)}${G("house_2", 9)}`), B("rebar-parameters").onsubmit = (e) => {
		e.preventDefault();
		let n = e.currentTarget;
		if (!n.reportValidity()) return;
		let r = new FormData(n);
		t.parameters = {
			...t.parameters,
			phase_x_mm: +r.get("phase_x_mm"),
			phase_y_mm: +r.get("phase_y_mm"),
			axis_inset_mm: +r.get("axis_inset_mm"),
			edge_scope: r.get("edge_scope")
		}, t.layout = p.build(I.foundation, ff.facts, t.parameters), Dn(t.layout), t.selected = null, B("source-dialog").close(), $("model"), Z("rebar");
	};
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-rebar-layout]") && ar(), e.target.closest("[data-rebar-element-details]") && ar(!0), e.target.closest("[data-mesh-seat-study]") && Rn(), e.target.closest("[data-fm1-splice-study]") && rr(), e.target.closest("[data-edge-link-study]") && Bn(), e.target.closest("[data-beam-starter-study]") && Hn(), e.target.closest("[data-beam-pin-study]") && qn(), e.target.closest("[data-beam-longitudinal-study]") && Zn();
	let t = e.target.closest("[data-longitudinal-view]");
	t && Qn(t.dataset.longitudinalView), e.target.closest("[data-edge-mesh-study]") && tr();
	let n = e.target.closest("[data-edge-mesh-zone]");
	n && nr(n.dataset.edgeMeshZone, n.dataset.edgeMeshMode);
	let r = e.target.closest("[data-beam-pin-case]");
	r && Yn(r.dataset.beamPinCase, +r.dataset.pinPos);
	let i = e.target.closest("[data-beam-pin-corner]");
	i && Jn(i.dataset.beamPinCorner);
	let a = e.target.closest("[data-beam-starter-case]");
	a && Un(a.dataset.beamStarterCase);
	let o = e.target.closest("[data-edge-link-corner]");
	o && Wn(+o.dataset.edgeLinkCorner), e.target.closest("[data-edge-link-beam]") && Wn(null);
	let s = e.target.closest("[data-mesh-seat-case]");
	s && zn(s.dataset.meshSeatCase);
	let c = e.target.closest("[data-fm1-splice-view]");
	c && ir(+c.dataset.fm1SpliceView, 1, c.dataset.fm1SpliceSite);
});
var or = null, sr = null, cr = {
	slab: {
		label: "Плита",
		color: [
			.65,
			.71,
			.61
		]
	},
	base: {
		label: "Подготовка / щебень",
		color: [
			.63,
			.63,
			.53
		]
	},
	sleeve: {
		label: "Стальная гильза",
		color: [
			.37,
			.46,
			.48
		]
	},
	pipe: {
		label: "Труба · наружная поверхность",
		color: [
			.64,
			.37,
			.22
		]
	},
	seal: {
		label: "Место герметизации",
		color: [
			.27,
			.55,
			.62
		]
	}
};
function lr() {
	or?.dispose(), or = null, sr = null;
}
function ur(e) {
	return z([
		"renderer",
		"facts",
		"service-details"
	], () => dr(e));
}
function dr(e) {
	let t = I.service_details.find((t) => t.id === e);
	if (!t) return;
	let n = e === "electric" ? ["sleeve"] : Object.keys(cr);
	K(t.sheet + " / ЛОКАЛЬНЫЙ УЗЕЛ", t.title, `<div class="callout"><b>Размеры узла</b>${t.notes.map(V).join("<br>")}</div>
 <div class="roof-detail-controls detail-fields"><label>Элемент<select id="service-detail-part"><option value="all">Весь узел</option>${n.map((e) => `<option value="${e}">${cr[e].label}</option>`).join("")}</select></label><label class="control"><input id="service-detail-isolate" type="checkbox"> Только выбранный элемент</label><label class="control"><input id="service-detail-section" type="checkbox" checked> Открыть половину сечения</label>${t.variants ? `<label>Диаметр воды<select id="service-detail-variant">${t.variants.map((e) => `<option value="${e.id}">${V(e.label)}</option>`).join("")}</select></label>` : ""}</div>
 <div class="viewport roof-detail-viewport"><canvas id="service-detail-canvas" tabindex="0" aria-label="3D-узел прохода через плиту"></canvas><div class="viewport-top"><span class="status amber">Верх плиты = 0 · локальная схема</span></div><div class="view-tools"><button id="service-detail-iso">3D</button><button id="service-detail-front">Сечение</button><button id="service-detail-top">Сверху</button><button id="service-detail-reset">↺</button></div><div class="scene-help">ЛКМ — вращение · Shift — сдвиг · колесо — масштаб</div></div>
 <div class="roof-detail-layers">${n.map((e) => `<label>${cr[e].label}<input data-service-opacity="${e}" type="range" min="0" max="100" value="${e === "slab" ? 35 : e === "base" ? 20 : e === "seal" ? 65 : 100}"></label>`).join("")}</div><div id="service-detail-inspector" class="card"></div>
 <div class="buttons-row"><span id="service-detail-stat" class="tiny muted"></span>${G(t.source_id, t.pdf_page, "Открыть " + t.sheet)}</div>
 <details class="detail-group"><summary>Условные длины и локальная система</summary><p>${V(t.local_origin)} Все числа ниже — параметры просмотра. Длина гильзы и трубы для закупки не определена.</p><div class="hash">${Object.entries(t.conditional_parameters).map(([e, t]) => V({
		fragment_half_width_mm: "Половина ширины фрагмента, мм",
		sleeve_below_plate_mm: "Условное продолжение гильзы под плитой, мм",
		pipe_top_mm: "Верх фрагмента трубы, мм",
		pipe_below_sleeve_mm: "Продолжение трубы под гильзой, мм",
		pipe_sample_run_mm: "Проекция демонстрационного выпуска, мм",
		bend_radius_mm: "Демонстрационный радиус, мм",
		seal_display_depth_mm: "Глубина цветного указателя уплотнения, мм",
		circular_display_sides: "Стороны аппроксимации окружности",
		display_length_mm: "Длина видимого отрезка, мм"
	}[e]) + ": " + t).join("<br>")}</div></details>
 <h3>Источник рядом с моделью</h3><img src="${ff.crops["service-" + e]}" alt="Исходный узел прохода">${Lf("service-" + e)}`), sr = {
		detail: t,
		part: "all",
		variant: t.variants?.[0].id || null,
		opacities: {
			slab: .35,
			base: .2,
			sleeve: 1,
			pipe: 1,
			seal: .65
		}
	};
	try {
		or = new d(B("service-detail-canvas"), (e) => {
			e.startsWith("service-part:") && (B("service-detail-part").value = e.slice(13), sr.part = e.slice(13), pr());
		}, (e) => {
			e.error && B("service-detail-stat") && (B("service-detail-stat").textContent = e.error);
		}), fr(), pr();
	} catch (e) {
		B("service-detail-inspector").textContent = e.message;
	}
	B("service-detail-part").onchange = (e) => {
		sr.part = e.target.value, pr();
	}, B("service-detail-isolate").onchange = pr, B("service-detail-section").onchange = pr, B("service-detail-variant") && (B("service-detail-variant").onchange = (e) => {
		sr.variant = e.target.value, pr();
	}), document.querySelectorAll("[data-service-opacity]").forEach((e) => e.oninput = () => {
		let t = e.dataset.serviceOpacity;
		sr.opacities[t] = e.value / 100;
		let n = or.layers.get(t);
		n && (n.opacity = e.value / 100), or.request();
	}), B("service-detail-iso").onclick = () => {
		or.yaw = -.55, or.pitch = 1.05, or.request();
	}, B("service-detail-front").onclick = () => {
		or.yaw = 0, or.pitch = Math.PI / 2, or.request();
	}, B("service-detail-top").onclick = () => {
		or.yaw = 0, or.pitch = 1e-5, or.request();
	}, B("service-detail-reset").onclick = fr;
}
function fr() {
	let e = or;
	e && (e.yaw = -.55, e.pitch = 1.05, e.pan = [0, 0], e.target = sr.detail.id === "electric" ? [
		0,
		0,
		0
	] : [
		200,
		0,
		-450
	], e.span = sr.detail.id === "electric" ? 650 : 2e3, e.request());
}
function pr() {
	let e = or, t = sr;
	if (!e || !t) return;
	let n = t.detail, r = n.conditional_parameters, i = B("service-detail-section").checked;
	e.clear();
	let a = {};
	for (let [n, r] of Object.entries(cr)) B("service-detail-isolate").checked && t.part !== "all" && t.part !== n || (a[n] = e.addLayer(n, t.part === n ? [
		.84,
		.55,
		.2
	] : r.color, {
		opacity: t.opacities[n],
		order: n === "slab" ? 4 : n === "base" ? 5 : 2
	}));
	let o = (e) => "service-part:" + e, s = (e) => !i || Math.sin(e) >= -1e-8, c = (t, n, r, s, c) => {
		let l = a[t];
		if (!l) return;
		let u = (e, t, n) => [
			e * Math.cos(t),
			e * Math.sin(t),
			n
		];
		for (let a = 0; a < (i ? 16 : 32); a++) {
			let i = a * Math.PI / 16, d = (a + 1) * Math.PI / 16;
			if (e.face(l, [
				u(r, i, s),
				u(r, d, s),
				u(r, d, c),
				u(r, i, c)
			], null, o(t)), n !== null) {
				e.face(l, [
					u(n, d, s),
					u(n, i, s),
					u(n, i, c),
					u(n, d, c)
				], null, o(t));
				for (let a of [s, c]) e.face(l, [
					u(n, i, a),
					u(n, d, a),
					u(r, d, a),
					u(r, i, a)
				], null, o(t));
			}
			for (let t of [s, c]) e.line(l, u(r, i, t), u(r, d, t));
			a % 4 == 0 && e.line(l, u(r, i, s), u(r, i, c));
		}
		if (i && n !== null) for (let i of [0, Math.PI]) e.face(l, [
			u(n, i, s),
			u(r, i, s),
			u(r, i, c),
			u(n, i, c)
		], null, o(t));
	};
	if (n.id === "electric") c("sleeve", null, n.sleeve_outer_diameter_mm / 2, -200, 200);
	else {
		let l = n.sleeve_outer_diameter_mm / 2, u = n.sleeve_inner_diameter.value_mm / 2, d = (n.variants?.find((e) => e.id === t.variant)?.pipe_diameter_mm || n.pipe_diameter_mm) / 2, f = (t, n, c) => {
			let u = a[t];
			if (u) for (let a = 0; a < 32; a++) {
				let d = a * Math.PI / 16, f = (a + 1) * Math.PI / 16;
				if (!s((d + f) / 2)) continue;
				let p = (e, t, n) => [
					t * Math.cos(e),
					t * Math.sin(e),
					n
				], m = (e) => r.fragment_half_width_mm / Math.max(Math.abs(Math.cos(e)), Math.abs(Math.sin(e)));
				for (let r of [n, c]) e.face(u, [
					p(d, l, r),
					p(d, m(d), r),
					p(f, m(f), r),
					p(f, l, r)
				], null, o(t));
				if (e.face(u, [
					p(d, m(d), n),
					p(f, m(f), n),
					p(f, m(f), c),
					p(d, m(d), c)
				], null, o(t)), e.face(u, [
					p(f, l, n),
					p(d, l, n),
					p(d, l, c),
					p(f, l, c)
				], null, o(t)), i && (a === 0 || a === 15)) {
					let r = a === 0 ? d : f;
					e.face(u, [
						p(r, l, n),
						p(r, m(r), n),
						p(r, m(r), c),
						p(r, l, c)
					], null, o(t));
				}
				e.line(u, p(d, m(d), n), p(f, m(f), n)), e.line(u, p(d, m(d), c), p(f, m(f), c));
			}
		};
		f("slab", -n.slab_thickness_mm, 0);
		let p = -n.slab_thickness_mm;
		for (let e of [n.blinding_thickness_mm, ...n.gravel_thicknesses_mm]) f("base", p - e, p), p -= e;
		let m = -n.slab_thickness_mm - r.sleeve_below_plate_mm;
		if (c("sleeve", u, l, m, n.sleeve_above_plate_mm), c("seal", d, u, n.sleeve_above_plate_mm - r.seal_display_depth_mm, n.sleeve_above_plate_mm), a.pipe) {
			let t = m - r.pipe_below_sleeve_mm, s = r.pipe_sample_run_mm, l = r.bend_radius_mm;
			c("pipe", null, d, t, r.pipe_top_mm);
			let u = n.id === "sewer" ? n.outlet_slope : 0, f = (e, t, n) => Array.from({ length: 33 }, (r, i) => {
				let a = i * Math.PI / 16, o = d * Math.cos(a);
				return [
					e + o * Math.cos(n),
					d * Math.sin(a),
					t + o * Math.sin(n)
				];
			}), p = f(0, t, 0), h = (t) => {
				for (let n = 0; n < (i ? 16 : 32); n++) e.face(a.pipe, [
					p[n],
					p[n + 1],
					t[n + 1],
					t[n]
				], null, o("pipe"));
				p = t;
			};
			for (let r = 1; r <= 16; r++) {
				let o = r * Math.PI / 32;
				h(f(l * (1 - Math.cos(o)), t - l * Math.sin(o), o)), n.id === "sewer" && r === 8 && e.polyline(a.pipe, p.slice(0, i ? 17 : 33));
			}
			h(f(l + s, t - l - s * u, Math.PI / 2 - Math.atan(u)));
		}
	}
	e.commit(), e.request();
	let l = t.part === "all" ? n.input_fact_ids : n.input_fact_ids.filter((e) => t.part === "sleeve" ? /sleeve_/.test(e) : t.part === "pipe" ? /pipe_|elbow|slope/.test(e) : t.part === "seal" ? /seal_/.test(e) : t.part === "slab" ? /slab_thickness/.test(e) : /blinding|gravel/.test(e));
	B("service-detail-inspector").innerHTML = `<div class="eyebrow">${t.part === "all" ? "УЗЕЛ ЦЕЛИКОМ" : "ВЫБРАННЫЙ ЭЛЕМЕНТ"}</div><h3>${t.part === "all" ? V(n.title) : cr[t.part].label}</h3><p>Гильза: Ø${n.sleeve_outer_diameter_mm}${n.sleeve_wall_mm ? "×" + n.sleeve_wall_mm : " · стенка неизвестна"} мм.${n.sleeve_inner_diameter ? ` Внутренний диаметр = ${n.sleeve_outer_diameter_mm} − 2 × ${n.sleeve_wall_mm} = ${n.sleeve_inner_diameter.value_mm} мм (derived).` : ""}</p><p class="check-bad">Длина гильзы и абсолютная отметка трубы не заданы. Видимые отрезки — условные параметры; закупочного количества труб здесь нет.</p>${n.id === "sewer" ? "<p>Две части дуги по 45°, радиус условный. Прямой выпуск показан с i=0,02; сопряжение его оси с коленом условное. Раструбы не восстановлены.</p>" : ""}${n.id === "water" ? "<p class=\"check-bad\">Выбор Ø63 / 65 / Ø32 меняет только сценарий просмотра, а не проектную базу.</p>" : ""}${l.map((e) => W(e, R.get(e)?.label + " · " + R.get(e)?.value + " " + vf(R.get(e)?.unit))).join("<br>")}`;
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-service-detail]");
	t && ur(t.dataset.serviceDetail);
});
function mr(e) {
	let t = "serviceSlabClashes", n = [
		.93,
		.32,
		.15
	], r = e.resetLayer(t, n, {
		visible: e.layers.get(t)?.visible ?? !1,
		order: 27,
		showEdges: !1
	});
	Y[t] = ["Трубы в теле Пм 1", n], e.serviceSlabClashes = _s(e.servicePaths, I.slab2);
	for (let t of e.serviceSlabClashes) {
		if (!t.variants.some((e) => e.slab_variant === A().id && e.contact_m2 > 1e-9)) continue;
		let [n, i] = t.xy_mm, a = "service-clash:" + t.route_id, o = t.diameter_mm / 2;
		e.tube(r, [
			n,
			i,
			t.bottom_mm
		], [
			n,
			i,
			t.top_mm
		], o, 24, a), e.ring(r, n, i, t.top_mm + 8, Math.max(o + 25, 85), 40, a), P(e, a, {
			title: t.label + " · пересечение Пм 1",
			note: "Труба пересекает бетон в текущей разводке. На КЖ-7 в этом месте нет отверстия.",
			facts: ["level.slab.Pm1_top.elevation", "level.slab.Pm1_bottom.elevation"],
			sheets: [["house_2", 12]],
			status: "user_design_scenario"
		});
	}
}
function hr(e) {
	return z([
		"facts",
		"experience",
		"structure",
		"foundation",
		"services"
	], () => {
		let t = I.experience.service_takeoff, n = e === "selected" || !e && N.selectedServices, r = !e && J === "services3d" && q?.servicePaths?.length, i = e === "selected" || e === "coordinated" || !e && N.sewerPlacement === "coordinated" ? "coordinated" : "source", a = r ? Ic() : n ? "coordinated-E" : e && e !== "coordinated" ? e : N.waterCorner ? "corner-E" : "source", o = i === "coordinated" ? t.coordinated_scenarios : t.scenarios, s = r ? {
			id: a,
			slope_percent: N.sewerSlope,
			outlet_axis_depth_mm: N.sewerDepth,
			...cs(q.servicePaths, I.slab2, !0)
		} : n ? t.selected : o.find((e) => e.id === a), c = {
			waste: "Канализация",
			cold: "ХВС",
			hot: "ГВС",
			gas: "Газ"
		}, l = {
			foundation: "Отводы и выпуск под домом",
			outside: "Наружный участок до септика",
			intake: "Подвод воды и подъём по гильзе",
			floor1: "Первый этаж",
			floor2: "Мансарда",
			common: "Межэтажные стояки"
		}, u = s.totals.filter((e) => e.section !== "trap"), d = Object.keys(c).map((e) => {
			let t = s.junctions.filter((t) => t.network === e);
			return `<tr><th>${c[e]}</th>${[
				"turn",
				"branch",
				"transition"
			].map((e) => `<td>${t.filter((t) => t.kind === e).length}</td>`).join("")}</tr>`;
		}).join(""), f = I.foundation.sleeve_review.sleeve_stock;
		K("ВК-1 / КЖ-2 / КЖ-7", "Обмер труб и проходок", `
   <p>${n ? "Принятая компоновка." : "Сравнительная разводка."} Ввод ${a === "coordinated-E" ? "по примерке у оси Е" : a === "corner-E" ? "у оси Е" : "в исходной точке ВК-1"}, уклон ${U(s.slope_percent)} %, глубина оси выпуска ${U(s.outlet_axis_depth_mm)} мм. Длины измерены по осям. Подгонка под раструбы, резьбы, фитинги и запас требуют рабочей раскладки.</p>
   <p id="service-takeoff-placement">${i === "coordinated" ? "Стояки и внутренние отводы по уточнённым гильзам К1." : "Стояки по ориентирам ВК-1."}
   ${s.waste_connectivity ? `К условному выпуску доходит ${s.waste_connectivity.fixture_count - s.waste_connectivity.disconnected_fixture_ids.length} из ${s.waste_connectivity.fixture_count} сливов.` : ""}</p>
   <div class="buttons-row"><button data-service-takeoff="selected">Принятая компоновка</button><button data-service-takeoff="corner-E">Ввод у Е · базовый сценарий</button><button data-service-takeoff="source">Исходный ввод · базовый сценарий</button>
   ${t.coordinated_scenarios.length ? "<button data-service-takeoff=\"coordinated\">Уточнённые гильзы К1</button>" : ""}<button data-foundation-sewer>Трасса К1 под плитой</button>
   ${t.linked_water_intake ? "<button data-foundation-water>Подвод В1 под плитой</button>" : ""}
   </div>
   <div class="table-wrap"><table><thead><tr><th>Сеть</th><th>Зона</th><th>Ø, мм</th><th>Длина оси, м</th></tr></thead><tbody>
   ${u.map((e) => `<tr><th>${c[e.network]}</th><td>${l[e.section]}</td><td>${e.diameter_mm}</td><td>${U(e.net_length_mm / 1e3, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>На ВК-1 показаны пять стояков, выпуск Ø110 и ввод воды Ø32. Внутренние ветви канализации Ø50, магистрали воды Ø25 и подводки Ø16 взяты из сценария. Положение трубных гильз можно уточнять при увязке трасс с фундаментом и арматурой.</p>
   ${n ? `<h3>Габариты гильз выбранной схемы</h3>
   <p>Зазор измерен до наружной поверхности гильзы в каждой привязке плиты. Толщина стенки и уплотнение требуют подбора.</p>
   <div class="table-wrap"><table><thead><tr><th>Участок</th><th>Наружный Ø, мм</th><th>Низ / верх, мм</th><th>До стали, мм · две привязки</th></tr></thead><tbody>
   ${t.selected.slab_crossings.map((e) => `<tr><th>${V(e.label)}</th><td>${e.sleeve.outer_diameter_mm}</td><td>${U(e.bottom_mm)} / ${U(e.top_mm)}</td>
    <td>${e.sleeve.variants.map((e) => U(Math.min(...Object.values(e.steel.groups).map((e) => e.minimum_mm ?? Infinity)), 2)).join(" / ")}</td></tr>`).join("")}</tbody></table></div>` : ""}
   <details><summary>Узлы трасс и закладные</summary>
   <p>${s.traps.length} условных гидрозатворов. Точки ниже получены из соединений осей. В детали КЖ-2 показаны ${W(t.source_fittings.elbows_fact_id, "два колена")} ${W(t.source_fittings.angle_fact_id, "45°")} выпуска.</p>
   <div class="table-wrap"><table><thead><tr><th>Сеть</th><th>Повороты</th><th>Присоединения</th><th>Смена Ø</th></tr></thead><tbody>${d}</tbody></table></div>
   <p>Гильзы по ВК-1 ${f.map((e) => `${e.schedule_count} шт. Ø${e.outer_diameter_mm}`).join(", ")}. Отдельная позиция Ø50 относится к предполагаемому вводу кабеля. Длины гильз и комплектация открыты.</p><button data-foundation-passages>Вырезы в слоях Фм 1</button></details>
   ${t.reference_sheets.map(([e, t, n]) => G(e, t, n)).join("")}`);
	});
}
function gr() {
	return z([
		"facts",
		"experience",
		"structure",
		"foundation"
	], () => {
		let e = I.experience.service_takeoff.connected_slab_offsets;
		if (!e) return;
		let t = e.offsets.filter((e) => e.status === "connected").length, n = e.moved_fixture, r = (e) => e.map((e) => U(e)).join(" / ");
		K("ПМ 1 / КЖ-7 И КЖ-8", "Переходы труб у перекрытия Пм 1", `
   <p>При прежних положениях приборов построены ${t} перехода из ${e.offsets.length}. В пробе радиус оси дуги равен диаметру трубы, от дуг до плиты оставлено по ${e.axis_buffer_mm} мм вдоль вертикальной оси.</p>
   <div class="table-wrap"><table id="connected-slab-offsets"><thead><tr><th>Труба</th><th>Прежняя ось · X / Y, мм</th><th>Пробная ось · X / Y, мм</th><th>Сопряжение</th><th>Разрез</th></tr></thead><tbody>
   ${e.offsets.map((e, t) => `<tr data-connected-offset="${V(e.route_id)}"><th>${V(e.label)}<small class="block-note">Ø${e.diameter_mm}</small></th><td>${r(e.from_mm)}</td><td>${r(e.to_mm)}</td>
    <td>${e.status === "connected" ? `Просвет до стали ${U(e.trial.min_steel_gap_mm, 2)} мм` : `Доступно ${U(e.available_rise_mm, 2)} мм по высоте, для перехода нужно ${U(e.offset_rise_mm, 2)} мм`}</td>
    <td>${e.status === "connected" ? `<button data-connected-profile="${t}">3D</button>` : "Требуется место"}</td></tr>`).join("")}</tbody></table></div>
   ${n ? `<h3>Примерка со сдвигом унитаза № 20</h3><p>Ось прибора перемещена с ${r(n.from_mm)} на ${r(n.to_mm)} мм. Прибор помещается в контуре помещения. Слив Ø110 проходит через плиту вертикально. Все шесть труб проходят между проверенными деталями арматуры Пм 1 при обеих привязках проёма.</p>
    <button data-connected-profile="toilet">Проход и контур унитаза · 3D</button>` : ""}
   <p>Отдельные монтажные длины фасонных частей, гильзы и допустимые условия установки приборов требуют рабочего решения.</p>
   ${G("house_2", 12, "КЖ-7 · опалубка и сетки")}${G("house_2", 13, "КЖ-8 · арматура")}`);
	});
}
function _r(e, t, n) {
	let r = [], i = (e) => {
		(!r.length || Math.hypot(...e.map((e, t) => e - r.at(-1)[t])) > .001) && r.push(e);
	};
	for (let [r, a] of e.slice(0, -1).entries()) {
		let o = e[r + 1], s = o[2] - a[2];
		if (Math.max(a[2], o[2]) < t || Math.min(a[2], o[2]) > n) continue;
		let c = s === 0 ? [0, 1] : [(t - a[2]) / s, (n - a[2]) / s].sort((e, t) => e - t);
		for (let e of [Math.max(0, c[0]), Math.min(1, c[1])]) i(a.map((t, n) => t + (o[n] - t) * e));
	}
	return r;
}
function vr(e) {
	let t = I.experience.service_takeoff, n = t.connected_slab_offsets, r = e === "toilet" ? n.offsets.find((e) => e.status === "space_required") : n.offsets[+e];
	if (!r) return;
	let i = t.coordinated_scenarios[0].slab_crossings.find((e) => e.route_id === r.route_id);
	if (e === "toilet") {
		let e = n.moved_fixture;
		e && yr(i, A().id, {
			points_mm: e.paths.find((e) => e.id === i.route_id).points_mm,
			footprint_mm: e.footprint_mm,
			toilet: !0
		});
	} else r.status === "connected" && yr(i, A().id, r);
}
function yr(e, t, n) {
	return B("source-dialog").close(), k.slabVariant = t, $(L ? "slab" : "model", "stairs", () => {
		let t = q, r = I.slab2, i = A(), [a, o] = e.xy_mm, s = e.diameter_mm / 2, c = e.bottom_mm, l = e.top_mm, u = Math.max(150, s + 110), d = [a - u, o - u], f = [a + u, o + u], p = e.shift_trial;
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = !1;
		let m = X(t, "serviceSteelSlab", {
			opacity: .16,
			showEdges: !1
		}), h = X(t, "serviceSteelPipe", {
			opacity: .72,
			showEdges: !1
		}), g = X(t, "serviceSteelBars", { showEdges: !1 }), _ = X(t, "serviceSteelHits", { showEdges: !1 }), v = [
			m,
			h,
			g,
			_
		], y = p ? X(t, "serviceSteelShift", {
			opacity: n ? .86 : .4,
			showEdges: !1
		}) : null;
		y && v.push(y);
		for (let e of v) N.savedVisibility.set(e.id, !1);
		for (let e of i.disjoint_rectangles_mm) {
			let [n, r, i, a] = e.map(Number), o = Math.max(n, d[0]), s = Math.max(r, d[1]), u = Math.min(i, f[0]), p = Math.min(a, f[1]);
			o < u && s < p && t.box(m, o, s, c, u, p, l, null, !1);
		}
		let b = "service-steel:" + e.route_id, x = (e, [n, r], i) => t.tube(e, [
			n,
			r,
			c - 35
		], [
			n,
			r,
			l + 35
		], s, 32, i);
		if (x(h, e.xy_mm, b), y) {
			if (n) {
				let e = n.toilet ? l + 120 : l + 160;
				as(t, y, _r(n.upper_connection_mm ? [...n.points_mm, n.upper_connection_mm.at(-1)] : n.points_mm, c - 160, e), s, null, !1);
				let r = n.footprint_mm?.map((e) => [...e, l + 100]) ?? [];
				for (let [e, n] of r.entries()) t.tube(y, n, r[(e + 1) % r.length], 3, 8);
			} else x(y, p.xy_mm, null);
		}
		let S = e.variants.find((e) => e.slab_variant === i.id).steel, C = new Set(Object.values(S.groups).flatMap((e) => e.hits));
		for (let n of fs(r, i)) {
			if (ps(e, n) > 110) continue;
			let r = C.has(n.id) ? _ : g;
			for (let { axis: e, a: i, b: a } of n.segments) {
				let o = +(e === "x");
				if (i[o] < d[o] || i[o] > f[o] || e === "z" && (i[1] < d[1] || i[1] > f[1])) continue;
				let s = [...i], c = [...a];
				if (e !== "z") {
					let e = 1 - o;
					if (s[e] = Math.max(s[e], d[e]), c[e] = Math.min(c[e], f[e]), s[e] >= c[e]) continue;
				}
				t.tube(r, s, c, n.diameter_mm / 2, 12);
			}
		}
		let w = Math.min(...Object.values(S.groups).map((e) => e.minimum_mm ?? Infinity)), T = C.size ? `${n ? "Исходная труба. " : ""}Пересечения со сталью: ${U(C.size)}. Красным показаны затронутые детали. ` : `Ближайшая сталь находится в ${U(w, 2)} мм от трубы. `;
		P(t, b, {
			title: e.label + " · Пм 1",
			facts: ["slab.Пм1.section.thickness", "slab.Пм1.rebar.1.diameter"],
			sheets: [
				["house_2", 12],
				["house_2", 13],
				["house_1", 7]
			],
			note: T + (p ? `Зелёная ось X = ${U(p.xy_mm[0])}, Y = ${U(p.xy_mm[1])} мм. Зазор до проверенной стали ${U(p.min_steel_gap_mm, 2)} мм. ` : "") + (n?.toilet ? "Контур прибора смещён на 50 мм. " : n ? "Переход соединён с трассой по обе стороны плиты. " : "") + "Рабочие гильзы, фасонные части и монтажные размеры открыты."
		});
		for (let e of v) t.commitLayer(e);
		F(t), t.target = [
			a + (n?.toilet ? 160 : 0),
			o,
			(c + l) / 2
		], t.span = Math.max(n?.toilet ? 980 : n ? 650 : 460, u * 2.4) * t.fitAspect(), t.yaw = -.53, t.pitch = .85, t.pan = [0, 0], Gc(b), t.layers.get("selection").visible = !1, Q(), t.request();
	});
}
function br() {
	return N.selectedServices && Pc(!1), B("source-dialog").close(), Fc("coordinated"), Nl = null, $(L ? "foundation" : "model", "services3d");
}
function xr(e, t, n, r) {
	return N.selectedServices !== (r === "selected") && Pc(r === "selected"), B("source-dialog").close(), Fc(t), Lc(n), $(L ? "foundation" : "model", "services3d", () => {
		let t = q, n = t.serviceSlabClashes.find((t) => t.route_id === e);
		if (!n) return;
		let r = [
			"slab2",
			"serviceSlabClashes",
			"fixtureDrains",
			"coldDistribution",
			"hotDistribution"
		];
		for (let e of t.layers.values()) e.visible = r.includes(e.id);
		t.layers.get("slab2").opacity = .28, t.target = [...n.xy_mm, (n.bottom_mm + n.top_mm) / 2], t.span = 3100 * t.fitAspect(), t.pan = [0, 0], t.labels = [], Q(), t.request();
	});
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-service-takeoff]");
	t && hr(t.dataset.serviceTakeoff), e.target.closest("[data-show-coordinated-services]") && br(), e.target.closest("[data-connected-slab-offsets]") && gr();
	let n = e.target.closest("[data-connected-profile]");
	n && vr(n.dataset.connectedProfile);
	let r = e.target.closest("[data-service-crossing]");
	r && xr(r.dataset.serviceCrossing, r.dataset.serviceK1, r.dataset.serviceWater, r.dataset.serviceLayout);
});
var k = {
	stairVariant: "upper_aligned",
	slabVariant: "lower_chain",
	finishMm: null,
	showFinish: !0,
	showMesh: !1,
	showBeltRebar: !1,
	showStarter: !1,
	starterOffset: !0,
	showHeadJoint: !1,
	showLandingJoint: !1,
	showOpeningTrim: !1,
	openingPlanHole: "",
	showHoops: !1,
	chairView: "",
	spliceLimit: 0
}, Sr = ["slabMeshLower", "slabMeshUpper"], Cr = [
	"slabTrimCovered",
	"slabTrimReduced",
	"slabTrimOutside",
	"slabTrimGap"
], wr = [
	"slabHoopClear",
	"slabHoopField",
	"slabHoopCover",
	"slabHoopOutside",
	"slabHoopMutual"
], Tr = [
	"belt1Longitudinal",
	"belt1Transverse",
	"belt1Vertical"
], Er = [
	"stairStarterFoot",
	"stairStarterBars",
	"stairStarterHits",
	"stairStarterFoundationSteel",
	"stairStarterCage",
	"stairFieldSteel",
	"stairStepSketch",
	"stairTransverseSteel"
], Dr = [
	"stairHeadEnd",
	"stairHeadNorth",
	"stairHeadGuide"
], Or = ["stairHeadFlightSteel", "stairHeadBeltSteel"], kr = ["stairLandingContacts", "stairLandingConflict"], Ar = [
	"slab2",
	"belt1Concrete",
	"belt1Xps",
	"belt1StairConflict",
	"stairPartitions",
	"stairGuards",
	"stairHandrail",
	"stairChecks",
	"guides"
], jr = () => k.finishMm ?? Number(I.stairs.finish_rules.thickness_mm), Mr = () => I.stairs.variants.find((e) => e.id === k.stairVariant), A = () => I.slab2.variants.find((e) => e.id === k.slabVariant);
function Nr() {
	return Mr().horizontal_finish.upper_hall_transition.slab_variants.find((e) => e.id === k.slabVariant).extension_bounds_mm?.map(Number);
}
var Pr = () => I.slab2.chair_rules.interpretations.find((e) => e.id === k.chairView), Fr = () => A().splice_trials.find((e) => e.limit_mm === k.spliceLimit), Ir = () => I.stairs.coordination.find((e) => e.stair_variant === k.stairVariant && e.slab_variant === k.slabVariant), Lr = !1, Rr = () => I.stairs.belt_clearance.variants.find((e) => e.stair_variant === k.stairVariant);
function zr(e, t, n) {
	let r = t.landing.bounds_mm.map(Number), i = t.flights.find((e) => e.id === "upper"), a = X(e, "stairPartitions", {
		showEdges: !1,
		explodeOrder: 1
	}), o = I.floor2.walls.find((e) => e.id === "upper-stair-west").bounds_mm.map(Number), s = [
		...o.slice(0, 2),
		r[5],
		...o.slice(2),
		Number(I.slab2.top_mm)
	];
	e.box(a, ...s, "stair:landing-wall", !1), e.stairBarriers = [s];
	let c = I.floor1.walls.find((e) => e.id === "wc2-frame").bounds_mm.map(Number), l = Number(i.y_bounds_mm[0]), u = gl()[1].plane, d = I.floor1.walls.find((e) => e.id === "bearing3").bounds_mm.map(Number), f = [
		[c[0], c[3]],
		[d[0], c[3]],
		[d[0], l],
		[c[0], l]
	];
	M.prism(e, a, {
		polygon_mm: f,
		bottom_plane: [
			0,
			0,
			0
		],
		top_plane: u
	}, "stair:wc-return"), e.stairWcReturn = {
		foot: f,
		top: u
	};
	let [p, , , m] = I.floor1.openings.find((e) => e.id === "o-wc2-access").bounds_mm.map(Number), [, h, , g] = I.floor1.walls.find((e) => e.id === "bearingЕ").bounds_mm.map(Number), _ = {
		polygon_mm: [
			[p, h],
			[m, h],
			[m, g],
			[p, g]
		],
		bottom_plane: u,
		top_plane: [
			0,
			0,
			Number(I.slab2.bottom_mm)
		]
	}, v = ["house", "floor1"].includes(J) ? e.layers.get("walls1") : a;
	M.prism(e, v, _, "stair:wc-apron"), e.stairWcApron = _, Vr(e);
}
function Br() {
	return I.stairs.guard_layout.variants.find((e) => e.stair_variant === k.stairVariant && e.slab_variant === k.slabVariant);
}
function Vr(e) {
	let t = X(e, "stairGuards", { showEdges: !1 }), n = X(e, "stairHandrail", { showEdges: !1 }), r = I.stairs.finish_rules.appearance;
	t.color = r.posts_rgb, n.color = r.rails_rgb;
	let i = I.stairs.guard_layout.display_parameters, a = i.rail_axis_height_mm, o = i.post_width_mm / 2;
	e.guardRuns = [];
	for (let r of Br().runs) {
		let s = r.level === "tread" ? jr() : 0, c = ([e, t, n], r) => [
			e,
			t,
			n + r
		], l = "stair-guard:" + r.id;
		e.tube(n, c(r.a_mm, s + a), c(r.b_mm, s + a), i.rail_diameter_mm / 2, 12, l);
		for (let [n, i, c, u] of r.posts_mm) e.box(t, n - o, i - o, c + s, n + o, i + o, u + s + a, l, !1);
		for (let [n, o] of r.brackets_mm) e.tube(t, c(n, s + a), c(o, s + a), i.bracket_diameter_mm / 2, 8, l);
		r.posts_mm.length && e.guardRuns.push({
			a: c(r.a_mm, s),
			b: c(r.b_mm, s),
			height_mm: a
		});
	}
}
function Hr(e, t) {
	let n = I.slab2, r = A(), i = +n.bottom_mm, a = +n.top_mm;
	for (let n of r.disjoint_rectangles_mm) {
		let [r, o, s, c] = n.map(Number);
		e.face(t, [
			[
				r,
				o,
				i
			],
			[
				r,
				c,
				i
			],
			[
				s,
				c,
				i
			],
			[
				s,
				o,
				i
			]
		], [
			0,
			0,
			-1
		], "slab2"), e.face(t, [
			[
				r,
				o,
				a
			],
			[
				s,
				o,
				a
			],
			[
				s,
				c,
				a
			],
			[
				r,
				c,
				a
			]
		], [
			0,
			0,
			1
		], "slab2");
	}
	for (let n of r.boundary_edges_mm) {
		let [r, o] = n.map((e) => e.map(Number));
		e.face(t, [
			[...r, i],
			[...o, i],
			[...o, a],
			[...r, a]
		], null, "slab2");
		for (let n of [i, a]) e.line(t, [...r, n], [...o, n]);
	}
}
function Ur(e) {
	let t = Pr(), n = Fr(), r = n && X(e, "slabSpliceMarks", {
		visible: k.showMesh,
		opacity: .68,
		order: 14,
		explodeOrder: 2
	});
	for (let i of A().field_mesh) {
		let a = Sr[i.position - 1], o = X(e, a, {
			visible: k.showMesh,
			order: 12,
			explodeOrder: 2
		});
		for (let [s, { axis: c, axis_z_mm: l, segments_mm: u }] of i.directions.entries()) {
			let d = +l + Number(t?.z_shift_by_mesh_mm[i.position - 1] ?? 0), f = c === "x" ? (e, t) => [
				+t,
				e,
				d
			] : (e, t) => [
				e,
				+t,
				d
			], p = (t, n) => {
				for (let [r, a, s] of t) e.tube(o, f(r, a), f(r, s), i.diameter_mm / 2, 8, n);
			};
			if (n) {
				let t = n.directions[s];
				for (let n of t.rows) {
					p(n.pieces, n.id);
					for (let [t, [i, a]] of n.laps.entries()) {
						let o = Math.min(n.pieces[t][0], n.pieces[t + 1][0]) - 2, s = Math.max(n.pieces[t][0], n.pieces[t + 1][0]) + 2, l = [
							[o, i],
							[s, i],
							[s, a],
							[o, a]
						].map(([e, t]) => [...f(e, t).slice(0, 2), d + 8]);
						c === "x" && l.reverse(), e.face(r, l, [
							0,
							0,
							1
						], n.id);
					}
				}
				for (let e of t.unplaced) p([[e.station_mm, ...e.source_span_mm]], a);
			} else p(u, a);
		}
	}
	si(e), Yr(e), t && ei(e, t);
}
function Wr(e) {
	k.spliceLimit = e, e && (k.chairView = "", k.showHoops = !1, k.showOpeningTrim = !1, k.showLandingJoint = !1, k.showMesh = !0);
}
function Gr(e) {
	B("dialog-close").click(), Wr(e), Z("stairs", () => {
		let e = Fr(), t = e.directions.find((e) => e.disjoint_forced_pairs.length) ?? e.directions[1], n = t.disjoint_forced_pairs[0], r = n ? t.rows.find((e) => e.id === n.rows[0]) : t.rows.find((e) => e.laps.length);
		if (!r) return;
		let i = (r.laps[0][0] + r.laps[0][1]) / 2, a = r.station_mm + (n ? 100 : 0);
		q.target = t.axis === "x" ? [
			i,
			a,
			3200
		] : [
			a,
			i,
			3200
		], q.span = 2240 * q.fitAspect(), q.yaw = 0, q.pitch = .16, q.request(), op(r.id);
	});
}
function Kr() {
	return z(["facts", "structure"], () => {
		let e = A(), t = I.slab2.splice_rules, n = e.splice_trials[0].directions.flatMap((e) => e.disjoint_forced_pairs), r = n[0], i = e.field_mesh[0], a = (e) => `<button data-slab-splice-focus="${e.limit_mm}">${U(e.limit_mm / 1e3)} м в 3D</button>`;
		K("КЖ-7 / КЖ-8", "Нахлёсты полевых сеток Пм 1", `
   <p>Нахлёст ${W("slab.Пм1.splice.length", U(t.lap_length_mm) + " мм")}. Чистый промежуток между соседними нахлёстами ${W("slab.Пм1.splice.min_stagger", U(t.clear_between_laps_mm) + " мм")}. ${V(t.note_ru)}</p>
   <div class="table-wrap"><table><thead><tr><th>Предел детали</th><th>Нахлёсты на сетку</th><th>Сталь на стыки, м</th><th>Всего на сетку, м</th><th>Примерка</th></tr></thead><tbody>
    ${e.splice_trials.map((e) => `<tr><td>${U(e.limit_mm / 1e3)} м</td><td>${U(e.per_mesh.laps)}</td><td>${U(e.per_mesh.added_lap_m, 3)}</td><td>${U(e.per_mesh.cut_length_m, 3)}</td><td>${a(e)}</td></tr>`).join("")}
   </tbody></table></div>
   ${r ? `<p>Для 6 м найдено ${n.length} непересекающихся пар рядов, в каждой нужно добавить хотя бы один стык. Например, Y = ${r.stations_mm.map((e) => U(e)).join(" и ")} мм. Начала единственных нахлёстов в обоих рядах помещаются в диапазон X от ${U(r.windows_mm[0][0])} до ${U(r.windows_mm[0][1])} мм. Максимальный разнос ${U(r.max_start_separation_mm)} мм при требуемых ${U(t.lap_length_mm + t.clear_between_laps_mm)} мм между началами.</p>` : ""}
   <p>В КЖ-8 указано ${U(i.issued_length_m)} м на каждую из двух сеток. В расчёт вошло полевое армирование. Обрамление проёмов, зоны рабочих стыков и закупка остаются открытыми.</p>
   <h3>Пример раскроя обеих сеток</h3><p>${V(t.stock_note_ru)}</p>
   <div class="table-wrap"><table><thead><tr><th>Заготовка</th><th>Заготовок в пробе</th><th>Нижняя оценка по длине</th><th>Остаток, м</th></tr></thead><tbody>
    ${e.splice_trials.filter((e) => e.pooled_stock).map((e) => `<tr><td>${U(e.limit_mm / 1e3)} м</td><td>${U(e.pooled_stock.count)}</td><td>${U(e.pooled_stock.lower_bound)}</td><td>${U(e.pooled_stock.offcut_m, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <div class="buttons-row">
   ${G("house_2", 12, "КЖ-7 · деталь нахлёста")}${G("house_2", 13, "КЖ-8 · сталь")}</div>`);
	});
}
function qr(e = 6e3, t = "existing") {
	return z(["facts", "structure"], () => {
		let n = I.slab2, r = n.splice_coordination_rules;
		K("КЖ-7 / КЖ-8", "Перенос нахлёстов у проёмов Пм 1", `
   <p>${V(r.note)}</p>
   <div class="row-controls">
    <label>Привязка проёма <select id="pm1-refit-variant">${n.variants.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
    <label>Предел заготовки <select id="pm1-refit-limit">${n.splice_rules.piece_length_limits_mm.map((e) => `<option value="${e}">${U(e / 1e3)} м</option>`).join("")}</select></label>
    <label>Разводка <select id="pm1-refit-mode">${Object.entries(r.service_modes).map(([e, t]) => `<option value="${e}">${V(t)}</option>`).join("")}</select></label>
   </div>
   <div id="pm1-refit-detail"></div>
   <div class="dialog-links">${G("house_2", 12, "КЖ-7 · нахлёст и разбежка")}${G("house_2", 13, "КЖ-8 · обрамление")}</div>`);
		let i = B("pm1-refit-variant"), a = B("pm1-refit-limit"), o = B("pm1-refit-mode");
		i.value = A().id, a.value = String(e), o.value = t;
		function s() {
			let e = n.variants.find((e) => e.id === i.value), t = e.splice_coordination[o.value], r = t.find((e) => e.limit_mm === +a.value), s = (e) => e.laps.map(([e, t]) => U(e) + "…" + U(t)).join(" / ") || "—";
			B("pm1-refit-detail").innerHTML = `
    <div class="table-wrap"><table id="pm1-refit-summary"><thead><tr><th>Заготовка</th><th>Оси обрамления на ярус до → после</th>
    <th>Из них свободны от труб</th><th>Дополнительные нахлёсты на ярус</th><th>Добавка стали на две сетки, м</th><th>Заготовок на две сетки до → после</th></tr></thead><tbody>
    ${t.map((e) => `<tr><th>${U(e.limit_mm / 1e3)} м</th><td>${e.axes_before_per_mesh} → ${e.axes_after_per_mesh}</td><td>${e.axes_with_pipes_per_mesh}</td>
     <td>${e.extra_laps_per_mesh}</td><td>${U(e.extra_mesh_both_m, 3)}</td><td>${e.pooled_stock_before.count} → ${e.pooled_stock_after.count}</td></tr>`).join("")}
    </tbody></table></div>
    <div class="table-wrap"><table id="pm1-refit-rows"><thead><tr><th>Полоса сетки</th><th>Нахлёсты до, мм</th><th>Нахлёсты после, мм</th>
     <th>Чистый промежуток до соседних нахлёстов, мм</th><th>До ближайшей трубы, мм</th><th>Положение в 3D</th></tr></thead><tbody>
    ${r.changes.map((e) => `<tr><th>${e.axis === "x" ? "Y" : "X"} = ${U(e.station_mm)} мм</th>
     <td>${s(e.before)}</td><td>${s(e.after)}</td><td>${e.min_neighbour_clear_mm === null ? "—" : U(e.min_neighbour_clear_mm)}</td>
     <td>${U(e.nearest_pipe.distance_mm, 3)}</td>
     <td><button data-slab-refit-row="${V(e.id)}" data-refit-stage="before">До</button>
     <button data-slab-refit-row="${V(e.id)}" data-refit-stage="after">После</button></td></tr>`).join("")}
    </tbody></table></div>
    ${r.pipe_hits.length ? `<p>Пересечения с трубами при выбранной раскладке</p>
     <ul>${r.pipe_hits.map((e) => `<li>${V(e.label)} · полевых полос ${e.field_after.length}, осей обрамления ${e.trim.length} на ярус</li>`).join("")}</ul>` : ""}
    ${r.unresolved.length ? `<p>Оси в конфликте с сеткой</p><ul>${r.unresolved.map((t) => {
				let n = e.plan_trim.axes.find((e) => e.id === t.id);
				return `<li>${ui[n.hole_id]} · ${di[n.side]} грань · отступ ${U(n.offset_from_edge_mm)} мм</li>`;
			}).join("")}</ul>` : ""}
    <p>Рабочие зоны стыков, монтажные допуски и закупка остаются открытыми.</p>`;
			for (let t of B("pm1-refit-rows").querySelectorAll("[data-slab-refit-row]")) t.onclick = () => Jr(e.id, o.value, r.limit_mm, t.dataset.slabRefitRow, t.dataset.refitStage);
		}
		i.onchange = a.onchange = o.onchange = s, s();
	});
}
function Jr(e, t, n, r, i) {
	return B("source-dialog").close(), k.slabVariant = e, $(L ? "slab" : "model", "stairs", () => {
		let e = q, a = I.slab2, o = A(), s = o.splice_coordination[t].find((e) => e.limit_mm === n).changes.find((e) => e.id === r), c = "xy".indexOf(s.axis), l = o.plan_trim.axes.filter((e) => e.field_hits[String(n)].some((e) => e.splice_row_id === r)), u = Math.min(...l.map((e) => +e.start_mm)) - 330, d = Math.max(...l.map((e) => +e.end_mm)) + 330, f = [s.station_mm, ...l.map((e) => +e.station_mm)], p = Math.min(...f) - 330, m = Math.max(...f) + 330, h = (e, t, n) => c === 0 ? [
			e,
			t,
			n
		] : [
			t,
			e,
			n
		], g = [...h(u, p, 0).slice(0, 2), ...h(d, m, 0).slice(0, 2)];
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = !1;
		let _ = Object.fromEntries([
			"Concrete",
			"Trim",
			"Prior",
			"Refit",
			"Pipe"
		].map((t) => {
			let n = X(e, "slabSpliceRefit" + t, { showEdges: !1 });
			return N.savedVisibility.set(n.id, !1), [t, n];
		}));
		for (let t of o.disjoint_rectangles_mm) {
			let n = t.map((e, t) => t < 2 ? Math.max(e, g[t]) : Math.min(e, g[t]));
			n[0] < n[2] && n[1] < n[3] && e.box(_.Concrete, n[0], n[1], +a.bottom_mm, n[2], n[3], +a.bottom_mm + 18, null, !1);
		}
		let v = "refit:" + r + ":" + i;
		for (let [t, n, r] of s[i].pieces) {
			let a = Math.max(n, u), o = Math.min(r, d);
			if (!(a >= o)) for (let n of l[0].z_mm) e.tube(i === "before" ? _.Prior : _.Refit, h(a, t, +n), h(o, t, +n), 6, 12, v);
		}
		for (let t of l) for (let n of t.z_mm) e.tube(_.Trim, h(+t.start_mm, +t.station_mm, +n), h(+t.end_mm, +t.station_mm, +n), 6, 12, v);
		for (let n of a.splice_coordination_rules.service_crossings[t]) {
			let [t, r] = n.xy_mm;
			g[0] < t && t < g[2] && g[1] < r && r < g[3] && e.tube(_.Pipe, [
				t,
				r,
				+a.bottom_mm
			], [
				t,
				r,
				+a.top_mm
			], n.diameter_mm / 2, 18, v);
		}
		P(e, v, {
			title: "Полоса сетки Пм 1",
			facts: a.splice_coordination_rules.input_fact_ids,
			sheets: [["house_2", 12], ["house_2", 13]],
			note: "Оси показаны в пределах локального фрагмента."
		});
		for (let t of Object.values(_)) e.commitLayer(t);
		F(e), e.target = h((u + d) / 2, (p + m) / 2, +a.bottom_mm + 85), e.span = (d - u) * 1.12 * e.fitAspect(), e.yaw = -.35, e.pitch = .68, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "Пм 1 · " + (c === 0 ? "Y" : "X") + " = " + U(s.station_mm) + " мм", B("scene-status").textContent = i === "before" ? "До переноса" : "После переноса", B("scene-notice").innerHTML = `${i === "before" ? "Исходный участок сетки показан красным." : "Переразложенная полоса сетки показана зелёным."} Синим показано обрамление.
   `, Q(), e.request();
	});
}
function Yr(e) {
	let t = I.slab2.opening_hoop_rules, [n, r] = t.axis_z_mm.map(Number), [i, a, o, s, c] = wr.map((t) => X(e, t, {
		visible: k.showHoops,
		order: 15,
		explodeOrder: 2
	})), l = A().opening_hoops;
	for (let c of l.items) {
		let l = c.fits_body ? c.fits_with_plan_clearance ? c.field_hits_per_mesh.length ? a : i : o : s, u = (e, t) => c.along_axis === "x" ? [
			+c.station_mm,
			+e,
			t
		] : [
			+e,
			+c.station_mm,
			t
		], d = [
			u(c.tip_mm, n),
			u(c.web_mm, n),
			u(c.web_mm, r),
			u(c.tip_mm, r)
		];
		for (let n = 1; n < d.length; n++) e.tube(l, d[n - 1], d[n], t.diameter_mm / 2, 8, c.id);
	}
	for (let t of l.crossing_arm_pairs) for (let n of t.points_mm) {
		let [r, i, a] = n.map(Number);
		e.tube(c, [
			r,
			i,
			a - 8
		], [
			r,
			i,
			a + 8
		], 6, 8, t.items[0]);
	}
}
function Xr(e) {
	B("dialog-close").click(), k.chairView = "", k.spliceLimit = 0, k.showHoops = !0, k.showMesh = e !== "between", k.showLandingJoint = !1, k.showOpeningTrim = !1, Z("stairs", () => {
		let t = A().opening_hoops, n = t.items;
		if (e === "mutual" && t.crossing_arm_pairs.length) {
			let e = t.crossing_arm_pairs[0], [n, r, i] = e.points_mm[1].map(Number);
			q.target = [
				n,
				r,
				i - 65
			], q.span = 710 * q.fitAspect(), q.yaw = -.78, q.pitch = 1.06, q.request(), op(e.items[0]);
			return;
		}
		let r = n.find((t) => e === "between" ? t.hole_id === "stair-opening" && t.side === "north" && !t.fits_body : e === "field" ? t.hole_id === "vent3" && t.side === "north" && t.field_hits_per_mesh.length : t.hole_id === "vent1" && t.side === "east" && t.fits_with_plan_clearance);
		if (!r) return;
		let i = +r.station_mm, a = (+r.web_mm + +r.tip_mm) / 2;
		q.target = r.along_axis === "x" ? [
			i,
			a,
			3110
		] : [
			a,
			i,
			3110
		], q.span = 760 * q.fitAspect(), q.yaw = -.78, q.pitch = 1.06, q.request(), op(r.id);
	});
}
function Zr() {
	return z(["facts", "structure"], () => {
		let e = I.slab2.opening_hoop_rules, t = A().opening_hoops, n = t.takeoff, r = {
			"stair-opening": "Лестничный проём",
			vent1: "ВК-1",
			vent2: "ВК-2",
			vent3: "ВК-3"
		}, i = {
			south: "юг",
			north: "север",
			west: "запад",
			east: "восток"
		};
		K("КЖ-7 / КЖ-8", "Хомуты обрамления Пм 1", `
   <p>Позиция 4 Ø${U(e.diameter_mm)}. Прямые участки по эскизу ${U(e.width_mm)} × ${U(e.height_mm)} мм дают ${U(e.straight_leg_length_mm)} мм. Заготовка по КЖ-8 ${U(e.issued.blank_length_mm)} мм. Разница ${U(e.stock_minus_legs_mm)} мм включает открытые размеры концевых участков и учёт гибов.</p>
   <p>${V(e.placement_ru)} В примере от оси стенки до грани отверстия ${U(e.web_offset_mm)} мм. До поверхности верхнего и нижнего плеча от грани бетона ${U(e.nominal_vertical_clearance_mm)} мм.</p>

   <p>Из ${U(n.raw_positions)} мест ${U(n.fits_with_plan_clearance)} укладываются в принятый габарит с отступом в плане. Из них ${U(n.field_clashes_in_fitting_positions)} пересекают полевую сетку. Найдено ${U(n.mutual_arm_crossing_pairs)} пары хомутов с пересечением плеч. Точки пересечений отмечены фиолетовым. После исключения всех отмеченных конфликтов остаётся ${U(n.clear_of_field_and_arm_crossings)} мест с проверенными прямыми участками.</p>
   <div class="table-wrap"><table><thead><tr><th>Проём</th><th>Грань</th><th>Места по шагу</th><th>С принятым отступом</th><th>Пересекают сетку</th></tr></thead><tbody>
    ${t.groups.map((e) => `<tr><td>${r[e.hole_id]}</td><td>${i[e.side]}</td><td>${U(e.candidates)}</td><td>${U(e.within_with_plan_clearance)}</td><td>${U(e.field_clashes_inside)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>При общем сдвиге первого шага вдоль граней получаются количества ${t.phase_counts.join(", ")} до проверки коллизий. КЖ-8 указывает ${W("slab.Пм1.rebar.4.quantity", U(e.issued.count) + " шт.")} и ${U(e.issued.mass_kg, 2)} кг по строке. Рабочее размещение, гибы и количество остаются открытыми.</p>

   <div class="buttons-row">${G("house_2", 12, "КЖ-7 · сечение 2–2")}${G("house_2", 13, "КЖ-8 · хомут и ведомость")}</div>`);
	});
}
function Qr(e = 6e3, t = "existing") {
	return z(["facts", "structure"], () => {
		let n = I.slab2, r = n.hoop_coordination_rules;
		K("КЖ-7 / КЖ-8", "Начало шага хомутов Пм 1", `
   <p>Проверены различимые группы КЖ-7 с шагом ${U(r.pitch_mm)} мм. Начальный отступ от каждой читаемой границы менялся от 1 до ${U(r.pitch_mm)} мм. Сначала сравнивали число мест у полного обрамления, затем общее число свободных мест и число пропусков в ряду.</p>
   <div class="row-controls">
    <label>Привязка проёма <select id="hoop-phase-variant">${n.variants.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
    <label>Предел заготовки <select id="hoop-phase-limit">${n.splice_rules.piece_length_limits_mm.map((e) => `<option value="${e}">${U(e / 1e3)} м</option>`).join("")}</select></label>
    <label>Разводка <select id="hoop-phase-mode">${Object.entries(n.splice_coordination_rules.service_modes).map(([e, t]) => `<option value="${e}">${V(t)}</option>`).join("")}</select></label>
   </div>
   <div id="hoop-phase-detail"></div>
   <p>Осевая высота 150 мм даёт по 12 мм до поверхности хомута сверху и снизу. Рабочие отметки, загибы, сопряжение с продольными стержнями и количество открыты.</p>
   <div class="dialog-links">${G("house_2", 12, "КЖ-7 · план и сечение")}${G("house_2", 13, "КЖ-8 · хомут и ведомость")}</div>`);
		let i = B("hoop-phase-variant"), a = B("hoop-phase-limit"), o = B("hoop-phase-mode"), s = B("hoop-phase-detail");
		i.value = A().id, a.value = String(e), o.value = t;
		function c() {
			let e = n.variants.find((e) => e.id === i.value), t = e.hoop_coordination[o.value].find((e) => e.limit_mm === +a.value);
			s.innerHTML = `<p>На читаемых участках помещается до ${U(t.independent_face_max)} центров до проверки коллизий. При отдельном выборе начала на каждой стороне получается до ${U(t.independent_clear_face_max)} свободных мест до проверки взаимных пересечений хомутов. По ведомости КЖ-8 — ${W("slab.Пм1.rebar.4.quantity", U(n.opening_hoop_rules.issued.count) + " шт.")}.</p>
   <div class="table-wrap"><table id="hoop-phase-summary"><thead><tr><th>Начало шага</th><th>Намечено</th><th>Свободно</th><th>У полного обрамления</th><th>Прямые оси, м</th></tr></thead><tbody>
    ${[["По центрам граней", t.nominal], [U(t.fitted.phase_mm) + " мм от начала группы", t.fitted]].map(([e, t]) => `<tr><th>${e}</th><td>${t.raw}</td><td>${t.retained}</td><td>${t.with_complete_trim}</td><td>${U(t.straight_axes_m, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <div class="table-wrap"><table id="hoop-phase-edges"><thead><tr><th>Грань</th><th>Свободно до → после</th><th>Отступ в плане</th><th>Препятствия</th><th>Соседние хомуты</th><th>Локальный 3D-вид</th></tr></thead><tbody>
    ${t.fitted.groups.map((e, n) => `<tr><th>${ui[e.hole_id]} · ${di[e.side]}</th>
     <td>${t.nominal.groups[n].retained} → ${e.retained}</td><td>${e.outside_cover}</td>
     <td>${Object.entries(e.obstacles).map(([e, t]) => `${{
				field: "сетка",
				trim: "обрамление",
				chair: "фиксатор",
				pipe: "труба"
			}[e]} · ${t}`).join(", ") || "—"}</td>
     <td>${e.mutual_count}</td><td><button data-hoop-phase-detail="${n}" data-hoop-stage="nominal">До</button> <button data-hoop-phase-detail="${n}" data-hoop-stage="fitted">После</button></td></tr>`).join("")}
   </tbody></table></div>`;
			for (let n of s.querySelectorAll("[data-hoop-phase-detail]")) n.onclick = () => $r(e.id, t, o.value, n.dataset.hoopStage, +n.dataset.hoopPhaseDetail);
		}
		i.onchange = a.onchange = o.onchange = c, c();
	});
}
function $r(e, t, n, r, i) {
	let a = t[r], o = a.groups[i];
	return B("source-dialog").close(), k.slabVariant = e, $(L ? "slab" : "model", "stairs", () => {
		let e = q, t = I.slab2, n = t.opening_hoop_rules, i = +t.bottom_mm, s = (e, t, n, r) => e === "x" ? [
			t,
			n,
			r
		] : [
			n,
			t,
			r
		], c = n.diameter_mm / 2, [l, u] = n.axis_z_mm.map(Number), d = o.preview.half_span_mm, [f, p] = s(o.axis, o.preview.station_mm, (o.web_mm + o.tip_mm) / 2, 0), m = [
			f - d,
			p - d,
			f + d,
			p + d
		];
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = !1;
		let h = Object.fromEntries([
			"Concrete",
			"Field",
			"Trim",
			"Other",
			"Fit",
			"Blocked"
		].map((t) => {
			let n = X(e, "slabHoopPhase" + t, { showEdges: !1 });
			return N.savedVisibility.set(n.id, !1), [t, n];
		}));
		for (let t of A().disjoint_rectangles_mm) {
			let [n, r, a, o] = t.map((e, t) => t < 2 ? Math.max(e, m[t]) : Math.min(e, m[t]));
			n < a && r < o && e.box(h.Concrete, n, r, i, a, o, i + 12, null, !1);
		}
		let g = "hoop-phase:" + o.hole_id + ":" + o.side;
		function _(t, n, r, i) {
			if ([0, 1].some((e) => Math.max(n[e], r[e]) < m[e] || Math.min(n[e], r[e]) > m[e + 2])) return;
			let a = (e) => e.map((e, t) => t < 2 ? Math.max(m[t], Math.min(e, m[t + 2])) : e), o = a(n), s = a(r);
			o.some((e, t) => e !== s[t]) && e.tube(t, o, s, i, 12, g);
		}
		for (let e of o.preview.steel_indices) {
			let [, t, , , n, r, i] = A().hoop_preview_steel[e];
			_(h[t === "field" ? "Field" : t === "trim" ? "Trim" : "Other"], r, i, n);
		}
		for (let e of a.groups) for (let t of e.items) {
			let n = [
				[e.tip_mm, l],
				[e.web_mm, l],
				[e.web_mm, u],
				[e.tip_mm, u]
			].map(([n, r]) => s(e.axis, t.station_mm, n, r));
			for (let e = 1; e < n.length; e++) _(t.retained ? h.Fit : h.Blocked, n[e - 1], n[e], c);
		}
		P(e, g, {
			title: `${ui[o.hole_id]} · ${di[o.side]} грань`,
			facts: t.hoop_coordination_rules.input_fact_ids,
			sheets: [["house_2", 12], ["house_2", 13]]
		});
		for (let t of Object.values(h)) e.commitLayer(t);
		F(e), e.target = [
			f,
			p,
			i + 85
		], e.span = 720 * e.fitAspect(), e.yaw = -.58, e.pitch = .65, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = ui[o.hole_id] + " · " + di[o.side] + " грань", B("scene-status").textContent = r === "nominal" ? "По центрам граней" : "Начальный отступ " + U(a.phase_mm) + " мм", B("scene-notice").innerHTML = "Зелёным показаны свободные прямые участки хомутов. Красным выделены места с коллизиями или малым отступом.\n   ", Q(), e.request();
	});
}
function ei(e, t) {
	let n = I.slab2.chair_rules, r = A().chair_fit, i = X(e, t.id === "axis" ? "slabChairAxis" : "slabChairSurface", {
		order: 14,
		explodeOrder: 2
	}), a = n.diameter_mm / 2;
	for (let o of r.sites) {
		let [r, s] = o.centre_mm, c = +t.levels.find((e) => e.bridge_axis === o.bridge_axis).foot_z_mm, l = n.wire_offsets_mm.map((e) => {
			let [t, n, i] = e.map(Number);
			return o.bridge_axis === "x" ? [
				r + t,
				s + n,
				c + i
			] : [
				r + n,
				s + t,
				c + i
			];
		});
		for (let t = 1; t < l.length; t++) e.tube(i, l[t - 1], l[t], a, 8, o.id);
	}
	let o = X(e, "slabChairRejected", {
		order: 15,
		explodeOrder: 2
	});
	for (let t of r.rejections) {
		let [n, r] = t.centre_mm, i = +I.slab2.top_mm + 6;
		e.line(o, [
			n - 27,
			r - 27,
			i
		], [
			n + 27,
			r + 27,
			i
		]), e.line(o, [
			n - 27,
			r + 27,
			i
		], [
			n + 27,
			r - 27,
			i
		]);
	}
}
function ti(e) {
	k.chairView = e, e && (k.showMesh = !0, k.showLandingJoint = !1, k.showOpeningTrim = !1, k.showHoops = !1, k.spliceLimit = 0);
}
function ni(e) {
	B("dialog-close").click(), ti(e), Z("stairs", () => {
		let e = A().chair_fit.sites, t = e.find((e) => e.id === "pm1-chair-9000-7200") ?? e[0];
		t && (q.target = [...t.centre_mm, 3110], q.span = 1200 * q.fitAspect(), q.yaw = -.82, q.pitch = 1.08, q.request(), op(t.id));
	});
}
function ri() {
	return z(["facts", "structure"], () => {
		let e = A(), t = I.slab2.chair_rules, n = e.chair_fit, r = n.takeoff;
		K("КЖ-7 / КЖ-8", "Фиксаторы сеток Пм 1", `
   <p>Позиция 3 Ø${U(t.diameter_mm)}. Высота по эскизу ${U(t.dimensions_mm.height)} мм, мостик ${U(t.dimensions_mm.width)} мм, две ножки по ${U(t.dimensions_mm.foot)} мм. Оси проволоки приняты по размерам эскиза.</p>
   <div class="table-wrap"><table><thead><tr><th>Размер по КЖ-7</th><th>До поверхности наружного стержня, мм</th><th>Доступная осевая высота, мм</th><th>Избыток высоты детали, мм</th><th>Сверка в 3D</th></tr></thead><tbody>
    ${t.interpretations.map((e) => `<tr><td>${V(e.label)}</td><td>${U(e.outer_bar_face_clearance_mm)}</td><td>${U(e.levels[0].available_axis_height_mm)}</td><td>${U(e.levels[0].height_excess_mm)}</td><td></td></tr>`).join("")}
   </tbody></table></div>
   <p>С шагом ${U(t.pitch_mm)} мм и сдвигом соседнего ряда ${U(t.row_stagger_mm)} мм от осей 1/А получено ${U(n.centre_count)} центров. Отступ у контура исключает ${U(n.cover_rejections)} мест, участки сетки исключают ещё ${U(n.missing_support_rejections)}. ${V(t.orientation_rule)}</p>
   <p>В варианте с размером до осей получается ${U(r.count)} шт., ${U(r.length_m, 3)} м и ${U(r.mass_kg, 2)} кг по табличной массе. При проверенных сдвигах начала шага — ${n.phase_count_range.join("–")} шт. По КЖ-8 указано ${W("slab.Пм1.rebar.3.quantity", U(t.issued.count) + " шт.")} длиной ${W("slab.Пм1.rebar.3.length", U(t.issued.length_mm) + " мм")}. Рабочая привязка, радиусы гибов и закупочное количество открыты.</p>

   <div class="buttons-row">${G("house_2", 12, "КЖ-7 · сечение 1–1")}${G("house_2", 13, "КЖ-8 · эскиз и ведомость")}</div>`);
	});
}
var ii = {
	issued: "Высота 90 мм · пересечение",
	fitted: "Высота 78 мм · три касания",
	obstacle: "ВК-1 · до смещения",
	shift: "ВК-1 · после смещения"
};
function ai(e = 6e3, t = "existing") {
	return z(["facts", "structure"], () => {
		let n = I.slab2, r = n.chair_coordination_rules;
		K("КЖ-7 / КЖ-8", "Посадка фиксаторов Пм 1", `
   <p>Для сеток с 30 мм до наружной поверхности стержня между двумя ножками и мостиком требуется ${U(r.derived_height_mm)} мм по осям. КЖ-8 указывает ${U(r.issued_height_mm)} мм. Проверены две нижние опоры и касание верхней сетки с учётом обрамления, прямых участков хомутов и вертикальных труб.</p>
   <div class="row-controls">
    <label>Привязка проёма <select id="chair-seat-variant">${n.variants.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
    <label>Предел заготовки <select id="chair-seat-limit">${n.splice_rules.piece_length_limits_mm.map((e) => `<option value="${e}">${U(e / 1e3)} м</option>`).join("")}</select></label>
    <label>Разводка <select id="chair-seat-mode">${Object.entries(n.splice_coordination_rules.service_modes).map(([e, t]) => `<option value="${e}">${V(t)}</option>`).join("")}</select></label>
   </div>
   <div id="chair-seat-summary"></div>
   <p>По осевой схеме 78 мм на деталь приходится ${U(r.derived_axis_length_mm)} мм без учёта гибов. Расчётная масса пропорциональна осевой длине. Форма гибов, монтажное положение и закупочное количество остаются открытыми.</p>
   <div class="dialog-links">${G("house_2", 12, "КЖ-7 · установка")}${G("house_2", 13, "КЖ-8 · эскиз и ведомость")}</div>`);
		let i = B("chair-seat-variant"), a = B("chair-seat-limit"), o = B("chair-seat-mode"), s = B("chair-seat-summary");
		i.value = A().id, a.value = String(e), o.value = t;
		function c() {
			let e = n.variants.find((e) => e.id === i.value), t = e.chair_coordination[o.value].find((e) => e.limit_mm === +a.value), r = [
				["Высота по КЖ-8", t.issued],
				["Высота по посадке", t.fitted],
				["С местным смещением", t.fitted.shifted_quantities]
			];
			s.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Примерка</th><th>Сели из ${U(e.chair_fit.count)} мест</th><th>Длина осей, м</th><th>Масса, кг</th></tr></thead><tbody>
    ${r.map(([e, t]) => `<tr><th>${e}</th><td>${U(t.count)}</td><td>${U(t.axis_length_m, 3)}</td><td>${U(t.equivalent_mass_kg, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   ${t.fitted.shifts.length ? `<div class="table-wrap"><table><thead><tr><th>Исходный центр X / Y, мм</th><th>Новый X, мм</th><th>До прежней помехи, мм</th></tr></thead><tbody>
    ${t.fitted.shifts.map((e) => `<tr><td>${e.original_centre_mm.map((e) => U(e)).join(" / ")}</td><td>${U(e.centre_mm[0])}</td><td>${e.gap_to_original_obstacles_mm === null ? "—" : U(e.gap_to_original_obstacles_mm, 3)}</td></tr>`).join("")}
   </tbody></table></div>` : ""}
   <div class="buttons-row">${Object.entries(ii).filter(([e]) => ["issued", "fitted"].includes(e) || t.fitted.examples[e]).map(([e, t]) => `<button data-chair-seat-view="${e}">${t}</button>`).join("")}</div>`;
			for (let n of s.querySelectorAll("[data-chair-seat-view]")) n.onclick = () => oi(e.id, t, o.value, n.dataset.chairSeatView);
		}
		i.onchange = a.onchange = o.onchange = c, c();
	});
}
function oi(e, t, n, r) {
	let i = r === "issued" ? t.issued.examples.section : t.fitted.examples[r === "fitted" ? "section" : r];
	return B("source-dialog").close(), k.slabVariant = e, $(L ? "slab" : "model", "stairs", () => {
		let e = q, t = I.slab2, [n, a] = i.centre_mm, o = +t.bottom_mm, s = [
			n - 310,
			a - 310,
			n + 310,
			a + 310
		];
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = !1;
		let c = Object.fromEntries([
			"Concrete",
			"Lower",
			"Upper",
			"Obstacle",
			"Chair"
		].map((t) => {
			let n = X(e, "slabChairSeat" + t, { showEdges: !1 });
			return N.savedVisibility.set(n.id, !1), [t, n];
		}));
		for (let t of A().disjoint_rectangles_mm) {
			let [n, r, i, a] = t.map((e, t) => t < 2 ? Math.max(e, s[t]) : Math.min(e, s[t]));
			n < i && r < a && e.box(c.Concrete, n, r, o, i, a, o + 12, null, !1);
		}
		let l = "chair-seat:" + r, u = (e) => e.map((e, t) => t < 2 ? Math.max(s[t], Math.min(e, s[t + 2])) : e);
		for (let [, t, n, , r, a, o] of i.steel) {
			let i = u(a), s = u(o);
			i.some((e, t) => e !== s[t]) && e.tube(t === "field" ? n === 1 ? c.Lower : c.Upper : c.Obstacle, i, s, r, 14, l);
		}
		for (let n = 1; n < i.wire_mm.length; n++) e.tube(c.Chair, i.wire_mm[n - 1], i.wire_mm[n], t.chair_rules.diameter_mm / 2, 14, l);
		P(e, l, {
			title: ii[r],
			facts: t.chair_coordination_rules.input_fact_ids,
			sheets: [["house_2", 12], ["house_2", 13]]
		});
		for (let t of Object.values(c)) e.commitLayer(t);
		F(e), e.target = [
			n,
			a,
			o + 85
		], e.span = 760 * e.fitAspect(), e.yaw = -.58, e.pitch = .63, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "Пм 1 · фиксатор позиции 3", B("scene-status").textContent = ii[r], B("scene-notice").innerHTML = "Фиксатор зелёный, нижняя сетка серая, верхняя синяя. Помеха обрамления показана красным.\n   ", Q(), e.request();
	});
}
function si(e) {
	let t = A().opening_trim, n = I.slab2.opening_trim_rules, r = Cr.map((t) => X(e, t, {
		visible: k.showOpeningTrim && !k.openingPlanHole,
		order: 14,
		explodeOrder: 2
	}));
	for (let i of t.axes) {
		let t = Number(i.station_mm), a = (e, n) => i.axis === "x" ? [
			+e,
			t,
			+n
		] : [
			t,
			+e,
			+n
		];
		for (let t of i.intervals) {
			let o = r[[
				"covered",
				"reduced_cover",
				"outside"
			].indexOf(t.status)];
			for (let r of i.z_mm) e.tube(o, a(t.start_mm, r), a(t.end_mm, r), n.diameter_mm / 2, 8, i.id);
		}
	}
	let [i, a, o, s] = t.between_openings.bounds_mm.map(Number), c = +I.slab2.top_mm + 4, l = [
		[
			i,
			a,
			c
		],
		[
			o,
			a,
			c
		],
		[
			o,
			s,
			c
		],
		[
			i,
			s,
			c
		]
	], u = r.at(-1);
	e.face(u, l, [
		0,
		0,
		1
	], u.id), e.polyline(u, l, !0), e.labels.push({
		text: `Между проёмами · ${U(t.between_openings.width_mm)} мм`,
		p: [
			(i + o) / 2,
			(a + s) / 2,
			c + 65
		],
		id: u.id,
		layer: u.id,
		color: "#8b3c24"
	});
	let d = X(e, "slabTrimPlan", {
		visible: k.showOpeningTrim && !!k.openingPlanHole,
		order: 15,
		explodeOrder: 2
	});
	for (let { hole_id: n, plan_group: r } of t.sides) {
		if (n !== k.openingPlanHole || !r.edge_segment_mm) continue;
		let [[t, i], [a, o]] = r.edge_segment_mm.map((e) => e.map(Number)), s = t === a ? 27 : 0, l = i === o ? 27 : 0, u = c + 10, f = [
			[
				t - s,
				i - l,
				u
			],
			[
				a - s,
				o - l,
				u
			],
			[
				a + s,
				o + l,
				u
			],
			[
				t + s,
				i + l,
				u
			]
		];
		s && f.reverse(), e.face(d, f, [
			0,
			0,
			1
		], d.id);
	}
}
function ci(e, t = !1) {
	B("dialog-close").click(), k.showOpeningTrim = !0, k.openingPlanHole = t ? e : "", k.showLandingJoint = !1, k.chairView = "", k.spliceLimit = 0, Z("stairs", () => {
		let n = A(), r = n.opening_trim.between_openings, [i, a, o, s] = (e === "between" ? r : [n.opening, ...n.holes].find((t) => t.id === e)).bounds_mm.map(Number);
		q.target = [
			(i + o) / 2,
			(a + s) / 2,
			+I.slab2.top_mm
		], q.span = (e === "between" ? 2200 : Math.max(o - i, s - a) + 1800) * q.fitAspect(), q.yaw = 0, q.pitch = .12, q.request(), op(t ? "slabTrimPlan" : "slabTrimGap");
	});
}
function li() {
	return z(["facts", "structure"], () => {
		let e = A(), t = e.opening_trim, n = t.takeoff_per_mesh, r = t.between_openings, i = I.slab2.opening_trim_rules, a = {
			"stair-opening": "Лестничный проём",
			vent1: "ВК-1",
			vent2: "ВК-2",
			vent3: "ВК-3"
		}, o = {
			south: "юг",
			north: "север",
			west: "запад",
			east: "восток"
		}, s = {
			shown: "Группа видна",
			partial: "Группа видна от ВК-2 к востоку",
			no_distinct_group: "Отдельная группа не выделена",
			open_edge: "Открытый край плиты",
			shared_trace: "Линии совпадают с западной группой лестницы"
		}, c = e.checks.find((e) => e.id === "opening-east-from-vent2");
		K("КЖ-7 / КЖ-8", "Обрамление проёмов Пм 1", `
   <p>${V(e.label)}. От восточной грани ВК-2 до восточного края лестницы в модели ${U(c.value)} мм, по КЖ-7 ${W("slab.Пм1.opening.east_from_vent2", U(c.printed) + " мм")}. Бирюзовые отметки в 3D показывают участки граней с читаемыми группами. Длины стержней, анкеровка и совместное обрамление требуют уточнения.</p>
   <div class="buttons-row">${Object.entries(a).map(([e, t]) => `<button data-slab-plan-focus="${e}">КЖ-7 · ${t} в 3D</button>`).join("")}</div>
   <p>Между лестничным проёмом и ВК‑2 ${U(r.width_mm)} мм на участке длиной ${U(r.overlap_length_mm)} мм. Ближайшая типовая ось проходит на ${U(r.closest_axis_past_far_side_mm)} мм за дальнюю грань полосы. Ширина хомута по эскизу ${U(i.hoop_width_mm)} мм.</p>
   <div class="buttons-row"><button data-slab-trim-focus="between">Участок между проёмами в 3D</button>
    ${Object.entries(a).map(([e, t]) => `<button data-slab-trim-focus="${e}">${t}</button>`).join("")}


   </div>
   <p>${V(e.label)}. ${V(i.method)} Синим отмечены участки с принятым защитным отступом, янтарным — с меньшим отступом, красным — оси за границей бетона.</p>
   <div class="table-wrap"><table><thead><tr><th>Проём</th><th>Грань</th><th>Линии на КЖ-7</th><th>Вне бетона, м пробных осей</th><th>Целых осей с отступом</th><th>Из них с пересечением сетки</th></tr></thead><tbody>
    ${t.sides.map((e) => `<tr><td>${a[e.hole_id]}</td><td>${o[e.side]}</td><td>${s[e.plan_group.status]}</td><td>${U(e.outside_length_m, 3)}</td><td>${U(e.full_axes)}</td><td>${U(e.full_axes_clashing_with_field)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>На один ярус наложено ${U(n.axes)} пробных осей длиной ${U(n.gross_template_m, 3)} м. Целиком помещается ${U(n.full_axes)}, из них ${U(n.full_axes_clashing_with_field)} пересекают полевую сетку при принятой фазе. Между проверочными группами найдено ${U(n.identical_axis_pairs)} пар на общих осях и ${U(n.close_parallel_axis_pairs)} пар со сближенными параллельными осями. Закупочное количество и объединение групп остаются открытыми.</p>
   <div class="buttons-row">${i.plan_fact_ids.map((e) => W(e)).join(" ")}
   ${G("house_2", 12, "КЖ-7 · план и сечение 2–2")}${G("house_2", 13, "КЖ-8 · типовое обрамление")}</div>`);
	});
}
var ui = {
	"stair-opening": "Лестничный проём",
	vent1: "ВК-1",
	vent2: "ВК-2",
	vent3: "ВК-3"
}, di = {
	south: "южная",
	north: "северная",
	west: "западная",
	east: "восточная"
}, fi = {
	field: "Прямые стержни",
	6e3: "Детали до 6 м",
	12e3: "Детали до 12 м"
};
function pi(e = "field") {
	return z(["facts", "structure"], () => {
		let t = I.slab2.plan_trim_rules;
		K("КЖ-7 / КЖ-8", "Совмещение обрамления с сетками Пм 1", `
   <p>${V(t.note)}</p>
   <div class="row-controls">
    <label>Привязка проёма <select id="pm1-fit-variant">${I.slab2.variants.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
    <label>Раскладка сетки <select id="pm1-fit-scheme">${[
			"field",
			"6000",
			"12000"
		].map((e) => `<option value="${e}">${fi[e]}</option>`).join("")}</select></label>
   </div>
   <div id="pm1-fit-details"></div>
   <div class="buttons-row"><button data-slab-splice-refit>Перенос нахлёстов у проёмов</button><button data-trim-levels>Отметки внутри хомутов</button>
   ${G("house_2", 12, "КЖ-7 · план и сечение 2–2")}${G("house_2", 13, "КЖ-8 · выпуски 600 мм")}</div>`);
		let n = B("pm1-fit-variant"), r = B("pm1-fit-scheme");
		n.value = A().id, r.value = e;
		function i() {
			let e = I.slab2.variants.find((e) => e.id === n.value).plan_trim, t = r.value, i = e.axes, a = /* @__PURE__ */ new Map();
			for (let e of i) {
				let t = e.hole_id + ":" + e.side, n = a.get(t) || [];
				n.push(e), a.set(t, n);
			}
			let o = [...a].map(([e, n]) => {
				let r = n[0], i = n.map((e) => U(e.required_edge_missing_mm)).join(" / "), a = n.map((e) => e.end_runs_mm.map((e) => e === null ? "—" : U(e)).join(" / ")), o = [...new Set(a)].join(" · "), s = n.filter((e) => e.fit[t] === "field" || e.fit[t] === "hoop" || e.fit[t] === "trim").map((e) => e.offset_from_edge_mm);
				return `<tr><th><button data-slab-trim-group="${V(e)}">${ui[r.hole_id]} · ${di[r.side]}</button></th>
     <td>${n.filter((e) => e.fit[t] === "fits").length} из ${n.length}</td><td>${i}</td><td>${o}</td>
     <td>${s.join(", ") || "—"}</td></tr>`;
			}).join(""), s = e.vent3_shared_trace, c = s.reduce((e, t) => e + Number(t.length_mm), 0) / 1e3;
			B("pm1-fit-details").innerHTML = `
    <p>На ярус приходится ${U(i.length)} оси в ${U(e.visible_groups)} группах. С отступом и полными выпусками помещаются ${U(e.full_cover_axes)} осей.</p>
    <div class="table-wrap"><table id="pm1-fit-totals"><thead><tr><th>Сетка</th><th>Оси на ярус</th><th>Длина на два яруса, м</th><th>Масса, кг</th></tr></thead><tbody>
    ${[
				"field",
				"6000",
				"12000"
			].map((t) => {
				let n = e.fitted_quantities[t];
				return `<tr><th>${fi[t]}</th><td>${n.axes_per_mesh}</td><td>${U(n.length_m, 3)}</td><td>${U(n.mass_kg, 4)}</td></tr>`;
			}).join("")}</tbody></table></div>
    <div class="table-wrap"><table id="pm1-fit-groups"><thead><tr><th>Группа · 3D</th><th>Полных осей без пересечений</th><th>Недоступный участок вдоль грани, мм</th>
    <th>Доступные выпуски в начале / конце, мм</th><th>Конфликтующие полные оси · отступ, мм</th></tr></thead>
    <tbody>${o}</tbody></table></div>
    ${s.length ? `<p>У западной грани лестницы и восточной грани ВК-3 проверено пар ${s.length}. Разнос осей ${[...new Set(s.map((e) => U(e.separation_mm)))].join(" / ")} мм. Суммарная длина сближения в бетоне ${U(c, 3)} м на ярус. <button data-slab-trim-group="shared">Совмещение с ВК-3 · 3D</button></p>` : ""}
    <p>Рабочая анкеровка и комплектное обрамление проёмов остаются открытыми.</p>`;
			for (let e of B("pm1-fit-details").querySelectorAll("[data-slab-trim-group]")) e.onclick = () => _i(n.value, r.value, e.dataset.slabTrimGroup);
		}
		n.onchange = r.onchange = i, i();
	});
}
var mi = {
	field: "На отметках сеток",
	at_arms: "Оба направления у плеч",
	staggered: "Одно направление у плеч"
};
function hi(e = 6e3, t = "existing", n = "vent1") {
	return z(["facts", "structure"], () => {
		let r = I.slab2, i = r.trim_level_rules;
		K("КЖ-7 / КЖ-8", "Отметки обрамления Пм 1", `
   <p>Полные оси Ø${U(i.axis_diameter_mm)} проверены с сетками, хомутами, фиксаторами и трубами. Оси нижнего яруса перебраны от ${U(i.search_range_lower_axis_mm[0])} до ${U(i.search_range_lower_axis_mm[1])} мм с шагом ${U(i.search_step_mm)} мм. Верхние отметки отражены относительно середины толщины плиты.</p>
   <div class="row-controls">
    <label>Привязка проёма <select id="trim-level-variant">${r.variants.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
    <label>Предел заготовки <select id="trim-level-limit">${r.splice_rules.piece_length_limits_mm.map((e) => `<option value="${e}">${U(e / 1e3)} м</option>`).join("")}</select></label>
    <label>Разводка <select id="trim-level-mode">${Object.entries(r.splice_coordination_rules.service_modes).map(([e, t]) => `<option value="${e}">${V(t)}</option>`).join("")}</select></label>
    <label>Участок 3D <select id="trim-level-site"><option value="vent1">Угол ВК-1</option><option value="vent2">Северная грань ВК-2</option></select></label>
   </div>
   <div id="trim-level-detail"></div>
   <p>Рабочие отметки, защитный слой, загибы хомутов и анкеровка обрамления остаются открытыми.</p>
   <div class="dialog-links">${G("house_2", 12, "КЖ-7 · сечение 2–2")}${G("house_2", 13, "КЖ-8 · эскиз хомута")}</div>`);
		let a = B("trim-level-variant"), o = B("trim-level-limit"), s = B("trim-level-mode"), c = B("trim-level-site"), l = B("trim-level-detail");
		a.value = A().id, o.value = String(e), s.value = t, c.value = n;
		function u() {
			let e = r.variants.find((e) => e.id === a.value), t = e.trim_levels[s.value].find((e) => e.limit_mm === +o.value);
			l.innerHTML = `<div class="table-wrap"><table id="trim-level-summary"><thead><tr><th>Примерка</th><th>Низ X / Y, мм</th><th>Мин. отступ от поверхности плиты, мм</th><th>Свободные оси на ярус</th><th>Из них с касанием плеч</th><th>Пересечения обрамления на ярус</th><th>3D</th></tr></thead><tbody>
    ${Object.entries(t.options).map(([e, n]) => `<tr><th>${mi[e]}</th><td>${U(n.levels_mm.x)} / ${U(n.levels_mm.y)}</td><td>${U(n.minimum_face_cover_mm)}</td>
     <td>${n.free_axes_per_mesh} из ${t.plan_full_axes_per_mesh}</td><td>${n.with_hoop_arm_contacts_per_mesh}</td><td>${n.intersecting_trim_pairs_per_mesh}</td><td><button data-trim-level-view="${e}">Показать</button></td></tr>`).join("")}
   </tbody></table></div>
   <p>С отступом от поверхности плиты не менее ${U(i.reference_cover_mm)} мм в переборе проходят до ${t.best_with_reference_cover.free_axes_per_mesh} полных осей на ярус. В примере с разносом отметок длина свободных осей двух ярусов ${U(t.options.staggered.both_mesh_axes_m, 3)} м.</p>`;
			for (let n of l.querySelectorAll("[data-trim-level-view]")) n.onclick = () => gi(e.id, t, s.value, c.value, n.dataset.trimLevelView);
		}
		a.onchange = o.onchange = s.onchange = u, u();
	});
}
function gi(e, t, n, r, i) {
	let a = t.options[i], o = t.previews[r];
	return B("source-dialog").close(), k.slabVariant = e, $(L ? "slab" : "model", "stairs", () => {
		let e = q, t = I.slab2, n = +t.bottom_mm, s = n + Number(t.top_mm), [c, l] = o.centre_mm, u = o.half_span_mm, d = [
			c - u,
			l - u,
			c + u,
			l + u
		];
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = !1;
		let f = Object.fromEntries([
			"Concrete",
			"Field",
			"Hoop",
			"Other",
			"X",
			"Y",
			"Blocked"
		].map((t) => {
			let n = X(e, "slabTrimLevel" + t, { showEdges: !1 });
			return N.savedVisibility.set(n.id, !1), [t, n];
		}));
		for (let t of A().disjoint_rectangles_mm) {
			let [r, i, a, o] = t.map((e, t) => t < 2 ? Math.max(e, d[t]) : Math.min(e, d[t]));
			r < a && i < o && e.box(f.Concrete, r, i, n, a, o, n + 12, null, !1);
		}
		let p = "trim-level:" + r + ":" + i;
		function m(t, n, r, i) {
			if ([0, 1].some((e) => Math.max(n[e], r[e]) < d[e] || Math.min(n[e], r[e]) > d[e + 2])) return;
			let a = (e) => e.map((e, t) => t < 2 ? Math.max(d[t], Math.min(e, d[t + 2])) : e), o = a(n), s = a(r);
			o.some((e, t) => e !== s[t]) && e.tube(t, o, s, i, 14, p);
		}
		for (let [, e, , , t, n, r] of o.steel) m(f[e === "field" ? "Field" : e === "hoop" ? "Hoop" : "Other"], n, r, t);
		let h = new Set(a.free_ids), g = t.trim_level_rules.axis_diameter_mm / 2;
		for (let e of A().plan_trim.axes.filter((e) => e.full_cover)) {
			let { axis: t, station_mm: n, start_mm: r, end_mm: i } = e, o = a.levels_mm[t], c = (e, r) => t === "x" ? [
				+e,
				+n,
				r
			] : [
				+n,
				+e,
				r
			];
			for (let n of [o, s - o]) m(h.has(e.id) ? f[t.toUpperCase()] : f.Blocked, c(r, n), c(i, n), g);
		}
		P(e, p, {
			title: mi[i],
			facts: t.trim_level_rules.input_fact_ids,
			sheets: [["house_2", 12], ["house_2", 13]]
		});
		for (let t of Object.values(f)) e.commitLayer(t);
		F(e), e.target = [
			c,
			l,
			n + 90
		], e.span = 775 * e.fitAspect(), e.yaw = -.62, e.pitch = .53, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = r === "vent1" ? "ВК-1 · угол обрамления" : "ВК-2 · северная грань", B("scene-status").textContent = mi[i], B("scene-notice").innerHTML = "Синим показано обрамление вдоль X, зелёным — вдоль Y. Красным отмечены оси с пересечениями.\n   ", Q(), e.request();
	});
}
function _i(e, t, n) {
	return B("source-dialog").close(), k.slabVariant = e, $(L ? "slab" : "model", "stairs", () => {
		let e = q, r = A(), i = r.plan_trim, a = I.slab2, [o, s] = n.split(":"), c = n === "shared", l = i.axes.filter((e) => e.hole_id === o && e.side === s), u = a.plan_trim_rules.diameter_mm / 2, d = [];
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = !1;
		let f = Object.fromEntries([
			"Concrete",
			"Fits",
			"Trial",
			"Missing",
			"Conflict"
		].map((t) => {
			let n = X(e, "slabPlanFit" + t, { showEdges: t === "Concrete" });
			return N.savedVisibility.set(n.id, !1), [t, n];
		}));
		function p(t, n, r, i, a, o, s) {
			let c = (e, t) => n === "x" ? [
				+e,
				+r,
				+t
			] : [
				+r,
				+e,
				+t
			];
			for (let n of o) {
				let r = c(i, n), o = c(a, n);
				d.push(r, o), e.tube(t, r, o, u, 12, s);
			}
		}
		for (let n of l) {
			let r = n.fit[t];
			for (let e of n.intervals) p(e.status === "covered" ? r === "fits" ? f.Fits : f.Trial : f.Missing, n.axis, n.station_mm, e.start_mm, e.end_mm, n.z_mm, n.id);
			for (let e of n.field_hits[t]) p(f.Conflict, n.axis, e.station_mm, e.start_mm, e.end_mm, n.z_mm, "fit-conflict:" + n.id);
			P(e, n.id, {
				title: `Ось в ${n.offset_from_edge_mm} мм от грани`,
				facts: a.plan_trim_rules.input_fact_ids,
				sheets: [["house_2", 12], ["house_2", 13]],
				note: `Полная пробная длина ${U((n.end_mm - n.start_mm) / 1e3, 3)} м.`
			});
		}
		if (c) for (let e of i.vent3_shared_trace) for (let [t, n] of e.common_spans_mm) p(f.Trial, e.axis, e.stations_mm[0], t, n, e.z_mm, e.stair_axis_id), +e.separation_mm && p(f.Conflict, e.axis, e.stations_mm[1], t, n, e.z_mm, e.vent_axis_id);
		let m = d.map((e) => e[0]), h = d.map((e) => e[1]), g = [
			Math.min(...m) - 375,
			Math.min(...h) - 375,
			Math.max(...m) + 375,
			Math.max(...h) + 375
		];
		for (let t of r.disjoint_rectangles_mm) {
			let n = t.map((e, t) => t < 2 ? Math.max(e, g[t]) : Math.min(e, g[t]));
			n[0] < n[2] && n[1] < n[3] && e.box(f.Concrete, n[0], n[1], +a.bottom_mm, n[2], n[3], +a.bottom_mm + 22, null, !1);
		}
		for (let t of Object.values(f)) e.commitLayer(t);
		F(e);
		let [_, v, y, b] = g;
		e.target = [
			(_ + y) / 2,
			(v + b) / 2,
			+a.bottom_mm + 80
		], e.span = Math.max(y - _, b - v) * 1.15 * e.fitAspect(), e.yaw = -.22, e.pitch = .58, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = c ? "Лестница и ВК-3 · общие линии" : ui[o] + " · " + di[s] + " грань", B("scene-status").textContent = "Примерка", B("scene-notice").innerHTML = `${c ? "Показаны участки совпадения или сближения осей." : `${fi[t]}. Зелёным показаны подходящие оси, красным — участки без отступа и стержни сетки в зоне пересечения.`}
   `, Q(), e.request();
	});
}
function vi() {
	return z([
		"facts",
		"structure",
		"floor1"
	], () => {
		let e = I.slab2.shaft_interfaces, t = {
			west: "запад",
			east: "восток",
			south: "юг",
			north: "север"
		};
		K("КЖ-7 / АР-19…21", "Примыкания вентблоков к Пм 1", `
   <p>В таблице стрелки показывают изменение расстояний при пробном расширении вырезов на ${U(e.trial_offset_mm)} мм. На АР-19 и АР-21 ${W(e.note_fact_ids[0], "размер 5 мм")} указан для слоя у дымоходов. Рабочие зазоры, назначение каналов и состав примыканий открыты.</p>
   <label>Привязка лестничного проёма <select id="shaft-slab-variant">${I.slab2.variants.map((e) => `<option value="${e.id}">${V(e.label)}</option>`).join("")}</select></label>
   <div id="shaft-slab-detail"></div>
   <div class="dialog-links">${G("house_2", 12, "КЖ-7 · плита")}${e.shafts.map((e) => G(e.shaft_sheet.source_id, e.shaft_sheet.pdf_page)).join("")}</div>`);
		let n = B("shaft-slab-variant");
		n.value = A().id;
		function r() {
			let r = e.variants.find((e) => e.id === n.value);
			B("shaft-slab-detail").innerHTML = `<div class="table-wrap"><table><thead><tr><th>Шахта</th><th>КЖ-7 минус АР, мм<br>З / Ю / В / С</th><th>Примыкание бетона, м²</th><th>Вычет бетона, м³</th><th>До лестницы, мм</th><th>До полевой сетки, мм</th><th>До обрамления, мм</th></tr></thead><tbody>
    ${r.rows.map((n, i) => {
				let a = n.concrete_contact_sides.filter((e) => Number(e.contact_length_mm) > 0).map((e) => t[e.side]);
				return `<tr><th><button data-slab-shaft-focus="${n.id}" data-slab-variant-id="${r.id}">${V(e.shafts[i].label)} · 3D ↗</button></th>
      <td>${n.opening_minus_ar_mm.map((e) => U(e)).join(" / ")}</td><td>${U(n.concrete_contact_area_m2, 6)}<br>${a.join(", ")}</td>
      <td>${U(n.trial_cut_m3, 6)}</td><td>${U(n.stair_distance_mm)} → ${U(n.trial_stair_distance_mm)}</td>
      <td>${U(n.steel.field.nominal_min_mm)} → ${U(n.steel.field.trial_min_mm)}</td>
      <td>${U(n.steel.trim_covered.nominal_min_mm)} → ${U(n.steel.trim_covered.trial_min_mm)}</td></tr>`;
			}).join("")}
    </tbody></table></div>
    <p>Номинальная площадь примыкания ${U(r.concrete_contact_area_m2, 6)} м². При пробном расширении вычитается ${U(r.trial_cut_m3, 6)} м³ из ${U(r.nominal_volume_m3, 7)} м³ плиты. Сравнение обрамления выполнено по участкам с расчётным отступом ${U(e.comparison_offset_mm)} мм в номинальной модели.</p>`;
		}
		n.onchange = r, r();
	});
}
function yi(e, t) {
	return B("source-dialog").close(), k.slabVariant = t, $(L ? "slab" : "model", "stairs", () => {
		let n = q, r = A(), i = I.slab2.shaft_interfaces, a = i.variants.find((e) => e.id === t).rows.find((t) => t.id === e), o = I.floor1.shaft_masonry.rows.find((t) => t.id === e), s = i.shafts.find((t) => t.id === e), [c, l] = i.z_mm.map(Number), [u, d, f, p] = a.opening_bounds_mm.map(Number), m = [
			u - 300,
			d - 300,
			f + 300,
			p + 300
		], h = Fo(a.trial_opening_bounds_mm.map(Number));
		N.savedVisibility = new Map([...n.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of n.layers.values()) e.visible = !1;
		let g = X(n, "shaftSlabContext", { showEdges: !1 }), _ = X(n, "shaftSlabBrick", { showEdges: !1 }), v = X(n, "shaftSlabRecess", { showEdges: !1 }), y = [
			g,
			_,
			v
		];
		for (let e of y) N.savedVisibility.set(e.id, !1);
		for (let e of r.disjoint_rectangles_mm) {
			let [t, r, i, a] = e.map(Number), o = [
				Math.max(t, m[0]),
				Math.max(r, m[1]),
				Math.min(i, m[2]),
				Math.min(a, m[3])
			];
			if (!(o[0] >= o[2] || o[1] >= o[3])) for (let e of M.subtract(Fo(o), h)) n.prism(g, e, c, l);
		}
		ne(n, _, o, c - 30, l);
		let b = "slab-shaft-recess:" + e;
		for (let e of a.trial_cut_rectangles_mm) {
			let [t, r, i, a] = e.map(Number);
			n.box(v, t, r, c, i, a, l, b, !1);
		}
		P(n, b, {
			title: `Пм 1 · примыкание ${s.label}`,
			facts: s.architectural_fact_ids,
			sheets: [["house_2", 12], [s.shaft_sheet.source_id, s.shaft_sheet.pdf_page]],
			note: `Цветная полоса показывает ${U(a.trial_cut_m3, 6)} м³ бетона, затрагиваемого отступом ${U(i.trial_offset_mm)} мм. До лестничного проёма остаётся ${U(a.trial_stair_distance_mm)} мм, до полевой сетки ${U(a.steel.field.trial_min_mm)} мм. Рабочий узел открыт.`
		});
		for (let e of y) n.commitLayer(e);
		F(n), n.target = [
			(u + f) / 2,
			(d + p) / 2,
			(c + l) / 2
		], n.span = Math.max(f - u + 500, p - d + 500) * n.fitAspect(), n.yaw = -.31, n.pitch = .54, n.pan = [0, 0], Gc(b), n.layers.get("selection").visible = !1, Q(), n.request();
	});
}
function bi(e, t) {
	let [n, r, i] = Tr.map((t) => X(e, t, {
		visible: k.showBeltRebar,
		order: 12,
		explodeOrder: 1
	})), a = (e) => Number(t.positions[e - 1].diameter.value) / 2;
	for (let o of t.runs) {
		let t = o.axis === "x" ? (e, t, n) => [
			+e,
			+t,
			+n
		] : (e, t, n) => [
			+t,
			+e,
			+n
		], s = o.longitudinal, c = o.transverse, l = o.vertical, [u, d] = s.limits_mm, [f, p] = c.limits_mm;
		for (let r of s.z_mm) for (let i of s.cross_mm) e.tube(n, t(u, i, r), t(d, i, r), a(1), 8, n.id);
		for (let n of c.z_mm) for (let i of c.stations_mm) e.tube(r, t(i, f, n), t(i, p, n), a(c.position), 8, r.id);
		let [m, h] = l.limits_mm;
		for (let n of l.stations_mm) for (let r of l.cross_mm) e.tube(i, t(n, r, m), t(n, r, h), a(3), 8, i.id);
	}
}
function xi(e, t = Infinity) {
	let n = I.floor1.belt1, r = e === q && J === "stairs", i = X(e, "belt1Concrete", {
		order: 11,
		explodeOrder: 1,
		opacity: r ? .65 : 1
	}), a = X(e, "belt1Xps", {
		order: 11,
		explodeOrder: 1
	});
	for (let [r, o] of [[i, n.concrete_boxes_mm], [a, n.xps_boxes_mm]]) for (let n of o) {
		let i = n.map(Number), a = Math.min(t, i[5]);
		a > i[2] && e.box(r, ...i.slice(0, 5), a, "belt1", !1);
	}
	if (!r) return;
	bi(e, n.reinforcement);
	let o = X(e, "belt1StairConflict", {
		opacity: .7,
		order: 15,
		explodeOrder: 1
	}), s = n.stair_contacts.find((e) => e.variant_id === k.stairVariant);
	for (let t of s.intersections) {
		let n = t.profile_xz_mm, [r, i] = t.y_mm;
		for (let t of d.triangulate(n)) e.face(o, t.map((e) => [
			n[e][0],
			r,
			n[e][1]
		]), [
			0,
			-1,
			0
		], "belt1"), e.face(o, [...t].reverse().map((e) => [
			n[e][0],
			i,
			n[e][1]
		]), [
			0,
			1,
			0
		], "belt1");
		for (let t = 0; t < n.length; t++) {
			let [a, s] = n[t], [c, l] = n[(t + 1) % n.length];
			e.face(o, [
				[
					a,
					r,
					s
				],
				[
					a,
					i,
					s
				],
				[
					c,
					i,
					l
				],
				[
					c,
					r,
					l
				]
			], null, "belt1");
		}
	}
}
function Si() {
	return z([
		"facts",
		"floor1",
		"structure"
	], () => {
		let e = A(), t = I.floor1.belt1, n = I.slab2.material_register, r = n.steel, i = t.contacts.find((t) => t.variant_id === e.id), a = t.stair_contacts.find((e) => e.variant_id === k.stairVariant), o = I.slab2.field_mesh_rules, s = t.reinforcement, c = s.vertical_detail, l = s.stair_intersections.find((e) => e.stair_variant_id === k.stairVariant), u = (e) => W(e.fact_id, `${U(e.value)} ${vf(e.unit)}`), d = r.rows.map((e) => {
			let t = e.source_fact_ids.map((e) => {
				let t = R.get(e);
				return [
					t.property === "diameter" ? "Ø" : "",
					V(t.raw_value),
					t.property === "length" ? " мм" : ""
				].join("");
			}).join(" · ");
			return `<tr><td>${e.position}</td><td>${t}</td><td>${u(e.quantity)}</td><td>${u(e.unit_mass)}</td><td>${U(e.derived_mass_kg, 3)} кг</td></tr>`;
		}).join("");
		K("КЖ-7…9", "Перекрытие Пм 1 и пояс Мп 1", `
   <div class="table-wrap"><table><thead><tr><th>Элемент</th><th>Объём модели</th><th>Ведомость</th></tr></thead><tbody>
   <tr><td>Бетон Пм 1</td><td>${U(n.net_slab_volume_m3, 7)} м³</td><td>${u(n.issued_slab)}</td></tr>
   <tr><td>Бетон Мп 1</td><td>${U(t.concrete_volume_m3, 7)} м³</td><td>${u(t.issued_concrete)}</td></tr>
   <tr><td>XPS Мп 1</td><td>${U(t.xps_volume_m3, 7)} м³</td><td>${u(t.issued_xps)}</td></tr>
   </tbody></table></div>
   <p>Плоская плита до вычета проёмов даёт ${U(n.gross_slab_volume_m3, 7)} м³.</p>
   <p>Мп 1 показан от +2.870 до +3.020 м. Площадь геометрического контакта Пм 1 с бетоном пояса ${U(i.slab_on_belt_area_m2, 6)} м² для выбранного варианта отверстия.</p>
   ${+a.overlap_m3 ? `<p class="check-bad">В выбранном варианте лестницы верхний марш пересекает пояс по оси 3. Общий объём ${U(a.overlap_m3, 6)} м³.</p>` : ""}
   <h3>Арматура Пм 1 по КЖ-8</h3>
   <div class="table-wrap"><table><thead><tr><th>Поз.</th><th>Арматура</th><th>Количество</th><th>Масса единицы</th><th>Масса по строке</th></tr></thead><tbody>${d}</tbody></table></div>
   <p>По строкам ${U(r.mass_by_printed_rows_kg, 3)} кг. С дополнительными ${W("slab.Пм1.steel_allowance", "5 %")} получается ${U(r.mass_with_issued_allowance_kg, 3)} кг. В итоговой строке ${u(r.issued_total)}.</p>
   <p>Для сетки с шагом 200 мм площадь КЖ-8 даёт ${U(r.field_metres_per_layer_by_area)} м стержней на слой по удельному расходу. Привязки стыков, обрамления и закупочная раскладка остаются открытыми.</p>
   <h3>Прямые стержни в модели</h3>
   <div class="buttons-row"><button data-slab-trim>Обрамление проёмов</button><button data-slab-hoops>Хомуты обрамления</button><button data-slab-chairs>Фиксаторы сеток</button><button data-slab-splices>Нахлёсты сеток</button></div>
   <p>${V(e.label)}. ${o.parameters_ru.map(V).join(" ")}</p>
   <div class="table-wrap"><table><thead><tr><th>Сетка</th><th>Сегменты</th><th>Длина в модели</th><th>Масса в модели</th><th>Разница с КЖ-8</th></tr></thead><tbody>${e.field_mesh.map((e) => `<tr><td>Поз. ${e.position}</td><td>${e.segment_count}</td><td>${U(e.geometric_length_m, 3)} м</td><td>${U(e.geometric_mass_kg, 5)} кг</td><td>${U(e.geometric_minus_issued_m, 3)} м</td></tr>`).join("")}</tbody></table></div>
   <p>${o.open_ru.map(V).join(" ")}</p>
   <h3>Арматура Мп 1 по КЖ-9</h3>
   <p>${V(s.note_ru)}</p>
   <div class="table-wrap"><table><thead><tr><th>Поз.</th><th>Деталь</th><th>Ведомость</th><th>Количество в модели</th><th>Масса в модели</th></tr></thead><tbody>${s.positions.map((e) => `<tr><td>${e.position}</td><td>Ø${U(e.diameter.value)} ${V(e.grade.value)}${e.length ? " · " + u(e.length) : ""}</td>
    <td>${u(e.quantity)}</td><td>${U(e.model_quantity, 3)} ${vf(e.quantity.unit)}</td>
    <td>${U(e.model_mass_kg, 4)} кг</td></tr>`).join("")}</tbody></table></div>
   <p>Масса прямых участков в модели ${U(s.model_mass_kg, 4)} кг. По строкам КЖ-9 ${U(s.mass_by_printed_rows_kg, 3)} кг. С учётом ${u(s.allowance)} получается ${U(s.mass_with_issued_allowance_kg, 3)} кг при итоговой строке ${u(s.issued_total)}.</p>
   <p>${V(c.note_ru)} От торцов до граней бетона по ${U(c.end_gap_mm)} мм. При двух вертикалях на пару поперечин ведомость позиций 2 и 4 даёт ${U(c.count_if_issued_transverse_pairs)} мест, на ${U(c.paired_minus_issued)} больше строки позиции 3.</p>
   <p>${V(s.open_ru)}</p>
   ${l.axes_inside ? `<p class="check-bad">В общий объём пояса и верхнего марша входят оси ${l.axes_inside} прямых стержней Мп 1.</p>` : ""}
   <div class="buttons-row">${G("house_2", 12, "КЖ-7 · опалубка плиты")}${G("house_2", 13, "КЖ-8 · ведомость плиты")}${G("house_2", 14, "КЖ-9 · пояс")}</div>`);
	});
}
function Ci(e) {
	let t = Mr(), n = t.starter, r = I.stairs.reinforcement, i = (J === "house" || k.starterOffset) && n.offset_trial || n, [a, o, s, c, l, u, d, f] = Er.map((t) => X(e, t, {
		visible: k.showStarter,
		order: t === "stairStarterFoot" ? 9 : 14,
		explodeOrder: 1,
		opacity: t === "stairStarterFoot" ? .24 : 1
	})), [p, m] = r.foundation_z_mm.map(Number);
	for (let t of n.contact_rectangles_mm) {
		let [n, r, i, o] = t.map(Number);
		e.box(a, n, r, p, i, o, m, a.id);
	}
	let [h, g] = r.axis_z_mm.map(Number);
	for (let t of i.anchors) {
		let [n, i] = t.axis_xy_mm.map(Number), a = t.conflicts.length ? s : o;
		e.tube(a, [
			n,
			i,
			h
		], [
			n,
			i,
			g
		], r.diameter_mm / 2, 12, t.id);
	}
	for (let t of i.foundation_context_rods) for (let [n, r] of t.segments_mm) e.tube(c, n, r, t.diameter_mm / 2, 12, c.id);
	for (let [n, r] of [
		[l, i.cage_bars],
		[u, t.field_bars],
		[f, t.transverse_fit.bars]
	]) for (let t of r) e.tube(n, t.a_mm, t.b_mm, t.diameter_mm / 2, 12, t.id);
	let _ = t.foot_detail.cases[i === n ? "drawing" : I.stairs.foot_detail_rules.selected_case];
	for (let { id: n, points_mm: r } of _.paths) for (let i = 1; i < r.length; i++) e.tube(u, r[i - 1], r[i], t.foot_detail.radius_mm, 16, n);
	for (let n of t.step_bar_sketches) {
		let [t, r, i] = n.points_mm, a = n.diameter_mm / 2;
		e.tube(d, t, r, a, 8, n.id), e.tube(d, r, i, a, 8, n.id);
	}
}
function wi(e) {
	let t = Ir().upper_joint, [n, r, i] = Dr.map((t) => X(e, t, {
		visible: k.showHeadJoint,
		order: 16,
		explodeOrder: 1,
		opacity: t === "stairHeadGuide" ? 1 : .78
	}));
	for (let [i, a, o] of [[
		t.end_contact,
		n,
		1
	], [
		t.north_contact,
		r,
		0
	]]) for (let t of i.polygons_mm) {
		for (let n of d.triangulate(t.map((e) => [e[o], e[2]]))) e.face(a, n.map((e) => t[e]), null, a.id);
		e.polyline(a, t, !0);
	}
	let [a, o] = t.flight_y_mm, s = t.flight_end_x_mm, c = t.opening_edge_x_mm, l = (a + o) / 2, u = (t.slab_z_mm[0] + t.last_tread_top_mm) / 2;
	if (t.end_gap_mm) {
		e.line(i, [
			s,
			l,
			u
		], [
			c,
			l,
			u
		]);
		for (let t of [s, c]) e.line(i, [
			t,
			l,
			u - 14
		], [
			t,
			l,
			u + 14
		]);
		e.labels.push({
			text: `Зазор ${U(t.end_gap_mm)} мм`,
			p: [
				(s + c) / 2,
				l,
				u + 24
			],
			id: i.id,
			layer: i.id,
			color: "#965825"
		});
	}
	for (let n of t.field_axis_projection) {
		let [t, r, a] = n.point_mm;
		e.line(i, [
			t - 16,
			r,
			a
		], [
			t + 16,
			r,
			a
		]), e.line(i, [
			t,
			r,
			a - 16
		], [
			t,
			r,
			a + 16
		]);
	}
	let f = Or.map((t) => X(e, t, {
		visible: Lr,
		order: 18,
		explodeOrder: 1
	})), p = Rr(), m = p.intersections.length ? p.intersections : [p.nearest], h = f.map(() => /* @__PURE__ */ new Map());
	for (let e of m) for (let [t, n] of ["stair", "belt"].entries()) {
		let r = e[n], i = e.nearest_axis_points_mm[t], a = r.a_mm, o = r.b_mm, s = o.map((e, t) => e - a[t]), c = Math.hypot(...s), l = s.map((e) => e / c), u = l.reduce((e, t, n) => e + t * (i[n] - a[n]), 0), d = [
			r.id,
			...a,
			...o
		].join(":"), f = h[t].get(d) ?? {
			rod: r,
			a,
			direction: l,
			length: c,
			lo: u,
			hi: u
		};
		f.lo = Math.min(u, f.lo), f.hi = Math.max(u, f.hi), h[t].set(d, f);
	}
	for (let [t, n] of f.entries()) for (let { rod: r, a: i, direction: a, length: o, lo: s, hi: c } of h[t].values()) {
		let t = (e) => i.map((t, n) => t + a[n] * e);
		e.tube(n, t(Math.max(0, s - 85)), t(Math.min(o, c + 85)), r.diameter_mm / 2, 12, n.id);
	}
}
function Ti(e, t) {
	let [n, r] = kr.map((t) => X(e, t, {
		visible: k.showLandingJoint,
		opacity: .84,
		order: 15,
		explodeOrder: 1
	}));
	for (let r of t.flight_ends) {
		let t = r.contact_face_mm.map((e) => e.map(Number));
		t.length && e.face(n, t, [
			1,
			0,
			0
		], n.id);
	}
	for (let i of t.supports) {
		for (let t of [i.foundation_contact, i.landing_contact]) {
			let r = Number(t.z_mm);
			for (let i of t.rectangles_mm) {
				let [t, a, o, s] = i.map(Number), c = [
					[
						t,
						a,
						r
					],
					[
						o,
						a,
						r
					],
					[
						o,
						s,
						r
					],
					[
						t,
						s,
						r
					]
				];
				e.face(n, c, [
					0,
					0,
					1
				], n.id), e.polyline(n, c, !0);
			}
		}
		i.shared_aac_envelope_mm && e.box(r, ...i.shared_aac_envelope_mm.map(Number), r.id);
	}
}
function Ei(e, t, n, r) {
	let [i, a] = n.y_bounds_mm.map(Number);
	for (let n of d.triangulate(r)) e.face(t, n.map((e) => [
		r[e][0],
		i,
		r[e][1]
	]), [
		0,
		-1,
		0
	], t.id), e.face(t, [...n].reverse().map((e) => [
		r[e][0],
		a,
		r[e][1]
	]), [
		0,
		1,
		0
	], t.id);
	for (let o = 0; o < r.length; o++) {
		let s = r[o], c = r[(o + 1) % r.length], l = o % 2 == 0 && o < 2 * n.tread_count ? o / 2 + 1 : null;
		e.face(t, [
			[
				s[0],
				i,
				s[1]
			],
			[
				c[0],
				i,
				c[1]
			],
			[
				c[0],
				a,
				c[1]
			],
			[
				s[0],
				a,
				s[1]
			]
		], null, l ? "stair:" + n.id + ":" + l : t.id);
		for (let n of [i, a]) e.line(t, [
			s[0],
			n,
			s[1]
		], [
			c[0],
			n,
			c[1]
		]);
		l && e.line(t, [
			s[0],
			i,
			s[1]
		], [
			s[0],
			a,
			s[1]
		]);
	}
}
function Di(e, t, n, r, i, a, o) {
	let s = Number(n.x_mm), c = Number(n.concrete_top_mm), l = c + i, [u, d] = n.y_bounds_mm.map(Number), f = s + n.direction_x * i;
	e.face(t, [
		[
			s,
			u,
			l
		],
		[
			s,
			d,
			l
		],
		[
			f,
			d,
			c
		],
		[
			f,
			u,
			c
		]
	], null, a);
	for (let [n, i] of [[u, -1], [d, 1]]) {
		let u = [
			s,
			n,
			l
		], d = [
			f,
			n,
			c
		];
		o && (e.face(t, [
			u,
			[
				s,
				n,
				c
			],
			d
		], [
			0,
			i,
			0
		], a), e.face(t, [
			u,
			d,
			[
				r,
				n,
				c
			],
			[
				r,
				n,
				l
			]
		], [
			0,
			i,
			0
		], a)), e.line(t, u, d, a);
	}
	if (o) {
		let n = Number(o.y_mm);
		for (let [i, o] of [[u, n], [n, d]]) e.face(t, [
			[
				s,
				i,
				l
			],
			[
				r,
				i,
				l
			],
			[
				r,
				o,
				l
			],
			[
				s,
				o,
				l
			]
		], [
			0,
			0,
			1
		], a);
		e.line(t, [
			s,
			n,
			l
		], [
			r,
			n,
			l
		], a);
	}
	o && e.face(t, [
		[
			r,
			u,
			c
		],
		[
			r,
			d,
			c
		],
		[
			r,
			d,
			l
		],
		[
			r,
			u,
			l
		]
	], [
		n.direction_x,
		0,
		0
	], a), e.line(t, [
		s,
		u,
		l
	], [
		s,
		d,
		l
	], a);
}
function Oi(e, t) {
	let n = Mr(), r = A(), i = new Map(n.horizontal_finish.mitred_joints.map((e) => [e.id, e])), a = new Map(n.horizontal_finish.tread_layout.joints.map((e) => [e.id, e])), o = {
		lower: e.addLayer("stairsLower", [
			.6,
			.66,
			.56
		], {
			visible: t,
			finishOverlay: "stairFinish",
			explodeOrder: 1,
			order: 11
		}),
		upper: e.addLayer("stairsUpper", [
			.66,
			.71,
			.61
		], {
			visible: t,
			finishOverlay: "stairFinish",
			explodeOrder: 1,
			order: 11
		}),
		landing: e.addLayer("stairLanding", [
			.68,
			.7,
			.57
		], {
			visible: t,
			finishOverlay: "stairFinish",
			explodeOrder: 1,
			order: 11
		}),
		brick: e.addLayer("stairBrick", [
			.65,
			.44,
			.29
		], {
			visible: t,
			opacity: .25,
			explodeOrder: 1,
			order: 12
		}),
		finish: e.addLayer("stairFinish", I.stairs.finish_rules.appearance.tile_rgb, {
			visible: t && (J !== "stairs" || k.showFinish),
			depthPriority: 1,
			alignEdgesToFaces: !0,
			stoneGrain: !0,
			edgeAlpha: .32,
			explodeOrder: 1,
			order: 12
		}),
		checks: e.addLayer("stairChecks", [
			.75,
			.43,
			.17
		], {
			visible: J === "stairs",
			order: 13,
			explodeOrder: 1
		})
	};
	for (let t of n.flights) if (Ei(e, o[t.id], t, t.profile_xz_mm), jr() > 0) {
		let r = Number(t.geometry_rule.direction_x), [s, c] = t.y_bounds_mm.map(Number), l = t.id === "lower" ? H("level.floor_1.elevation") * 1e3 : Number(n.landing.bounds_mm[5]) + jr(), u = n.horizontal_finish.riser_layout.joints.filter((e) => e.flight === t.id);
		function d(t, n, i, a) {
			let d = Number(u[a].y_mm);
			for (let [a, u] of [[s, d], [d, c]]) e.face(o.finish, [
				[
					t,
					a,
					l
				],
				[
					t,
					u,
					l
				],
				[
					t,
					u,
					n
				],
				[
					t,
					a,
					n
				]
			], [
				-r,
				0,
				0
			], i);
			e.line(o.finish, [
				t,
				d,
				l
			], [
				t,
				d,
				n
			], i), l = n;
		}
		for (let n of t.steps) {
			let [s, , c, l] = n.bounds_mm.map(Number), u = c + jr(), f = "stair:" + t.id + ":" + n.step_index;
			d(r > 0 ? s : l, u, f, n.step_index - 1), Di(e, o.finish, i.get(n.id), r > 0 ? l : s, jr(), f, a.get(n.id));
		}
		if (t.id === "lower") {
			let e = i.get("landing");
			d(+e.x_mm, +e.concrete_top_mm + jr(), o.finish.id, t.steps.length);
		} else {
			let e = n.horizontal_finish.upper_hall_transition;
			d(Number(e.edge_x_mm), Number(e.elevation_mm), o.finish.id, t.steps.length);
		}
	}
	let s = n.landing.bounds_mm.map(Number), c = n.landing.polygon_mm.map((e) => e.map(Number));
	if (e.prism(o.landing, c, s[2], s[5], "stairLanding"), jr() > 0) {
		let t = n.horizontal_finish.landing_layout, r = i.get("landing"), a = jr(), c = s[5] + a, l = t.outline_mm.map((e) => e.map(Number));
		Di(e, o.finish, r, Math.min(...l.map((e) => e[0])), a, "stairLanding");
		for (let n of t.pieces) {
			let t = n.polygon_mm.map((e) => e.map(Number));
			for (let n of d.triangulate(t)) e.face(o.finish, n.map((e) => [...t[e], c]), [
				0,
				0,
				1
			], "stairLanding");
		}
		for (let n of t.joints) {
			let [t, r] = n.x_bounds_mm.map(Number), i = Number(n.y_mm);
			e.line(o.finish, [
				t,
				i,
				c
			], [
				r,
				i,
				c
			], "stairLanding");
		}
		let [u, f] = r.y_bounds_mm.map(Number);
		for (let t = 0; t < l.length; t++) {
			let n = l[t], i = l[(t + 1) % l.length];
			if (n[0] === i[0] && n[0] === +r.x_mm && i[1] > n[1] && n[1] <= u && i[1] >= f) {
				if (i[1] === f) continue;
				let t = [n[0], f];
				e.face(o.finish, [
					[...t, s[5]],
					[...i, s[5]],
					[...i, c],
					[...t, c]
				], null, "stairLanding");
			} else e.face(o.finish, [
				[...n, s[5]],
				[...i, s[5]],
				[...i, c],
				[...n, c]
			], null, "stairLanding");
		}
	}
	for (let t of n.brick_piers) e.box(o.brick, ...t.bounds_mm.map(Number), "stairBrick");
	let l = +I.axis_view_variant.x[3], u = s[1], f = s[4];
	for (let t of ["lower", "upper"]) {
		let n = l + H("stairs.Лм1.plan." + t + "_end_right_of_3");
		e.line(o.checks, [
			n,
			u,
			0
		], [
			n,
			f,
			0
		]);
	}
	let p = r.opening.bounds_mm.map(Number);
	e.polyline(o.checks, [
		[
			p[0],
			p[1],
			3205
		],
		[
			p[2],
			p[1],
			3205
		],
		[
			p[2],
			p[3],
			3205
		],
		[
			p[0],
			p[3],
			3205
		]
	], !0), [
		"house",
		"stairs",
		"floor2",
		"floor1"
	].includes(J) && zr(e, n, p);
	for (let t of Ir().landing_under_slab_patches_mm) {
		let [n, r, i, a] = t.map(Number);
		e.face(o.checks, [
			[
				n,
				r,
				1632
			],
			[
				i,
				r,
				1632
			],
			[
				i,
				a,
				1632
			],
			[
				n,
				a,
				1632
			]
		], [
			0,
			0,
			1
		], "stairChecks");
	}
	(J === "house" || J === "stairs") && Ci(e), J === "stairs" && (wi(e), Ti(e, n.landing_joint), e.labels.push({
		text: "Площадка +1.630 · КЖ-15",
		p: [
			s[0] + 150,
			s[4] + 150,
			1630
		],
		id: "stairLanding",
		layer: "stairLanding",
		color: "#916b36"
	}), e.labels.push({
		text: "Проём 3820×2420",
		p: [
			p[2] + 50,
			p[3],
			3350
		],
		id: "slab2",
		layer: "slab2",
		color: "#916b36"
	}));
}
function ki() {
	for (let e of Cr) q.layers.get(e).visible = k.showOpeningTrim && !k.openingPlanHole;
	q.layers.get("slabTrimPlan").visible = k.showOpeningTrim && !!k.openingPlanHole;
	for (let e of wr) q.layers.get(e).visible = k.showHoops;
	for (let e of Er) q.layers.get(e).visible = k.showStarter;
	for (let e of Dr) q.layers.get(e).visible = k.showHeadJoint;
	for (let e of Or) q.layers.get(e).visible = Lr;
	for (let e of kr) q.layers.get(e).visible = k.showLandingJoint;
	for (let e of Ar) {
		let t = q.layers.get(e);
		t && (k.showLandingJoint && !k.showHeadJoint ? (t.visibleBeforeLanding ??= t.visible, t.visible = !1) : t.visibleBeforeLanding !== void 0 && (t.visible = t.visibleBeforeLanding, delete t.visibleBeforeLanding));
	}
	if (q.layers.get("stairsLower").opacity = k.showStarter || k.showLandingJoint ? .26 : 1, q.layers.get("stairsUpper").opacity = k.showStarter || k.showHeadJoint || k.showLandingJoint || Lr ? .26 : 1, q.layers.get("stairLanding").opacity = k.showLandingJoint ? .26 : 1, Lr) for (let e of q.layers.values()) e.visible = e.id === "stairsUpper" || Or.includes(e.id);
}
function Ai() {
	B("dialog-close").click(), Lr = !1, k.showLandingJoint = !0, Z("stairs", () => {
		let [e, t, n, r, i] = Mr().landing.bounds_mm.map(Number);
		q.target = [
			(e + r) / 2,
			(t + i) / 2,
			n - 640
		], q.span = 3650 * q.fitAspect(), q.yaw = -.85, q.pitch = 1.18, q.request(), op("stairLandingContacts");
	});
}
function ji() {
	return z([
		"facts",
		"structure",
		"floor1"
	], () => {
		let e = Mr(), t = e.landing_joint, n = t.brick, r = t.cross_wall, i = t.masonry_seats, a = I.floor1.masonry_takeoff.variants.find((t) => t.stair_variant === e.id).landing_shared_masonry, [, , o, , , s] = e.landing.bounds_mm.map(Number);
		K("АР-9 / КЖ-15", "Промежуточная площадка Лм 1", `
   <p>Верх +${U(s / 1e3, 3)} м по КЖ-15. Толщина ${U(s - o)} мм по АР-9. Низ +${U(o / 1e3, 3)} м подтверждают обе цепи разреза. Бетон площадки в выбранном варианте ${U(e.landing.concrete_volume_m3, 6)} м³.</p>
   ${e.id === "kj15_chains" ? "<p>Глубина у нижнего марша 1 270 мм, у верхнего 1 310 мм. Уступ 40 мм показан у внутренней грани верхнего марша и требует подтверждения.</p>" + W("stairs.Лм1.plan.landing_return", "Уступ на КЖ-15") : ""}
   <div class="table-wrap"><table><thead><tr><th>Стык</th><th>Высота, мм</th><th>Вертикальное касание, м²</th></tr></thead><tbody>
    ${t.flight_ends.map((e) => `<tr><td>${e.flight_id === "lower" ? "Нижний марш" : "Верхний марш"}</td><td>${U(e.contact_height_mm)}</td><td>${U(e.vertical_contact_m2, 4)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Площади опирания южного и северного простенков на Фм 1 составляют ${t.supports.map((e) => U(e.foundation_contact.area_m2, 4)).join(" и ")} м². Площади касания площадки составляют ${t.supports.map((e) => U(e.landing_contact.area_m2, 4)).join(" и ")} м². Общий габарит простенков и стены теплогенераторной ${U(n.shared_aac_envelope_m3, 6)} м³. От западной грани площадки до стены ${U(r.clear_span_mm)} мм в модели и ${U(r.issued_clear_span_mm)} мм на АР-9.</p>
   <p>Цепь АР-9 даёт X = ${r.section_wall_faces_x_mm.map((e) => U(e)).join(" и ")} мм для граней стены и X = ${U(r.section_landing_west_x_mm)} мм для западного края площадки. Западный край по КЖ-15 X = ${U(r.model_landing_west_x_mm)} мм.</p>
   <p>Общее пятно опоры площадки ${U(i.landing_union_m2, 4)} м². Материал остаётся открытым для ${U(i.volumes_m3.shared_below, 6)} м³ ниже порядовки и ${U(a.envelope_m3, 6)} м³ выше неё. Из обмера газобетона вычтено ${U(a.accounted_m3.net_blocks_m3, 6)} м³ блоков, а также постель и швы в общем участке.</p>
   <p>Кирпич по КЖ-15 — ${W("stairs.Лм1.brick.quantity", "1,4 м³")}. Габарит двух простенков ${U(n.geometry_envelope_m3, 6)} м³. Материал общего участка, анкеровка и рабочая схема опирания открыты.</p>
   <div class="buttons-row"><button data-stair-landing-focus>Опоры площадки в 3D</button><button data-stair-landing-masonry>Общий участок кладки в 3D</button>${G("house_1", 10, "АР-9 · разрез 1–1")}${G("house_2", 20, "КЖ-15 · план")}</div>`);
	});
}
function Mi() {
	let e = Mr(), t = e.landing_joint;
	return B("source-dialog").close(), Lr = !1, $(L ? "slab" : "model", "stairs", () => {
		let n = q, r = t.masonry_seats.boxes_mm;
		N.savedVisibility = new Map([...n.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of n.layers.values()) e.visible = e.id === "stairLanding";
		n.layers.get("stairLanding").opacity = .22;
		for (let [e, i] of [
			["landingSeatBrick", r.brick_only],
			["landingSeatWall", r.wall_only],
			["landingSeatShared", r.shared_courses],
			["landingSeatBase", r.shared_below]
		]) {
			let r = X(n, e, { order: 12 });
			for (let t of i) n.box(r, ...t.map(Number), e);
			P(n, e, {
				title: Y[e][0],
				facts: t.input_fact_ids,
				sheets: [["house_1", 10], ["house_2", 20]]
			}), n.commitLayer(r);
		}
		F(n);
		let [i, a, o, s, c] = e.landing.bounds_mm.map(Number);
		n.target = [
			(i + s) / 2,
			(a + c) / 2,
			o - 900
		], n.span = 2950 * n.fitAspect(), n.yaw = -.65, n.pitch = .66, n.pan = [0, 0], n.labels = [], B("scene-title").textContent = "Кладка под площадкой Лм 1", B("scene-status").textContent = "Сверка объёмов", B("scene-notice").innerHTML = "<button data-stair-landing data-landing-masonry-return>К обмеру опор</button>", Q(), n.request();
	});
}
function Ni() {
	B("dialog-close").click(), Lr = !1, k.showHeadJoint = !0, Z("stairs", () => {
		let e = Ir().upper_joint, [t, n] = e.flight_y_mm;
		q.target = [
			e.flight_end_x_mm - 70,
			(t + n) / 2,
			e.slab_z_mm[0]
		], q.span = 1520 * q.fitAspect(), q.yaw = -.82, q.pitch = .42, q.request(), op("stairHeadEnd");
	});
}
function Pi(e) {
	B("dialog-close").click(), k.stairVariant = e, k.showHeadJoint = !1, k.showLandingJoint = !1, Lr = !0, Z("stairs", () => {
		let { nearest: e } = Rr(), [t, n] = e.nearest_axis_points_mm;
		q.target = t.map((e, t) => (e + n[t]) / 2), q.span = 460 * q.fitAspect(), q.yaw = -.72, q.pitch = .72, op("stairHeadFlightSteel"), Mp(), q.request();
	});
}
function Fi() {
	return z(["facts", "structure"], () => {
		let e = Ir(), t = e.upper_joint, n = t.concrete;
		K("КЖ-7 / КЖ-9 / КЖ-15 · Вид Б", "Верхнее примыкание Лм 1", `
   <p>Торец верхнего марша X = ${U(t.flight_end_x_mm)} мм. Восточная грань проёма X = ${U(t.opening_edge_x_mm)} мм.</p>
   <div class="table-wrap"><table><thead><tr><th>Торец Лм 1, X, мм</th><th>Край проёма, X, мм</th><th>Зазор, мм</th><th>Торцевое касание, м²</th><th>Северное касание, м²</th></tr></thead><tbody>
   ${I.stairs.coordination.filter((e) => e.slab_variant === A().id).map((t) => {
			let n = t.upper_joint;
			return `<tr${t === e ? " aria-current=\"true\"" : ""}><td>${U(n.flight_end_x_mm)}</td><td>${U(n.opening_edge_x_mm)}</td>
     <td>${U(n.end_gap_mm)}</td><td>${U(n.end_contact.area_m2, 4)}</td><td>${U(n.north_contact.area_m2, 4)}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>Площади относятся к вертикальным поверхностям. Площадь горизонтальной площадки в этом сопряжении ${U(t.horizontal_contact_area_m2)} м².</p>
   <div class="buttons-row"><button data-stair-head-focus>Верхний узел в 3D</button>${G("house_2", 20, "КЖ-15 · вид Б")}${G("house_2", 12, "КЖ-7 · проём")}${G("house_2", 14, "КЖ-9 · пояс")}</div>
   <p>Если продолжить оси прямых участков позиции 4 до края проёма, верхний ряд даёт Z = ${U(t.field_axis_projection[0].point_mm[2], 1)} мм, нижний — ${U(t.field_axis_projection[1].point_mm[2], 1)} мм. Низ Пм 1 на Z = ${U(t.slab_z_mm[0])} мм. Это проекция прямых осей. Загибы и глубина анкеровки открыты.</p>
   <div class="buttons-row">${I.stairs.upper_joint_source_fact_ids.map((e) => W(e)).join(" ")}</div>
   <div class="buttons-row"><button data-stair-end-details>Арматура последней ступени</button></div>
   <h3>Общий объём бетона</h3><p>Сумма Пм 1, Мп 1 и Лм 1 — ${U(n.parts_sum_m3, 6)} м³. Общий объём марша и Мп 1 — ${U(n.belt_flight_overlap_m3, 6)} м³. После его вычета совмещённая геометрия даёт ${U(n.union_m3, 6)} м³.</p>`);
	});
}
function Ii() {
	return z(["facts", "structure"], () => {
		let e = I.stairs.end_detail_rules, t = Ir().upper_joint.end_detail_trial;
		K("КЖ-15 · Вид Б", "Арматура последней ступени Лм 1", `
   <div class="table-wrap"><table id="stair-end-counts"><thead><tr><th>Позиция</th><th>КЖ-15, шт.</th><th>Рядовые в модели</th><th>На последней ступени в примерке</th><th>Остаток</th></tr></thead><tbody>
    ${e.quantities.map((e) => `<tr><th>${e.position}</th><td>${e.issued}</td><td>${e.ordinary_geometry}</td><td>${e.terminal_geometry}</td><td>${e.unassigned}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Остаток относится к схеме со стыком без зазора. Сумма строк Ø6 А240 с 5% по КЖ-15 составляет ${U(e.issued_pos5_pos6_with_allowance_kg, 2)} кг.</p>
   ${t.status === "geometric_trial" ? `<p>Плечо ${U(e.position5.width)} мм выходит на ${U(t.literal_overrun_mm)} мм за торец марша. Прямое плечо ${U(t.short_axis_horizontal_mm)} мм помещается в ступени при пробных отступах ${U(e.position5.riser_cover)} мм.</p>
    <p>Две поперечины на X = ${U(t.position6.middle.station_x_mm)} мм касаются шести продольных стержней каждая. Проверены целые положения X в интервалах ${t.position6.clear_ranges_mm.map(([e, t]) => U(e) + "…" + U(t)).join(", ")} мм.</p>
    <div class="buttons-row"><button data-stair-end-view="literal">Плечо 440 мм</button><button data-stair-end-view="short">Плечо и поперечины в ступени</button></div>` : "<p>Положение концевых деталей для выбранной привязки зависит от рабочего узла стыка.</p>"}
   <p>Рабочие загибы, радиусы, заготовки и распределение оставшихся деталей открыты.</p>
   <div class="dialog-links"><button data-stair-head>К верхнему примыканию</button>${G("house_2", 20, "КЖ-15 · вид Б и ведомость")}</div>`);
	});
}
function Li(e) {
	let t = Ir().upper_joint.end_detail_trial, n = I.stairs.end_detail_rules;
	return B("source-dialog").close(), $(L ? "slab" : "model", "stairs", () => {
		let r = q;
		N.savedVisibility = new Map([...r.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of r.layers.values()) e.visible = ["stairsUpper", "slab2"].includes(e.id);
		for (let e of ["stairsUpper", "slab2"]) r.layers.get(e).opacity = .18;
		let i = [
			"stairEndCongested",
			"stairEndShort",
			"stairEndTransverse",
			"stairHeadRouteContext"
		].map((e) => X(r, e, { showEdges: !1 })), a = t.position5[e][Math.floor(t.position5[e].length / 2)], o = "stair-end-detail", [s, c, l] = t.preview_centre_mm;
		for (let e of t.preview) {
			let t = e.a_mm, n = e.b_mm.map((e, n) => e - t[n]), a = [
				s - 240,
				c - 100,
				l - 230
			], u = [
				s + 350,
				c + 100,
				l + 165
			], d = 0, f = 1;
			for (let e = 0; e < 3; e++) {
				if (!n[e]) {
					(t[e] < a[e] || t[e] > u[e]) && (f = 0);
					continue;
				}
				let r = (a[e] - t[e]) / n[e], i = (u[e] - t[e]) / n[e];
				d = Math.max(d, Math.min(r, i)), f = Math.min(f, Math.max(r, i));
			}
			if (d < f) {
				let a = (e) => t.map((t, r) => t + n[r] * e);
				r.tube(i[3], a(d), a(f), e.radius_mm, 12, o);
			}
		}
		for (let t = 1; t < a.points_mm.length; t++) r.tube(i[e === "literal" ? 0 : 1], a.points_mm[t - 1], a.points_mm[t], n.position5.radius, 16, o);
		if (e === "short") for (let e of t.position6.middle.bars) {
			let [[t, a, s], [, l]] = e.points_mm;
			r.tube(i[2], [
				t,
				Math.max(c - 105, a),
				s
			], [
				t,
				Math.min(c + 105, l),
				s
			], n.position6.radius, 16, o);
		}
		P(r, o, {
			title: "Арматура последней ступени Лм 1",
			facts: n.input_fact_ids,
			sheets: [["house_2", 20]]
		});
		for (let e of i) r.commitLayer(e);
		F(r), r.target = [
			s + 25,
			c,
			l
		], r.span = 770 * r.fitAspect(), r.yaw = -.62, r.pitch = .62, r.pan = [0, 0], r.labels = [], B("scene-title").textContent = "Арматура последней ступени Лм 1", B("scene-status").textContent = e === "literal" ? "Плечо 440 мм" : "Плечо 254 мм и две поперечины", B("scene-notice").innerHTML = "<button data-stair-end-details data-head-projection-return>К таблице деталей</button>", Q(), r.request();
	});
}
function Ri(e = !1) {
	let t = Ir().upper_joint, n = t.branch_projection, r = t.route_trial, i = n.crossings[Math.floor(n.crossings.length / 2)];
	return B("source-dialog").close(), $(L ? "slab" : "model", "stairs", () => {
		let t = q;
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = [
			"stairsUpper",
			"slab2",
			"belt1Concrete"
		].includes(e.id);
		for (let e of [
			"stairsUpper",
			"slab2",
			"belt1Concrete"
		]) t.layers.get(e).opacity = .24;
		let a = [
			"stairHeadProjectionIn",
			"stairHeadProjectionOut",
			"stairHeadProjectionCross",
			"stairHeadRoute",
			"stairHeadRouteContext"
		].map((e) => X(t, e, { showEdges: !1 })), o = "stair-head-projection";
		for (let r of n.branches.filter((t) => i.ids.includes(t.id) && (!e || t.layer === "top"))) for (let e of r.pieces) t.tube(a[+!e.in_concrete], e.a_mm, e.b_mm, r.diameter_mm / 2, 16, o);
		let [s, c, l] = i.point_mm;
		if (e) {
			let e = r.paths.find((e) => e.id === i.ids[1]).points_mm;
			for (let n = 1; n < e.length; n++) t.tube(a[3], e[n - 1], e[n], 6, 16, o);
			let n = [
				e[0][0] - 25,
				c - 85,
				2770
			], s = [
				e.at(-1)[0] + 30,
				c + 85,
				3200
			];
			for (let e of r.preview) {
				if (e.kind === "upper") continue;
				let r = e.a_mm, i = e.b_mm.map((e, t) => e - r[t]), c = 0, l = 1;
				for (let e = 0; e < 3; e++) {
					if (i[e] === 0) {
						(r[e] < n[e] || r[e] > s[e]) && (l = 0);
						continue;
					}
					let t = (n[e] - r[e]) / i[e], a = (s[e] - r[e]) / i[e];
					c = Math.max(c, Math.min(t, a)), l = Math.min(l, Math.max(t, a));
				}
				if (c < l) {
					let n = (e) => r.map((t, n) => t + i[n] * e);
					t.tube(a[4], n(c), n(l), e.radius_mm, 12, o);
				}
			}
		} else t.tube(a[2], [
			s,
			c - 15,
			l
		], [
			s,
			c + 15,
			l
		], 10, 16, o);
		for (let e of a) t.commitLayer(e);
		P(t, o, {
			title: "Продолжение осей Лм 1",
			facts: I.stairs.head_projection_rules.input_fact_ids,
			sheets: [["house_2", 20]]
		}), F(t), t.target = [
			s - 35,
			c,
			3040
		], t.span = 1100 * t.fitAspect(), t.yaw = -.12, t.pitch = .29, t.pan = [0, 0], t.labels = [], B("scene-title").textContent = "Лм 1 · переход осей по виду Б", B("scene-status").textContent = e ? "Ломаная ось нижнего ряда" : "Две оси одного поперечного створа", B("scene-notice").innerHTML = (e ? "Зелёным показана ломаная ось, синим — верхний ряд." : "Красным показана часть оси вне бетона. Оранжевый маркер отмечает пересечение.") + " <button data-stair-head data-head-projection-return>К таблице примыкания</button>", Q(), t.request();
	});
}
function zi(e = "stairStarterBars", t = !0) {
	B("dialog-close").click(), k.showStarter = !0, k.starterOffset = t, Z("stairs", () => {
		let t = Mr();
		if (q.yaw = -.87, q.pitch = .61, e === "stairFieldSteel") {
			let e = t.field_bars.flatMap((e) => [e.a_mm, e.b_mm]), n = [
				0,
				1,
				2
			].map((t) => [Math.min(...e.map((e) => e[t])), Math.max(...e.map((e) => e[t]))]);
			q.target = n.map(([e, t]) => (e + t) / 2), q.span = 1.6 * Math.max(...n.map(([e, t]) => t - e)) * q.fitAspect();
		} else if (e === "stairTransverseSteel") {
			let e = t.transverse_fit.bars.find((e) => e.flight_id === "lower" && e.step === 4 && e.layer === "top");
			q.target = e.a_mm.map((t, n) => (t + e.b_mm[n]) / 2), q.span = 1340 * q.fitAspect(), q.pitch = .94;
		} else {
			let [e, n, r, i] = t.starter.footprint_mm.map(Number);
			q.target = [
				(e + r) / 2,
				(n + i) / 2,
				-255
			], q.span = 1560 * q.fitAspect();
		}
		q.request(), op(e);
	});
}
function Bi() {
	return z(["facts", "structure"], () => {
		let e = Mr().foot_detail, t = I.stairs.foot_detail_rules, n = {
			drawing: "Оси в одном створе",
			separated: "Разнос ветвей поз. 4",
			offset_direct: "Сдвиг поз. 1 и 2",
			combined: "Сдвиг поз. 1 и 2 с разносом поз. 4"
		};
		K("КЖ-15 · Вид А", "Загибы у нижней опоры Лм 1", `
   <p>Размер 465 мм задаёт отметку угла низа ${U(e.drawing_corner_z_mm)} мм. В модели её значение ${U(e.model_corner_z_mm, 2)} мм. Если поднять наклонный низ параллельно до размера 465 мм, при прежней верхней линии толщина по нормали составит ${U(e.normal_waist_if_parallel_mm, 2)} мм, а просвет до нижней арматуры — ${U(e.lower_axis_cover_if_parallel_mm, 2)} мм.</p>
   <p>Нижний конец верхнего плеча длиной ${U(t.vertical_leg_mm)} мм в примерке принят на уровне нижней связи. Изгиб находится в ${U(e.knee_from_nosing_mm, 2)} мм по горизонтали от начала марша. При разносе на ${U(t.side_shift_mm)} мм по Y оси возвращаются в створ между гранью опоры и краем первой проступи.</p>
   <div class="table-wrap"><table id="stair-foot-cases"><thead><tr><th>Раскладка</th><th>Пар с пересечением</th><th>Просвет, мм</th></tr></thead><tbody>
   ${Object.entries(e.cases).map(([e, t]) => `<tr><th>${V(n[e])}</th><td>${t.intersections.length}</td><td>${U(t.min_steel_gap_mm, 2)}</td></tr>`).join("")}</tbody></table></div>
   <p>Для модели выбрана совмещённая раскладка. Просвет от выпусков до сетки Фм 1 — ${U(Mr().starter.offset_trial.min_steel_gap_mm)} мм. Минимум между верхними ветвями поз. 4 и проверенными стержнями узла — ${U(e.cases[t.selected_case].min_steel_gap_mm, 3)} мм. Рабочие радиусы гибов, нижняя ветвь, анкеровка и защитные слои требуют расчёта.</p>
   <div class="buttons-row"><button data-stair-foot-focus="drawing">Оси в одном створе · 3D</button>${e.cases.combined ? "<button data-stair-foot-focus=\"combined\">Выбранная раскладка · 3D</button>" : ""}</div>
   <div class="dialog-links"><button data-stair-reinforcement>К арматуре Лм 1</button><button data-stair-soffit>Контур марша по 465 мм</button>${t.input_fact_ids.slice(0, 2).map((e) => W(e)).join(" ")}</div>`);
	});
}
function Vi(e) {
	let t = Mr(), n = t.foot_detail, r = n.cases[e];
	return B("source-dialog").close(), k.showStarter = !0, k.starterOffset = e === "combined", Lr = !1, $(L ? "slab" : "model", "stairs", () => {
		let i = q, [a, o, s, c] = t.starter.footprint_mm.map(Number), l = (o + c) / 2, u = [
			"stairsLower",
			"stairStarterFoot",
			"stairStarterBars",
			"stairStarterHits",
			"stairStarterCage",
			"stairStarterFoundationSteel"
		];
		N.savedVisibility = new Map([...i.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of i.layers.values()) e.visible = u.includes(e.id);
		i.layers.get("stairsLower").opacity = .18;
		let d = X(i, e === "drawing" ? "stairFootConflict" : "stairFootFork", {
			showEdges: !1,
			order: 17
		}), f = X(i, "stairFootDatum", { order: 18 });
		for (let { points_mm: e } of r.paths) for (let t = 1; t < e.length; t++) i.tube(d, e[t - 1], e[t], n.radius_mm, 16, d.id);
		i.line(f, [
			a,
			o,
			n.drawing_corner_z_mm
		], [
			a,
			c,
			n.drawing_corner_z_mm
		]), P(i, d.id, {
			title: "Верхние ветви позиции 4",
			facts: I.stairs.foot_detail_rules.input_fact_ids,
			sheets: [["house_2", 20]]
		});
		for (let e of [d, f]) i.commitLayer(e);
		F(i), i.target = [
			(a + s) / 2 - 32,
			l,
			-260
		], i.span = 1430 * i.fitAspect(), i.yaw = -.94, i.pitch = .42, i.pan = [0, 0], i.labels = [], B("scene-title").textContent = "Загибы у нижней опоры Лм 1", B("scene-status").textContent = e === "drawing" ? "Оси в одном створе · сравнение" : "Выбранная компоновка для расчёта", B("scene-notice").innerHTML = "<button data-stair-foot>К опоре лестницы</button>", Q(), i.request();
	});
}
function Hi() {
	return z(["facts", "structure"], () => {
		let e = Mr().soffit_trial, t = I.stairs.soffit_trial_rules, n = e.concrete, r = {
			placed: "По текущим осям",
			field_only: "Перенесена поз. 4",
			lower_pair: "Перенесены поз. 4 и 6"
		};
		K("КЖ-15 · Вид А / АР-9", "Низ нижнего марша Лм 1", `
   <p>При параллельном подъёме низа до размера 465 мм толщина по нормали получается ${U(e.waist_mm, 2)} мм. Чтобы получить 465 мм при прежних уклоне и толщине, расчётную ширину опоры пришлось бы увеличить с 280 до ${U(e.width_to_keep_model_slope_and_waist_mm, 2)} мм.</p>
   <p>В примерке с поднятым низом под маршем остаётся ${U(e.start_bearing_m2, 3)} м² контакта с Фм 1. Высота торцевого контакта с площадкой ${U(e.landing_end.height_mm)} мм по низу площадки с АР-9. Объём нижнего марша ${U(n.lower_m3, 6)} м³. Для Лм 1 суммарно ${U(n.lm1_m3, 6)} м³ при ${U(t.issued_lm1_m3, 1)} м³ по ведомости КЖ-15.</p>
   <div class="table-wrap"><table id="stair-soffit-steel"><thead><tr><th>Нижние стержни</th><th>Защитный слой, мм</th><th>Касания поз. 4 и 6</th><th>Пересечения поз. 4 и 6</th><th>Просвет до прочих стержней, мм</th></tr></thead><tbody>
   ${Object.entries(e.steel_cases).map(([e, t]) => `<tr><th>${r[e]}</th><td>${U(t.soffit_cover_mm, 2)}</td><td>${t.touching_pairs}</td><td>${t.penetrating_pairs.length}</td><td>${U(t.other_min_gap_mm, 2)}</td></tr>`).join("")}</tbody></table></div>
   <p>В рабочем узле остаются открытыми контур низа, защита арматуры, гибы и сопряжение с площадкой.</p>
   <div class="buttons-row"><button data-stair-soffit-view="field_only">Перенос поз. 4 · 3D</button><button data-stair-soffit-view="lower_pair">Перенос поз. 4 и 6 · 3D</button></div>
   <div class="dialog-links"><button data-stair-foot>К загибам у опоры</button>${W(t.input_fact_ids[0])}${G("house_1", 10, "АР-9 · разрез 1–1")}</div>`);
	});
}
function Ui(e) {
	let t = Mr(), n = t.soffit_trial, r = n.steel_cases[e], i = t.flights.find((e) => e.id === "lower");
	return B("source-dialog").close(), Lr = !1, $(L ? "slab" : "model", "stairs", () => {
		let e = q;
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = t.id === "stairLanding" || t.id === "stairStarterFoot";
		e.layers.get("stairLanding").opacity = .45;
		let a = X(e, "stairRaisedSoffit", {
			opacity: .19,
			order: 11
		}), o = X(e, "stairSoffitLowerSteel", { order: 14 }), s = X(e, r.penetrating_pairs.length ? "stairSoffitCollisions" : "stairSoffitCross", { order: 14 });
		Ei(e, a, i, n.profile_xz_mm);
		for (let [n, i, a] of [[
			o,
			t.field_bars,
			r.field_dz_mm
		], [
			s,
			t.transverse_fit.bars,
			r.transverse_dz_mm
		]]) {
			let t = ([e, t, n]) => [
				e,
				t,
				n + a
			];
			for (let r of i.filter((e) => e.flight_id === "lower" && e.layer === "bottom")) e.tube(n, t(r.a_mm), t(r.b_mm), r.diameter_mm / 2, 12, n.id);
		}
		P(e, a.id, {
			title: "Марш с отметкой угла по размеру 465 мм",
			facts: I.stairs.soffit_trial_rules.input_fact_ids
		});
		for (let t of [
			a,
			o,
			s
		]) e.commitLayer(t);
		F(e);
		let [c, l, u, d] = t.starter.footprint_mm.map(Number);
		e.target = [
			u - 1400,
			(l + d) / 2,
			625
		], e.span = 3250 * e.fitAspect(), e.yaw = -.86, e.pitch = .59, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "Низ нижнего марша Лм 1", B("scene-status").textContent = r.penetrating_pairs.length ? "Перенос продольных стержней" : "Совместный перенос поз. 4 и 6", B("scene-notice").innerHTML = "<button data-stair-soffit>К сравнению раскладок</button>", Q(), e.request();
	});
}
function Wi() {
	return z(["facts", "structure"], () => {
		let e = Mr(), t = I.stairs.reinforcement, n = e.transverse_fit, r = e.starter.offset_trial, i = (e) => W(e.id, `${U(e.value)} ${vf(e.unit)}`);
		K("КЖ-15 / Виды А, Б и В", "Арматура Лм 1", `
   <p>${V(e.label)}. ${V(t.note_ru)} На плиту Фм 1 приходится ${U(e.starter.support_contact_m2, 3)} м² геометрического контакта.</p>
   <p>Выпуски Ø${U(t.diameter_mm)} длиной ${U(t.positions[0].schedule.length.value)} мм заходят в плиту на ${U(t.embedment_mm)} мм. До первой проступи от верхнего торца ${U(e.starter.top_clearance_mm)} мм.</p>
   ${e.starter.conflicting_anchors ? `<p class="check-bad">При исходном симметричном положении ${e.starter.conflicting_anchors} выпусков пересекают ${e.starter.foundation_context_rods.map((e) => V(e.rod_id)).join(", ")}. В сравнительном виде они выделены цветом.</p>` : ""}
   ${r ? `<p>Для модели выпуски и продольные связи сдвинуты на ${U(Math.abs(t.starter_fit.offset_mm))} мм к западу. Просвет до проверенной сетки составляет от ${U(r.min_steel_gap_mm)} мм. Отступы осей выпусков от граней составляют ${r.edge_axis_mm.map((e) => U(e)).join(" и ")} мм. Рабочие допуски, анкеровку и защитные слои определяет конструктор.</p>` : ""}
   <div class="buttons-row"><button data-stair-starter-focus>Нижний узел в 3D</button>${r ? "<button data-stair-starter-symmetric>Симметричная раскладка · сравнить</button>" : ""}<button data-stair-foot>Загибы поз. 4 у опоры</button><button data-stair-field-focus>Марши в 3D</button><button data-stair-transverse-focus>Поперечные стержни в 3D</button>${G("house_2", 20, "КЖ-15 · лист и спецификация")}</div>
   <details><summary>Координаты выбранных выпусков</summary><div class="table-wrap"><table>
    <thead><tr><th>X, мм</th><th>Y, мм</th><th>Пересечение с сеткой</th></tr></thead><tbody>${(r || e.starter).anchors.map((e) => `<tr><td>${U(e.axis_xy_mm[0])}</td><td>${U(e.axis_xy_mm[1])}</td><td>${V(e.conflicts.join(", ") || "—")}</td></tr>`).join("")}</tbody></table></div>
   </details>
   <p>${V(t.cage_note_ru)} ${V(t.field_note_ru)}</p>
   <div class="table-wrap"><table><thead><tr><th>Поз.</th><th>Арматура</th><th>КЖ-15</th><th>Масса строки</th><th>В модели</th><th>Масса в модели</th></tr></thead><tbody>${t.positions.map((e) => {
			let n = e.schedule;
			return `<tr><td>${e.position}</td><td>Ø${U(n.diameter.value)} ${V(n.grade.value)}${n.length ? " · " + i(n.length) : ""}</td><td>${i(n.quantity)}</td>
     <td>${U(e.issued_row_mass_kg, 3)} кг</td><td>${e.position === 5 ? `Плечи в ${t.step_bar_detail.sketch_count} местах` : U(e.model_quantity, 3) + " " + vf(n.quantity.unit) + (e.position === 6 ? " · примерка" : "")}</td>
     <td>${e.model_mass_kg === null ? "—" : U(e.model_mass_kg, 3) + " кг"}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>По строкам ${U(t.mass_by_printed_rows_kg, 3)} кг. С ${i(t.allowance)} получается ${U(t.mass_with_issued_allowance_kg, 3)} кг. Итог листа ${i(t.issued_total)}.</p>
   <details><summary>Размеры и допущения позиций 5 и 6</summary>
    <p>${V(t.step_bar_detail.note_ru)} Сумма двух размеров эскиза ${U(t.step_bar_detail.nominal_leg_sum_mm)} мм. Длина заготовки по КЖ-15 ${i(t.positions[4].schedule.length)}. Разница ${U(t.step_bar_detail.stock_minus_leg_sum_mm)} мм остаётся без деталировки.</p>
    <p>${V(t.transverse_bar_detail.note_ru)} Для длины ${i(t.positions[5].schedule.length)} от торца до боковой грани бетона получается ${U(t.transverse_bar_detail.centred_end_clearance_mm.lower)} мм. В выбранном варианте ${U(n.pos4_tangencies)} касаний позиции 4 и минимум ${U(n.min_pos5_gap_mm, 2)} мм до двух прямых плеч позиции 5. При переносе осей к показанной вертикали позиции 5 получается ${U(n.riser_control_pos5_pairs)} пересечения.</p>
   </details>
   <p>${V(t.open_ru)}</p>
   <div class="buttons-row">${t.measured_source_ids.map((e) => W(e)).join(" ")}</div>`);
	});
}
function Gi() {
	let e = B("stair-tools");
	if (!e || (e.hidden = J !== "stairs", e.hidden)) return;
	let t = e.querySelector(".stair-layers")?.open;
	e.innerHTML = `<label>Выравнивание маршей<select id="stair-variant">${I.stairs.variants.map((e) => `<option value="${e.id}" ${e.id === k.stairVariant ? "selected" : ""}>${V(e.label)}</option>`).join("")}</select></label><details class="desk-group stair-layers" ${t ? "open" : ""}><summary>Арматура, опоры и покрытие</summary><div class="buttons-row"><label>Толщина покрытия, мм<input id="stair-finish-mm" type="number" min="0" max="100" step="1" value="${jr()}"></label><label class="control"><input type="checkbox" id="stair-finish" ${k.showFinish ? "checked" : ""}> Покрытие лестницы · ${U(jr())} мм</label><label class="control"><input type="checkbox" id="slab-mesh" ${k.showMesh ? "checked" : ""}> Сетки Пм 1</label><label>Нахлёсты сеток<select id="slab-splice-limit"><option value="0">Скрыты</option>${I.slab2.splice_rules.piece_length_limits_mm.map((e) => `<option value="${e}" ${e === k.spliceLimit ? "selected" : ""}>Детали до ${U(e / 1e3)} м</option>`).join("")}</select></label><label>Фиксаторы Пм 1<select id="slab-chair-view"><option value="">Скрыты</option>${I.slab2.chair_rules.interpretations.map((e) => `<option value="${e.id}" ${e.id === k.chairView ? "selected" : ""}>${V(e.label)}</option>`).join("")}</select></label><label class="control"><input type="checkbox" id="slab-trim" ${k.showOpeningTrim ? "checked" : ""}> Обрамление Пм 1</label><label class="control"><input type="checkbox" id="slab-hoops" ${k.showHoops ? "checked" : ""}> Хомуты Пм 1 · примерка</label><label class="control"><input type="checkbox" id="belt-rebar" ${k.showBeltRebar ? "checked" : ""}> Арматура Мп 1 · примерка</label><label class="control"><input type="checkbox" id="stair-starter" ${k.showStarter ? "checked" : ""}> Арматура Лм 1 · примерка</label><label class="control"><input type="checkbox" id="stair-head-joint" ${k.showHeadJoint ? "checked" : ""}> Верхнее примыкание Лм 1</label><label class="control"><input type="checkbox" id="stair-landing-joint" ${k.showLandingJoint ? "checked" : ""}> Опоры площадки</label></div></details><button data-stair-slab>Расчёт и источники ↗</button><button data-intermediate-materials>Ведомость Пм 1 и Мп 1</button><p class="tiny muted">Проём перекрытия расположен по КЖ-7. По КЖ-15 цепи маршей расходятся на 40 мм. Толщина площадки 180 мм по АР-9. Сопряжение простенков требует уточнения. Толщина покрытия 20 мм подписана на АР-9 и КЖ-15.</p>`, B("slab-splice-limit").onchange = (e) => {
		Wr(+e.target.value), Z("stairs");
	}, B("slab-chair-view").onchange = (e) => {
		ti(e.target.value), Z("stairs");
	}, B("slab-hoops").onchange = (e) => {
		k.showHoops = e.target.checked, k.showHoops && (k.chairView || k.spliceLimit) ? (k.chairView = "", k.spliceLimit = 0, Z("stairs")) : (ki(), Q(), q.request());
	}, B("slab-trim").onchange = (e) => {
		k.showOpeningTrim = e.target.checked, k.openingPlanHole = "", k.showOpeningTrim && (k.chairView || k.spliceLimit) ? (k.chairView = "", k.spliceLimit = 0, Z("stairs")) : (ki(), Q(), q.request());
	}, B("slab-mesh").onchange = (e) => {
		k.showMesh = e.target.checked;
		for (let e of [...Sr, "slabSpliceMarks"]) {
			let t = q.layers.get(e);
			t && (t.visible = k.showMesh);
		}
		Q(), q.request();
	}, B("belt-rebar").onchange = (e) => {
		k.showBeltRebar = e.target.checked;
		for (let e of Tr) q.layers.get(e).visible = k.showBeltRebar;
		Q(), q.request();
	}, B("stair-starter").onchange = (e) => {
		k.showStarter = e.target.checked, ki(), Q(), q.request();
	}, B("stair-landing-joint").onchange = (e) => {
		k.showLandingJoint = e.target.checked, ki(), Q(), q.request();
	}, B("stair-head-joint").onchange = (e) => {
		let t = Lr;
		Lr = !1, k.showHeadJoint = e.target.checked, t ? Z("stairs") : (ki(), Q(), q.request());
	}, B("stair-variant").onchange = (e) => {
		k.stairVariant = e.target.value, Z("stairs");
	}, B("stair-finish-mm").onchange = (e) => {
		let t = +e.target.value;
		Number.isFinite(t) && t >= 0 && t <= 100 && (k.finishMm = t, Z("stairs"));
	}, B("stair-finish").onchange = (e) => {
		k.showFinish = e.target.checked;
		let t = q.layers.get("stairFinish");
		t.visible = e.target.checked, Q(), q.request();
	};
}
function Ki() {
	let e = Mr(), t = A().opening.bounds_mm.map(Number);
	return `<svg class="plan-svg" viewBox="2350 -10100 5800 4200" role="img" aria-label="Вариант отверстия и двух маршей"><g transform="scale(1,-1)"><rect x="${t[0]}" y="${t[1]}" width="${t[2] - t[0]}" height="${t[3] - t[1]}" fill="var(--drawing-stair-hole)" stroke="var(--drawing-stair-hole-edge)" stroke-width="20"/>${e.flights.flatMap((e) => e.steps).map((e) => {
		let t = e.bounds_mm.map(Number);
		return `<rect x="${t[0]}" y="${t[1]}" width="${t[3] - t[0]}" height="${t[4] - t[1]}" fill="var(--drawing-stair-lower)" stroke="var(--drawing-stair-lower-edge)" stroke-width="12"/>`;
	}).join("")}<polygon points="${e.landing.polygon_mm.map((e) => e.join(",")).join(" ")}" fill="var(--drawing-stair-upper)" stroke="var(--drawing-stair-upper-edge)" stroke-width="15"/></g><text x="3000" y="-9600" font-size="180" fill="var(--drawing-stair-dimension)">Площадка +1.630</text><text x="4500" y="-6250" font-size="170" fill="var(--drawing-stair-dimension)">КЖ-15 · окончания +480 и +520 от оси 3</text></svg>`;
}
function qi() {
	B("dialog-close").click(), Lr = !1, k.showLandingJoint = !1, k.showFinish = !0, Z("stairs", () => {
		q.target = [
			4930,
			7860,
			1680
		], q.span = 6700 * q.fitAspect(), q.yaw = -.62, q.pitch = .66;
		for (let e of [
			"slab2",
			"belt1Concrete",
			"belt1Xps",
			"stairGuards",
			"stairHandrail"
		]) q.layers.get(e).visible = !1;
		Q(), op("stairFinish"), Mp(), q.request();
	});
}
var Ji = {
	"lower-flight": "Нижний марш",
	"upper-flight": "Верхний марш",
	"hall-edge": "Кромка у холла № 14"
};
function Yi() {
	B("dialog-close").click(), Lr = !1, k.showLandingJoint = !1, k.showFinish = !0, Z("stairs", () => {
		q.target = [
			5200,
			7860,
			2750
		], q.span = 6300 * q.fitAspect(), q.yaw = -.9, q.pitch = .59, op("stairHandrail"), Mp(), q.request();
	});
}
function Xi() {
	return z(["facts", "structure"], () => {
		let e = I.stairs.guard_layout, t = Br();
		K("АР-4 / АР-6 / АР-10", "Ограждение лестницы и проёма", `
   <p>На планах ограждение поворачивает вдоль края проёма у холла № 14. На разрезе АР-10 показано вертикальное заполнение. ${V(e.note)}</p>
   <p>Стойки и кронштейны показаны в тёмном графите, поручни — в натуральном дубе.</p>
   <p>Поворот заканчивается у южной стены. Из прежней схемы убран участок ${U(t.eliminated_wall_run_mm)} мм в габарите стены спальни № 15.</p>
   <div class="table-wrap"><table><thead><tr><th>Участок румтура</th><th>Длина по оси, м</th><th>Стоек</th><th>Кронштейнов</th></tr></thead><tbody>
   ${t.runs.map((e) => `<tr><td>${Ji[e.id]}</td><td>${U(Math.hypot(...e.a_mm.map((t, n) => t - e.b_mm[n])) / 1e3, 3)}</td><td>${e.posts_mm.length}</td><td>${e.brackets_mm.length}</td></tr>`).join("")}
   <tr><th>Всего</th><td>${U(t.rail_axis_m, 3)}</td><td>${t.post_count}</td><td>${t.bracket_count}</td></tr></tbody></table></div>
   <div class="buttons-row"><button data-stair-guard-focus>Ограждение в 3D</button>${G("house_1", 5, "АР-4 · план")}${G("house_1", 7, "АР-6 · план")}${G("house_1", 11, "АР-10 · разрез 2–2")}</div>`);
	});
}
function Zi() {
	let e = Mr(), t = A();
	I.slab2;
	let n = I.stairs, r = e.flights.flatMap((e) => e.steps.map((t) => ({
		flight: e.label,
		...t
	}))), i = e.bare_levels_mm.map(Number), a = i.map((e, t) => t === 0 ? H("level.floor_1.elevation") * 1e3 : t === i.length - 1 ? H("level.floor_2.elevation") * 1e3 : e + jr()), o = a.slice(1).map((e, t) => e - a[t]);
	Ir();
	let s = e.horizontal_finish, c = n.source_viewВ;
	K("КЖ-7 / КЖ-15 / Расчётные варианты", "Лестница, проём и перекрытие", `
 ${Ki()}<div class="buttons-row">${G("house_2", 12, "КЖ-7 · проём и контур")}${G("house_2", 20, "КЖ-15 · лестница")}${G("house_2", 13, "КЖ-8 · ведомость")}</div>
 <h3>Активные варианты</h3><p>${V(e.label)}<br>${V(t.label)}</p><div class="buttons-row"><button data-stair-landing>Промежуточная площадка</button><button data-stair-head>Верхнее примыкание</button><button data-stair-guards>Ограждение</button></div>
 <div class="card"><h3>Бетон и исходные ведомости</h3><p>Пм1: геометрия ${U(t.flat_volume_m3, 6)} м³; ведомость ${W("slab.Пм1.concrete.quantity", "29,0 м³")}. Площадь ${U(t.net_area_m2, 6)} м² против ${W("slab.Пм1.area.quantity", "120,3 м²")}.</p><p>Лм1: геометрический вариант ${U(e.concrete_geometry_m3, 6)} м³ против ${W("stairs.Лм1.concrete.quantity", "1,5 м³")}; разница ${U(e.concrete_residual_m3, 6)} м³. В расчёте площадка толщиной 180 мм по АР-9. Форма сопряжений в модели требует уточнения.</p><p>Кирпич ${W("stairs.Лм1.brick.quantity", "1,4 м³")} и сталь ${W("stairs.Лм1.steel_kg_total", "198,1 кг")} — исходные количества. Раскладка простенков и полного каркаса Лм 1 остаётся открытой.</p><button data-stair-reinforcement>Арматура и ведомость Лм 1</button></div>
 <h3>Покрытие и чистовые отметки</h3>
 <p>${V(n.finish_rules.note)}</p>
 <div class="buttons-row"><button data-stair-finish-focus>Покрытие в 3D</button>${n.finish_rules.input_fact_ids.map((e) => W(e)).join(" ")}</div>
 <p>Нижние проступи занимают ${U(s.lower_treads_m2, 4)} м² по ширине бетона, верхние ${U(s.upper_treads_m2, 4)} м², площадка ${U(s.landing_m2, 4)} м². Площадь горизонтального покрытия ${U(s.horizontal_area_m2, 4)} м². При толщине ${U(jr())} мм объём слоя ${U(s.horizontal_area_m2 * jr() / 1e3, 6)} м³.</p>
 <p>Керамогранит на проступях и открытой части площадки — ${U(s.tiled_horizontal_m2, 4)} м², на подступенках — ${U(s.tiled_risers_m2, 4)} м² при проектных чистовых уровнях. На передних кромках ${U(s.mitred_joint_length_m, 1)} м стыка вровень и ${U(s.mitred_tile_edges_m, 1)} м запила керамогранита под 45°.</p>
 <p>Каждая прямая проступь состоит из двух равных деталей. Шов проходит по направлению хода, в ${U(s.tread_layout.nominal_half_width_mm)} мм от боковой грани до оси. Всего ${U(s.tread_layout.piece_count)} деталей и ${U(s.tread_layout.joint_length_m, 1)} м швов.</p>
 <p>На подступенках швы продолжают оси проступей. На площадке — ${s.landing_layout.piece_count} деталей и ${U(s.landing_layout.joint_length_m, 2)} м швов. Предварительная отделка — матовый тёплый серо-бежевый керамогранит под мелкозернистый известняк и затирка в тон.</p>
 <p>При выбранной толщине первый подступенок ${U(o[0])} мм, рядовые по ${U(o[1])} мм, последний ${U(o.at(-1))} мм до чистого пола +3,300 м.</p>
 <div class="table-wrap"><table><thead><tr><th>Марш / ступень</th><th>Бетон, мм</th><th>Со сценарием отделки, мм</th><th>Источник / формула</th></tr></thead><tbody>${r.map((e) => `<tr><td>${V(e.flight)} / ${e.step_index}</td><td>${U(e.bounds_mm[2])}</td><td>${U(+e.bounds_mm[2] + jr())}</td><td><details><summary>derived</summary><span class="hash">${V(e.formula_elevation)}</span><br>${e.input_fact_ids.map((e) => W(e)).join(" ")}</details></td></tr>`).join("")}</tbody></table></div>
 <div class="card"><h3>Местный вид В</h3><p>Бетон от +1,965 до +2,125 м имеет толщину ${U(c.concrete_thickness_mm)} мм. Верх покрытия по цепи +${U(c.finish_top_mm / 1e3, 3)} м. Отметка верха бетона совпадает с третьей ступенью верхнего марша. Место детали В и форма перехода плиты в горизонталь требуют сверки с планом.</p>${c.input_fact_ids.map((e) => W(e)).join(" ")}</div>`);
}
function Qi(e) {
	if (e.startsWith("pm1-splice-")) {
		let t = Fr()?.directions.find((t) => t.rows.some((t) => t.id === e)), n = t?.rows.find((t) => t.id === e);
		return n ? (B("inspector").innerHTML = `<div class="eyebrow">Пм 1 · КЖ-7</div><h3>Ряд стержней · ось ${t.axis.toUpperCase()}</h3>
   <span class="status amber">Примерка</span><p>Поперечная координата ${U(n.station_mm)} мм.
   Длины деталей ${n.pieces.map(([, e, t]) => U(t - e)).join(" + ")} мм. Нахлёстов в ряду ${n.laps.length}.</p>
   <button data-slab-splices>Нахлёсты и раскрой</button>`, !0) : !1;
	}
	if (e.startsWith("pm1-hoop-") || wr.includes(e)) {
		let t = A().opening_hoops, n = I.slab2.opening_hoop_rules, r = t.items.find((t) => t.id === e), i = r && t.crossing_arm_pairs.find((e) => e.items.includes(r.id)), a = r ? `Станция ${U(r.station_mm)} мм вдоль ${r.along_axis.toUpperCase()}. ${r.fits_body ? "Прямые участки помещаются в бетоне." : "Прямые участки выходят за бетон."} Пересечений с полевой сеткой на ярус — ${r.field_hits_per_mesh.length}. ${i ? "Плечи пересекаются с соседним хомутом." : ""}` : `Номинальный осевой габарит ${U(n.width_mm)} × ${U(n.height_mm)} мм. Три прямых участка суммарной длиной ${U(n.straight_leg_length_mm)} мм.`;
		return B("inspector").innerHTML = `<div class="eyebrow">Пм 1 · КЖ-7 / КЖ-8</div><h3>${r ? "Хомут Пм 1 · позиция 4" : V(Y[e][0])}</h3>
    <span class="status amber">Примерка</span><p>${a}</p><button data-slab-hoops>Хомуты плиты</button>`, !0;
	}
	if (e.startsWith("pm1-chair-") || [
		"slabChairAxis",
		"slabChairSurface",
		"slabChairRejected"
	].includes(e)) {
		let t = A().chair_fit, n = Pr(), r = t.sites.find((t) => t.id === e), i = r ? "Фиксатор Пм 1 · позиция 3" : Y[e][0], a = r ? `X ${U(r.centre_mm[0])} мм, Y ${U(r.centre_mm[1])} мм. Мостик вдоль ${r.bridge_axis.toUpperCase()}. ` : "", o = n.id === "axis" ? "Ножки и мостик касаются сеток." : "При опирании нижних ножек избыток высоты 12 мм.";
		return B("inspector").innerHTML = `<div class="eyebrow">Пм 1 · КЖ-7 / КЖ-8</div><h3>${V(i)}</h3>
   <span class="status amber">Примерка</span><p>${a}${V(n.label)}. ${o}</p>
   <button data-slab-chairs>Размеры и количество</button>`, !0;
	}
	if (e === "slabTrimPlan") return B("inspector").innerHTML = "<div class=\"eyebrow\">Пм 1 · КЖ-7</div><h3>Группы обрамления по плану</h3>\n   <p>Отмечены участки граней проёма с читаемыми группами. Длины и выпуски стержней определяются при деталировке.</p>\n   <button data-slab-trim>Обрамление проёмов</button>", !0;
	if (Cr.includes(e) || e.startsWith("trim-")) {
		let t = A().opening_trim, n = t.axes.find((t) => t.id === e), r = t.between_openings, i = n ? `Ось ${n.axis.toUpperCase()}, поперечная координата ${U(n.station_mm)} мм. Длина ${U(n.end_mm - n.start_mm)} мм. ${n.full_with_nominal_cover ? "Ось целиком помещается с принятым отступом." : "Часть оси выходит из бетона или зоны защитного отступа."} Параллельных пересечений с полевой сеткой на ярус — ${n.field_conflicts.length}.` : `Между лестницей и ВК-2 ${U(r.width_mm)} мм. При отступе 50 мм ближайшая типовая ось выходит за дальнюю грань на ${U(r.closest_axis_past_far_side_mm)} мм.`;
		return B("inspector").innerHTML = `<div class="eyebrow">Пм 1 · КЖ-7 / КЖ-8</div><h3>${n ? "Пробная ось обрамления" : V(Y[e][0])}</h3>
   <span class="status amber">Типовая деталь</span><p>${i}</p><button data-slab-trim>Обрамление проёмов</button>`, !0;
	}
	if (Or.includes(e)) {
		let { nearest: e, intersections: t } = Rr(), [n, r, i] = e.nearest_axis_points_mm[1];
		return B("inspector").innerHTML = `<div class="eyebrow">КЖ-9 / КЖ-15</div><h3>Арматура Лм 1 и Мп 1</h3>
   <p>Поз. ${e.stair.position} Лм 1 и поз. ${e.belt.position} Мп 1. Минимальный просвет ${U(e.clearance_mm, 2)} мм. Пересечений ${U(t.length)}.</p>
   <p>Ближайшая точка на оси стержня пояса X = ${U(n, 1)} мм, Y = ${U(r, 1)} мм, Z = ${U(i, 1)} мм.</p>
   <div class="buttons-row"><button data-stair-head>Верхнее примыкание</button><button data-close-stair-head-steel>Вернуться к перекрытию</button></div>`, !0;
	}
	if (Dr.includes(e)) {
		let t = Ir().upper_joint;
		return B("inspector").innerHTML = `<h3>${V(Y[e][0])}</h3><span class="status amber">Геометрия</span>
   <p>Торцевой зазор ${U(t.end_gap_mm)} мм. Торцевое касание ${U(t.end_contact.area_m2, 4)} м². Северное касание ${U(t.north_contact.area_m2, 4)} м².</p>
   <button data-stair-head>Верхнее примыкание</button>`, !0;
	}
	if (Er.includes(e) || e.startsWith("lm1-")) {
		let t = Mr(), n = t.starter, r = I.stairs.reinforcement, i = (J === "house" || k.starterOffset) && n.offset_trial, a = i || n, o = a.anchors.find((t) => t.id === e), s = [
			...a.cage_bars,
			...t.field_bars,
			...t.transverse_fit.bars
		].find((t) => t.id === e), c = t.step_bar_sketches.find((t) => t.id === e), l = o && (o.conflicts.length ? `Пересечение с ${V(o.conflicts.join(", "))}.` : `Просвет до сетки ${U(o.gap_to_foundation_rebar_mm, 1)} мм.`), u = o ? `<p>X ${U(o.axis_xy_mm[0])} мм, Y ${U(o.axis_xy_mm[1])} мм. ${l}</p>` : s ? `<p>Длина сегмента ${U(Math.hypot(...s.a_mm.map((e, t) => e - s.b_mm[t])), 3)} мм.</p>${s.position === 6 ? `<p>Ступень ${s.step}. Касаний позиции 4 — ${s.tangencies_pos4.length}. Просвет до ближайшего показанного плеча позиции 5 — ${U(s.nearest_pos5_gap_mm, 2)} мм.</p>` : ""}` : c ? `<p>Ступень ${c.step} · ${c.flight_id === "lower" ? "нижний марш" : "верхний марш"}.</p>` : "", d = o ? "Выпуск Ø" + U(r.diameter_mm) : s ? "Стержень поз. " + s.position : c ? "Плечи поз. 5" : Y[e][0], f = e === "stairStepSketch" || c ? r.step_bar_detail.note_ru : e === "stairTransverseSteel" || s?.position === 6 ? r.transverse_bar_detail.note_ru : e === "stairFieldSteel" || s?.position === 4 ? r.field_note_ru : e === "stairStarterCage" || s ? r.cage_note_ru : i ? `${i.anchors.length} выпусков. Минимальный просвет до сетки Фм 1 ${U(i.min_steel_gap_mm)} мм.` : `${n.anchors.length} выпусков, ${n.conflicting_anchors} пересечений с сеткой Фм 1.`;
		return B("inspector").innerHTML = `<div class="eyebrow">Лм 1 · КЖ-15</div><h3>${V(d)}</h3>
   <span class="status amber">Примерка</span>${u}
   <p>${V(f)}</p>
   <div class="buttons-row"><button data-stair-reinforcement>Ведомость Лм 1</button><button data-stair-starter-focus>Нижний узел в 3D</button>${i ? "<button data-stair-starter-symmetric>Симметричная раскладка · сравнить</button>" : ""}<button data-stair-field-focus>Марши в 3D</button><button data-stair-transverse-focus>Поперечные стержни в 3D</button></div>`, !0;
	}
	if (Tr.includes(e)) {
		let t = I.floor1.belt1.reinforcement, n = t.vertical_detail, r = e === "belt1Vertical" ? n.note_ru + " До граней бетона по " + U(n.end_gap_mm) + " мм." : t.note_ru;
		return B("inspector").innerHTML = `<div class="eyebrow">Мп 1 · КЖ-9</div><h3>${V(Y[e][0])}</h3><span class="status amber">Примерка</span>
   <p>${V(r)} ${V(t.open_ru)}</p>
   <div class="buttons-row"><button data-intermediate-materials>Ведомость Пм 1 и Мп 1</button>${G("house_2", 14, "КЖ-9 · пояс")}</div>`, !0;
	}
	let t = Sr.indexOf(e);
	if (t >= 0) {
		let n = A(), r = n.field_mesh[t], i = I.slab2.field_mesh_rules;
		return B("inspector").innerHTML = `<div class="eyebrow">Пм 1 · КЖ-7 / КЖ-8</div><h3>${V(Y[e][0])}</h3><span class="status amber">Примерка</span>
   <p>${V(n.label)}. Ø${r.diameter_mm} ${V(r.grade)}, шаг ${i.pitch_mm} мм. ${r.segment_count} сегмента, ${U(r.geometric_length_m, 3)} м.</p>
   <p>${i.parameters_ru.map(V).join(" ")}</p>
   <div class="buttons-row"><button data-intermediate-materials>Ведомость Пм 1 и Мп 1</button>${G("house_2", 12, "КЖ-7 · сечения")}</div>`, !0;
	}
	if (["stairGuards", "stairHandrail"].includes(e) || e.startsWith("stair-guard:")) {
		let t = Br().runs.find((t) => "stair-guard:" + t.id === e);
		return B("inspector").innerHTML = `<div class="eyebrow">Лм 1 · АР-4 / АР-6 / АР-10</div><h3>${t ? Ji[t.id] : "Ограждение лестницы и проёма"}</h3>
   <p>${V(I.stairs.guard_layout.note)}</p><button data-stair-guards>Обмер и источники</button>`, !0;
	}
	if (![
		"slab2",
		"stairsLower",
		"stairsUpper",
		"stairLanding",
		"stairBrick",
		"stairFinish",
		"stairChecks",
		...kr
	].includes(e) && !e.startsWith("stair:")) return !1;
	let n = Mr(), r = A(), i = "Лестница и отверстие", a = "Размерные варианты КЖ-7/15, исходные цепи и ведомости сохранены.", o = [];
	if (e.startsWith("stair:")) {
		let [, t, r] = e.split(":"), s = n.flights.find((e) => e.id === t)?.steps.find((e) => e.step_index === +r);
		s && (i = (t === "lower" ? "Нижний" : "Верхний") + " марш · ступень " + r, a = `Бетонный верх ${U(s.bounds_mm[2])} мм. Проступь 300 мм. Ширина по бетону 1100 мм (КЖ-15), с наружными перилами 1150 мм (АР-4). Примыкание перекрытия см. на разрезе 1–1 АР-9. Верх с покрытием ${U(+s.bounds_mm[2] + jr())} мм.`, o = s.input_fact_ids);
	} else e === "slab2" ? (i = "Пм1 · контур и отверстия", a = `Площадь варианта ${U(r.net_area_m2, 6)} м², бетон ${U(r.flat_volume_m3, 6)} м³; ведомость120.3 м²/29.0 м³. Выбран ${r.label}.`, o = [
		"slab.Пм1.area.quantity",
		"slab.Пм1.concrete.quantity",
		"slab.Пм1.plan.edge_offset",
		"slab.Пм1.section.thickness"
	]) : e === "stairBrick" ? (i = "Кирпичные простенки", a = "Толщина 250 мм по плану. Сопряжение с поперечной стеной теплогенераторной открыто. КЖ-15 указывает 1,4 м³ кирпича.", o = ["stairs.Лм1.plan.brick_pier_thickness", "stairs.Лм1.brick.quantity"]) : e === "stairLanding" || kr.includes(e) ? (i = e === "stairLandingConflict" ? "Общий габарит простенков и поперечной стены" : "Промежуточная площадка Лм 1", a = "Верх +1,630 м по КЖ-15. Толщина 180 мм и низ +1,450 м по АР-9. Площади контакта и общий габарит кладки показаны в примере опирания.", o = [
		"stairs.Лм1.plan.landing_top",
		"stairs.Лм1.section_1_1.landing_thickness",
		"stairs.Лм1.section_1_1.cross_wall_thickness"
	]) : e === "stairFinish" ? (i = "Керамогранит Лм 1", a = `В показанном варианте толщина ${U(jr())} мм, площадь облицовки ступеней и площадки с подступенками ${U(n.horizontal_finish.tiled_total_m2, 4)} м². ${I.stairs.finish_rules.note}`, o = I.stairs.finish_rules.input_fact_ids) : (i = e === "stairsLower" ? "Нижний марш" : e === "stairsUpper" ? "Верхний марш" : "Расхождения и контрольные линии", a = "9 проступей по 300 мм, подступенки 165 мм, нормальная толщина 160 мм по рисунку. По КЖ-15 окончания маршей отстоят от оси 3 на 480 и 520 мм. Концевые контакты и арматура требуют уточнения.", o = [
		"stairs.Лм1.section.tread",
		"stairs.Лм1.section.riser",
		"stairs.Лм1.section.waist_thickness"
	]);
	return B("inspector").innerHTML = `<div class="eyebrow">КЖ-7 / КЖ-15</div><h3>${V(i)}</h3><span class="status amber">Вариант</span><p>${V(a)}</p><p class="check-bad">Геометрические количества не заменяют исходные ведомости.</p>${o.map((e) => W(e, R.get(e)?.label)).join("<br>")}<div class="buttons-row"><button data-stair-slab>Отметки и листы ↗</button>${kr.includes(e) || ["stairLanding", "stairBrick"].includes(e) ? "<button data-stair-landing>Опоры площадки</button>" : ""}${e === "stairFinish" ? "<button data-stair-finish-reset>Вернуться к сборке</button>" : ""}${G("house_2", 20, "Лестница · КЖ-15")}${G("house_2", 12, "Перекрытие · КЖ-7")}</div>`, !0;
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-stair-slab]") && Zi(), e.target.closest("[data-stair-finish-focus]") && qi(), e.target.closest("[data-stair-finish-reset]") && Z("stairs"), e.target.closest("[data-stair-guards]") && Xi(), e.target.closest("[data-stair-guard-focus]") && Yi();
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-intermediate-materials]") && Si();
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-slab-splices]") && Kr();
	let t = e.target.closest("[data-slab-splice-focus]");
	t && Gr(+t.dataset.slabSpliceFocus);
	let n = e.target.closest("[data-slab-splice-refit]");
	n && qr(+n.dataset.slabSpliceRefit || 6e3, n.dataset.slabRefitMode);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-slab-hoops]") && Zr();
	let t = e.target.closest("[data-hoop-phase]");
	t && Qr(+t.dataset.hoopPhase || 6e3, t.dataset.hoopPhaseMode);
	let n = e.target.closest("[data-slab-hoop-focus]");
	n && Xr(n.dataset.slabHoopFocus);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-slab-chairs]") && ri();
	let t = e.target.closest("[data-chair-seat]");
	t && ai(+t.dataset.chairSeat || 6e3, t.dataset.chairSeatMode);
	let n = e.target.closest("[data-slab-chair-focus]");
	n && ni(n.dataset.slabChairFocus);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-slab-trim]") && li();
	let t = e.target.closest("[data-slab-trim-fit]");
	t && pi(t.dataset.slabTrimFit || "field");
	let n = e.target.closest("[data-trim-levels]");
	n && hi(+n.dataset.trimLevels || 6e3, n.dataset.trimLevelMode, n.dataset.trimLevelSite);
	let r = e.target.closest("[data-slab-trim-focus]");
	r && ci(r.dataset.slabTrimFocus);
	let i = e.target.closest("[data-slab-plan-focus]");
	i && ci(i.dataset.slabPlanFocus, !0), e.target.closest("[data-slab-shafts]") && vi();
	let a = e.target.closest("[data-slab-shaft-focus]");
	a && yi(a.dataset.slabShaftFocus, a.dataset.slabVariantId);
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-stair-reinforcement]") && Wi();
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-stair-landing]") && ji(), e.target.closest("[data-stair-landing-focus]") && Ai(), e.target.closest("[data-stair-landing-masonry]") && Mi(), e.target.closest("[data-stair-head]") && Fi(), e.target.closest("[data-stair-head-focus]") && Ni(), e.target.closest("[data-stair-head-projection]") && Ri(), e.target.closest("[data-stair-head-route]") && Ri(!0), e.target.closest("[data-stair-end-details]") && Ii();
	let t = e.target.closest("[data-stair-end-view]");
	t && Li(t.dataset.stairEndView);
	let n = e.target.closest("[data-stair-head-steel]");
	n && Pi(n.dataset.stairHeadSteel), e.target.closest("[data-close-stair-head-steel]") && (Lr = !1, Z("stairs"));
}), document.addEventListener("click", (e) => {
	e.target.closest("[data-stair-foot]") && Bi();
	let t = e.target.closest("[data-stair-foot-focus]");
	t && Vi(t.dataset.stairFootFocus), e.target.closest("[data-stair-soffit]") && Hi();
	let n = e.target.closest("[data-stair-soffit-view]");
	n && Ui(n.dataset.stairSoffitView), e.target.closest("[data-stair-starter-focus]") && zi(), e.target.closest("[data-stair-starter-symmetric]") && zi("stairStarterBars", !1), e.target.closest("[data-stair-field-focus]") && zi("stairFieldSteel"), e.target.closest("[data-stair-transverse-focus]") && zi("stairTransverseSteel");
});
var j = {
	family: "all",
	selected: null,
	selectedPly: null,
	counter: !1,
	battens: !1,
	coverHidden: !1,
	showFrame: !0,
	showWalls: !1,
	dimensions: !1,
	style: "solid",
	advanced: !1
}, $i = [
	"roof",
	"roofCheeks",
	"roofReturns",
	"atticLining",
	"entryValley"
], ea = [
	"rafters",
	"diagonals",
	"purlins",
	"posts",
	"mauerlat",
	"roof-cleats",
	"ties",
	"tie-shims",
	"ridge-plates",
	"beds",
	"window-headers",
	"counter",
	"battens",
	"eave-rails",
	"eave-connectors"
].map((e) => "frame-" + e), ta = [
	"house",
	"frame",
	"roof"
];
function na() {
	let e = B("roof-cover-toggle");
	e.hidden = !ta.includes(J), af(e, j.coverHidden ? "roof-off" : "roof", j.coverHidden ? "Показать покрытие крыши" : "Скрыть покрытие крыши"), e.setAttribute("aria-pressed", String(j.coverHidden));
	let t = B("frame-cover");
	t && (t.checked = !j.coverHidden);
}
function ra(e) {
	if (!ta.includes(J)) return;
	let t = J !== "frame";
	if (J === "house" && !e.framePending && e.frameWallClipped !== Za() && io(e), j.coverHidden) {
		e.roofCoverVisibility ??= new Map([...$i, ...t ? ea : []].map((t) => [t, e.layers.get(t)?.visible]));
		for (let t of $i) {
			let n = e.layers.get(t);
			n && (n.visible = !1);
		}
		if (t) for (let t of ea) e.layers.get(t).visible = !0;
	} else if (e.roofCoverVisibility) {
		for (let [t, n] of e.roofCoverVisibility) e.layers.has(t) && (e.layers.get(t).visible = n ?? !1);
		e.roofCoverVisibility = null;
	}
	if (na(), Q(), e.request(), t && j.coverHidden) return ro(e);
}
var ia = {
	rafters: {
		label: "Стропила · поз.1",
		color: [
			.69,
			.53,
			.36
		]
	},
	diagonals: {
		label: "Диагонали · поз.2–6",
		color: [
			.59,
			.43,
			.28
		]
	},
	purlins: {
		label: "Прогоны и опорные бруски",
		color: [
			.63,
			.48,
			.32
		]
	},
	posts: {
		label: "Стойки",
		color: [
			.64,
			.61,
			.43
		]
	},
	mauerlat: {
		label: "Мауэрлат · схема21",
		color: [
			.64,
			.49,
			.34
		]
	},
	ties: {
		label: "Затяжки · сценарий мест",
		color: [
			.72,
			.56,
			.37
		]
	},
	"tie-shims": {
		label: "Прокладки затяжек",
		color: [
			.45,
			.51,
			.55
		]
	},
	beds: {
		label: "Лежни",
		color: [
			.6,
			.55,
			.34
		]
	},
	counter: {
		label: "Контробрешётка · схема",
		color: [
			.74,
			.65,
			.43
		]
	},
	battens: {
		label: "Обрешётка · условный шаг300",
		color: [
			.72,
			.72,
			.53
		]
	},
	"window-headers": {
		label: "Обрамления окон",
		color: [
			.69,
			.52,
			.34
		]
	}
}, aa = {
	matte: "Матовый",
	solid: "Материалы",
	random: "Разноцветный",
	wire: "Каркасный"
};
ia["roof-cleats"] = {
	label: "Опорные бруски",
	color: [
		.67,
		.54,
		.38
	]
}, ia["ridge-plates"] = {
	label: "Стальные накладки",
	color: ia["tie-shims"].color
}, ia["eave-rails"] = {
	label: "Карнизные балки",
	color: ia["roof-cleats"].color
}, ia["eave-connectors"] = {
	label: "Стальной крепёж крыши",
	color: [
		.48,
		.55,
		.58
	]
};
var oa = [
	[
		.45,
		.67,
		.57
	],
	[
		.74,
		.51,
		.36
	],
	[
		.47,
		.64,
		.78
	],
	[
		.68,
		.54,
		.73
	],
	[
		.78,
		.64,
		.39
	],
	[
		.52,
		.7,
		.73
	],
	[
		.79,
		.52,
		.5
	],
	[
		.49,
		.62,
		.44
	],
	[
		.64,
		.64,
		.79
	]
];
function sa(e) {
	let t = 2166136261;
	for (let n of e) t = Math.imul(t ^ n.charCodeAt(0), 16777619);
	return oa[(t >>> 0) % oa.length];
}
function ca(e, t, n = !1) {
	e.renderColor = n ? null : t === "matte" ? [
		.78,
		.79,
		.76
	] : t === "wire" ? [
		.29,
		.43,
		.37
	] : null, e.showFaces = t !== "wire", e.showEdges = t !== "solid", e.edgeAlpha = t === "matte" ? .35 : t === "wire" ? .9 : .45, e.useTint = !n && t === "random";
}
function la() {
	let e = j.style;
	for (let t of Object.keys(ia)) ca(q.layers.get("frame-" + t), e);
	for (let t of document.querySelectorAll("[data-frame-style]")) t.setAttribute("aria-pressed", String(t.dataset.frameStyle === e));
	q.request();
}
function ua() {
	let e = I.roof_frame;
	if (!e) return [];
	let t = e.members;
	return e.window17_rafter ? [...t, e.window17_rafter] : t;
}
var da = () => [...ua(), ...q?.frameWindowScenario || []], fa = (e) => da().find((t) => t.id === e), pa = (e, t) => t === null ? e : `${e}@${t + 1}`;
function ma(e) {
	if (e.id === "rafter-ok11-head" || e.end_batten_seat || e.deck_edge_support) return e.label;
	if (e.diagonal_cleat) return e.label + " · стропило " + e.diagonal_cleat.rafter_id.split("-").at(-1);
	if (e.vk2_edge_support) return (e.family === "rafters" ? "Крайнее стропило" : "Контрбрусок") + " · проходка ВК‑2";
	if (e.family === "counter") return `Контрбрусок № ${e.id.split("-").at(-1)}`;
	if (e.family === "battens") return `Обрешётка · фрагмент № ${e.id.split("-").at(-1)}`;
	let t = {
		main: "основная крыша",
		garage: "гараж",
		bay: "восточный выступ",
		dormer_n: "северное слуховое окно",
		dormer_s: "слуховое окно над входом"
	};
	if (e.facet_id) {
		let n = e.facet_id.lastIndexOf("_");
		return `Стропило № ${e.id.split("-").at(-1)} · ${t[e.facet_id.slice(0, n)]}, ${e.facet_id.slice(n + 1)}`;
	}
	if (e.family === "ties") return `Затяжка · пара ${+e.id.split("-")[1] + 1}, доска ${e.id.includes("--") ? 1 : 2}`;
	if (e.family === "window-headers") return `${e.label} · деталь ${+e.id.split(":").at(-1) + 1}`;
	if ([
		"diagonals",
		"posts",
		"beds"
	].includes(e.family)) {
		let t = e.id.match(/-(\d+)$/);
		if (t) return `${e.label} · ${t[1]}`;
	}
	return e.label;
}
function ha(e) {
	let t = ya(e);
	return j.selectedPly === null ? t : t.slice(j.selectedPly, j.selectedPly + 1);
}
var ga = (e) => I.roof_frame?.counter_batten_cuts?.rows[e.id], _a = (e, t) => (ga(e) ? "отрезок " : "брус ") + (t + 1);
function va(e) {
	let t = [], n = e.plies || 1;
	for (let r = 0; r < n; r++) {
		let n = [...e.a_mm], i = [...e.b_mm];
		n[2] += r * e.height_mm, i[2] += r * e.height_mm, t.push({
			id: e.id + "-piece" + (r + 1),
			assembly_id: e.id,
			a_mm: n,
			b_mm: i,
			width_mm: e.width_mm,
			height_mm: e.height_mm,
			width_axis: e.width_axis || null
		});
	}
	return t;
}
function ya(e) {
	let t = ga(e);
	if (!t) return va(e);
	let { axis: n, ranges_mm: r, fixing_stations_mm: i } = t, a = No(n, e.a_mm), o = Mo(e.b_mm, e.a_mm), s = No(n, o);
	if (Math.abs(s) < 1e-8) throw Error("Поперечная плоскость не пересекает ось " + e.id);
	let c = (t) => e.a_mm.map((e, n) => e + o[n] * (t - a) / s);
	return r.map(([t, n], r) => ({
		id: e.id + "-piece" + (r + 1),
		assembly_id: e.id,
		a_mm: c(t),
		b_mm: c(n),
		width_mm: e.width_mm,
		height_mm: e.height_mm,
		width_axis: e.width_axis || null,
		station_range_mm: [t, n],
		fixing_offsets_mm: i?.[r]?.map((e) => e - t)
	}));
}
var ba = /* @__PURE__ */ new Map();
function xa(e) {
	let t = e.b_mm.map((t, n) => t - e.a_mm[n]), n = Math.hypot(...t);
	if (n < 1e-6) return [];
	for (let e = 0; e < 3; e++) t[e] /= n;
	let r = e.width_axis || (Math.abs(t[2]) < .95 ? [
		-t[1],
		t[0],
		0
	] : [
		1,
		0,
		0
	]);
	return r = r.map((e) => e / Math.hypot(...r)), [
		t,
		r,
		[
			t[1] * r[2] - t[2] * r[1],
			t[2] * r[0] - t[0] * r[2],
			t[0] * r[1] - t[1] * r[0]
		]
	];
}
function Sa(e) {
	let t = xa(e);
	if (!t.length) return [];
	let [, n, r] = t, i = [];
	for (let t of [e.a_mm, e.b_mm]) for (let [a, o] of [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	]) i.push(t.map((t, i) => t + n[i] * a * e.width_mm / 2 + r[i] * o * e.height_mm / 2));
	return [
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
	].map((e) => e.map((e) => i[e]));
}
function Ca(e, t = 0) {
	let n = (e, t) => e.reduce((e, n, r) => e + n * t[r], 0), r = [
		-e.cell.plane[0],
		-e.cell.plane[1],
		1
	], i = r.map((e) => e / Math.hypot(...r)), a = [];
	for (let [r, i] of [[e.u, e.width / 2 + 17.5], [e.v, e.height / 2 + 17.5 + t]]) a.push([...r, i - n(r, e.centre)]), a.push([...r.map((e) => -e), i + n(r, e.centre)]);
	return a.push([...i, 400 - n(i, e.centre)]), a.push([...i.map((e) => -e), 50 + n(i, e.centre)]), a;
}
function wa(e, t) {
	let n = e, r = [];
	for (let e of t) {
		if (!n.length) break;
		let t = ef(n, e.map((e) => -e));
		t.length && r.push(t), n = ef(n, e);
	}
	return r;
}
function Ta(e, t) {
	return Uo(Io("", "", e), t)?.volume_mm3 ? wa(e, t.sides.map((e) => e.plane)) : [e];
}
function Ea(e) {
	if (e.family !== "rafters") return [];
	let t = [];
	for (let n of I.roof_frame.members) {
		if (n.family !== "diagonals") continue;
		let r = n.valley_facets || n.hip_facets || n.rafter_end_facets;
		if (r && !r.includes(e.facet_id)) continue;
		let [i, a] = n.a_mm, o = n.b_mm[0] - i, s = n.b_mm[1] - a, c = Math.hypot(o, s), l = -s / c, u = o / c, d = ([e, t]) => l * (e - i) + u * (t - a), f = r ? n.width_mm / 2 : .01;
		for (let [r, p] of [[e.a_mm, e.b_mm], [e.b_mm, e.a_mm]]) {
			if (Math.abs(d(r)) > f || Math.abs(d(p)) < n.width_mm / 2) continue;
			let m = ((r[0] - i) * o + (r[1] - a) * s) / c;
			if (m <= 0 || m > c + 1e-6) continue;
			let h = n.a_mm[2] + (n.b_mm[2] - n.a_mm[2]) * m / c;
			if (Math.abs(r[2] - h) >= (n.height_mm + e.height_mm) / 2) continue;
			let g = Math.sign(d(p)), _ = e.diagonal_end_clearance_mm?.[n.id] ?? 0;
			t.push({
				diagonalId: n.id,
				plane: [
					g * l,
					g * u,
					0,
					-g * (l * i + u * a) - n.width_mm / 2 - _
				]
			});
		}
	}
	return t;
}
function Da(e, t) {
	if (!t.length) return Sa(e);
	let [n, r, i] = xa(e), a = { ...e };
	return t.map(({ end: t, axis: o, coordinate_mm: s }) => {
		let c = t === "a_mm" ? -1 : 1, l = (Math.abs(r[o]) * e.width_mm + Math.abs(i[o]) * e.height_mm) / (2 * Math.abs(n[o]));
		return a[t] = e[t].map((e, t) => e + n[t] * c * l), Ma(o, s, -Math.sign(n[o] * c));
	}).reduce((e, t) => ef(e, t), Sa(a));
}
var Oa = {
	"roof.points.main_ridge_s": "purlin-7",
	"roof.points.garage_ridge_front": "purlin-8",
	"roof.points.dormer_s_ridge_front": "purlin-9",
	"roof.points.bay_ridge_left": "purlin-10",
	"roof.points.dormer_n_ridge_front": "purlin-11"
};
function ka(e) {
	return e.family === "rafters" && e.ridge_cut ? fa(Oa[e.ridge_cut.input_geometry_ids[0]]) : null;
}
function Aa(e, t) {
	let n = ka(e) || (e.crossing_purlin_id ? fa(e.crossing_purlin_id) : null);
	if (!n) return [];
	let r = e.ridge_cut?.axis ?? e.grid_axis, i = n.a_mm[r], a = t.a_mm[1 - r], [o, , s] = xa(t), c = o[2] / o[r], l = (e) => t.a_mm[2] + c * (e - t.a_mm[r]) - t.height_mm / (2 * s[2]), u = c > 0 ? 0 : 3, d = [];
	for (let e of ya(n)) {
		let o = e.a_mm[2] + e.height_mm / 2;
		if (!(o >= l(i) || a + t.width_mm / 2 <= Math.min(e.a_mm[1 - r], e.b_mm[1 - r]) || a - t.width_mm / 2 >= Math.max(e.a_mm[1 - r], e.b_mm[1 - r]))) for (let i of Na(n).filter((t) => t.axis_piece_id === e.id)) {
			let a = Io(e.id, n.family, i.faces), c = l(a.bounds[r + u]);
			if (c >= o || c <= o - e.height_mm || o >= c + t.height_mm / s[2]) continue;
			let f = a.sides.find(({ plane: e }) => Math.abs(e[2] + 1) < 1e-9 && Math.abs(e[3] - o) < 1e-6);
			f && d.push({
				solid: a,
				cap: f
			});
		}
	}
	return d;
}
function ja(e, { solid: t, cap: n }) {
	let r = Io("", "rafters", e);
	return !Uo(r, t)?.volume_mm3 || zo(r.sides.reduce((e, { plane: t }) => Vo(e, t), n.face), [
		0,
		0,
		1
	]) <= jo ? [e] : wa(e, [n.plane, ...t.sides.filter((e) => e !== n).map((e) => e.plane)]);
}
function Ma(e, t, n) {
	let r = [
		0,
		0,
		0,
		-n * t
	];
	return r[e] = n, r;
}
function Na(e, { uncutSeat: t = !1 } = {}) {
	if (e.status === "support_line_diagram_not_wall_top_profile" || e.family === "eave-connectors") return [];
	let n = t ? e.id + "-uncut-seat" : e.id;
	if (ba.has(n)) return ba.get(n);
	if (e.family === "dormer-transfer") {
		let t = Ro(e).map(({ id: t, faces: n }) => ({
			assembly_id: e.id,
			axis_piece_id: t,
			roof_cell_id: null,
			faces: n,
			status: e.status
		}));
		return ba.set(n, t), t;
	}
	if (e.fitted_envelope_faces_mm && !e.source_length_open_joint) {
		let t = e.fitted_envelope_faces_mm.map((t) => ({
			assembly_id: e.id,
			axis_piece_id: e.id + "-piece1",
			roof_cell_id: null,
			faces: t,
			status: e.status
		}));
		return ba.set(n, t), t;
	}
	if (e.eave_beam_faces_mm) {
		let t = e.eave_beam_faces_mm.map((t) => ({
			assembly_id: e.id,
			axis_piece_id: e.id + "-piece1",
			roof_cell_id: null,
			faces: t
		}));
		return ba.set(n, t), t;
	}
	let r = e.end_batten_seat ?? e.deck_edge_support;
	if (r) {
		let t = va(e)[0].id, i = (r.faces_by_fragment_mm ?? [r.faces_mm]).map((n) => ({
			assembly_id: e.id,
			axis_piece_id: t,
			roof_cell_id: r.roof_cell_id ?? null,
			faces: n,
			status: e.status
		}));
		return ba.set(n, i), i;
	}
	if (e.shim_fit || e.ridge_plate_fit || e.ridge_bearing_shim || e.post_base_plate || e.eave_cleat || e.diagonal_cleat || e.ridge_bearing_cap) {
		let [t] = ya(e), r = Sa(t), i = r;
		if (e.eave_cleat && (i = ef(r, [
			0,
			0,
			1,
			-e.eave_cleat.bearing_top_mm
		])), e.diagonal_cleat) {
			let [t, n, a] = e.diagonal_cleat.top_plane;
			i = ef(r, [
				t,
				n,
				-1,
				a
			]);
		}
		if (e.ridge_bearing_cap) {
			let { cap_planes_mm: r, axial_contact: a } = e.ridge_bearing_cap;
			if (i = r.reduce((e, [t, n, r]) => ef(e, [
				t,
				n,
				-1,
				r
			]), i), a) {
				let { y_mm: r, side_sign: o, relief_mm: s, bounds_xz_mm: [c, l, u, d] } = a, f = [ef(i, Ma(1, r + o * s, o)), [
					Ma(1, r + o * s, -o),
					Ma(0, c, 1),
					Ma(0, u, -1),
					Ma(2, l, 1),
					Ma(2, d, -1)
				].reduce((e, t) => ef(e, t), i)].map((n) => ({
					assembly_id: e.id,
					axis_piece_id: t.id,
					roof_cell_id: null,
					faces: n,
					status: e.status
				}));
				return ba.set(n, f), f;
			}
		}
		let a = [{
			assembly_id: e.id,
			axis_piece_id: t.id,
			roof_cell_id: null,
			faces: i,
			status: e.status
		}];
		return ba.set(n, a), a;
	}
	let i = [], a = Ea(e), o = e.family === "battens" || e.family === "counter", s = e.garage_ridge_seat, c = e.stock_span_mm ?? s?.stock_span_mm, l = [...e.plate_seats || []];
	s && l.push(s);
	let u = e.eave_cut ? I.roof_frame.members.filter((t) => t.valley_facets?.includes(e.facet_id) && !a.some((e) => e.diagonalId === t.id)).flatMap((e) => Na(e).map((t) => Io(t.axis_piece_id, e.family, t.faces))) : [];
	if (e.valley_support) {
		let t = fa(e.valley_support.diagonal_id);
		u.push(...Na(t).map((e) => Io(e.axis_piece_id, t.family, e.faces)));
	}
	let d = I.roof_geometry.cells, f = o ? d.find((t) => "roof.cells." + t.id === e.input_geometry_ids[0]) : null;
	for (let n of va(e)) {
		if (e.family === "beds") {
			i.push({
				assembly_id: e.id,
				axis_piece_id: n.id,
				roof_cell_id: null,
				faces: Sa(n),
				status: "slab_bearing_bed"
			});
			continue;
		}
		let r = Aa(e, n), s = e.purlin_end_cuts || [], p = [
			e.ridge_cut || e.valley_foot_cut || s.find((e) => e.purlin_id === "purlin-7"),
			e.eave_cut,
			...s.filter((e) => e.plumb)
		].filter(Boolean), m = a.reduce((e, t) => ef(e, t.plane), Da(n, p));
		for (let e of s) {
			if (!p.includes(e)) {
				let t = n[e.end === "a_mm" ? "b_mm" : "a_mm"][e.axis];
				m = ef(m, Ma(e.axis, e.coordinate_mm, Math.sign(t - e.coordinate_mm)));
			}
			m = ef(m, Ma(e.split_axis, e.split_coordinate_mm, e.split_side));
		}
		if (c) {
			let [e] = xa(n), t = No(e, n.a_mm), [r, i] = c;
			m = ef(m, [...e, -t - r]), m = ef(m, [...e.map((e) => -e), t + i]);
		}
		if (e.bearing_fit && !e.source_length_open_joint) {
			let { bottom_mm: t, top_mm: n } = e.bearing_fit;
			m = ef(ef(m, [
				0,
				0,
				1,
				-t
			]), [
				0,
				0,
				-1,
				n
			]);
		}
		if (e.diagonal_post_head) {
			let [t, n, r] = e.diagonal_post_head.plane;
			m = ef(m, [
				t,
				n,
				-1,
				r
			]);
		}
		if (e.bearing_block) {
			let [t, n, r] = e.bearing_block.top_plane;
			m = ef(m, [
				t,
				n,
				-1,
				r
			]);
		}
		if (e.purlin_side_cut) {
			let { axis: t, side: n, coordinate_mm: r } = e.purlin_side_cut;
			m = ef(m, Ma(t, r, n));
		}
		if (e.vk1_end_cut_mm !== void 0 && (m = ef(m, [
			0,
			1,
			0,
			-e.vk1_end_cut_mm
		])), e.eave_hanger_end_cut) {
			let { axis: t, station_mm: n, side: r, metal_allowance_mm: i } = e.eave_hanger_end_cut;
			m = ef(m, Ma(t, n + r * i, r));
		}
		if (e.hip_corner_fit) for (let { plane: [t, n, r] } of I.roof_geometry.source_facets.filter((t) => e.hip_facets.includes(t.id))) m = ef(m, [
			t,
			n,
			-1,
			r - Mt() * Math.hypot(t, n, 1)
		]);
		if (!m.length) continue;
		let h = m.flat(), g = [0, 1].map((e) => Math.min(...h.map((t) => t[e]))), _ = [0, 1].map((e) => Math.max(...h.map((t) => t[e])));
		for (let a of d) {
			if (f && a.plane.some((e, t) => Math.abs(e - f.plane[t]) > 1e-6) || [0, 1].some((e) => Math.min(...a.polygon_mm.map((t) => t[e])) > _[e] + .001 || Math.max(...a.polygon_mm.map((t) => t[e])) < g[e] - .001)) continue;
			let s = m, c = a.polygon_mm, d = c.reduce((e, t, n) => {
				let r = c[(n + 1) % c.length];
				return e + t[0] * r[1] - r[0] * t[1];
			}, 0) > 0 ? 1 : -1;
			for (let e = 0; e < c.length && s.length; e++) {
				let t = c[e], n = c[(e + 1) % c.length], r = n[0] - t[0], i = n[1] - t[1];
				s = ef(s, [
					-i * d,
					r * d,
					0,
					(i * t[0] - r * t[1]) * d
				]);
			}
			let p = e.family === "ties" || e.valley_packet_fit ? Mt() * Math.hypot(...a.plane.slice(0, 2), 1) : Fd(a.plane);
			if (s = ef(s, [
				a.plane[0],
				a.plane[1],
				-1,
				a.plane[2] - p
			]), !s.length) continue;
			let h = [s];
			for (let { rect_mm: [e, n, r, i], top_mm: a } of t ? [] : l) h = h.flatMap((t) => wa(t, [
				[
					1,
					0,
					0,
					-e
				],
				[
					-1,
					0,
					0,
					r
				],
				[
					0,
					1,
					0,
					-n
				],
				[
					0,
					-1,
					0,
					i
				],
				[
					0,
					0,
					-1,
					a
				]
			]));
			for (let t of fl()) {
				if (![
					"rafters",
					"counter",
					"battens"
				].includes(e.family)) continue;
				let n = h.flat(2);
				if (!n.length) break;
				if ([
					0,
					1,
					2
				].some((e) => Math.max(...n.map((t) => t[e])) < t.b[e] - 400 || Math.min(...n.map((t) => t[e])) > t.b[e + 3] + 400) || e.family === "rafters" && t.location.room_id !== "19") continue;
				let r = e.family === "rafters" ? H("timber.1.width") : 0;
				h = h.flatMap((e) => wa(e, Ca(t, r)));
			}
			for (let e of r) h = h.flatMap((t) => ja(t, e));
			for (let e of u) h = h.flatMap((t) => Ta(t, e));
			if (o) {
				for (let e of I.floor1.brick_envelopes) {
					let [, , t, , , n] = Md(e), [r, i, a, o] = I.roof_frame.shaft_clearances[e.id].keepout_bounds_mm;
					if (r >= _[0] || a <= g[0] || i >= _[1] || o <= g[1]) continue;
					let s = [
						[
							1,
							0,
							0,
							-r
						],
						[
							-1,
							0,
							0,
							a
						],
						[
							0,
							1,
							0,
							-i
						],
						[
							0,
							-1,
							0,
							o
						],
						[
							0,
							0,
							1,
							-t
						],
						[
							0,
							0,
							-1,
							n
						]
					];
					h = h.flatMap((e) => wa(e, s));
				}
				for (let e of Rd()) [0, 1].some((t) => e.bounds[t] >= _[t] || e.bounds[t + 3] <= g[t]) || (h = h.flatMap((t) => Ta(t, e)));
			}
			for (let t of h) i.push({
				assembly_id: e.id,
				axis_piece_id: n.id,
				roof_cell_id: a.id,
				faces: t,
				status: "display_clipped_to_roof_and_window_voids_not_stock_cut"
			});
		}
	}
	let p = ga(e);
	if (!p) return ba.set(n, i), i;
	let { axis: m } = p, h = m.map((e) => -e), g = ya(e), _ = i.flatMap((e) => {
		let t = e.faces.flat().map((e) => No(m, e)), n = Math.min(...t), r = Math.max(...t);
		return g.flatMap((t) => {
			let [i, a] = t.station_range_mm;
			if (r <= i + 1e-7 || n >= a - 1e-7) return [];
			let o = e.faces;
			if (n < i - 1e-7 && (o = ef(o, [...m, -i])), r > a + 1e-7 && (o = ef(o, [...h, a])), !o.length) return [];
			let s = p.garage_fit;
			if (t.id !== s?.piece_id) return [{
				...e,
				axis_piece_id: t.id,
				faces: o
			}];
			let [, , c] = xa(t), l = c.map((e) => -e), u = No(c, t.a_mm) - t.height_mm / 2, d = s.station_mm - s.span_mm / 2, f = s.station_mm + s.span_mm / 2, g = s.relief_depth_mm / s.ramp_mm, _ = m.map((e, t) => l[t] + g * e), v = m.map((e, t) => l[t] - g * e), y = [
				[...m, -d],
				[...h, f],
				[...l, u + s.relief_depth_mm],
				[..._, u - g * d],
				[...v, u + g * f]
			];
			return wa(o, y).map((n) => ({
				...e,
				axis_piece_id: t.id,
				faces: n
			}));
		});
	});
	return ba.set(n, _), _;
}
function Pa() {
	let e = Nt(), t = [...new Set(e.map(([e]) => e))].sort((e, t) => e - t), n = [];
	for (let r = 1; r < t.length; r++) {
		let i = t[r - 1], a = t[r], o = Kf(e, 0, (i + a) / 2);
		for (let e = 0; e < o.length; e += 2) {
			let t = o[e], r = o[e + 1];
			n.push([
				[i, t],
				[a, t],
				[a, r],
				[i, r]
			]);
		}
	}
	return n;
}
function Fa({ vertices_mm: e, triangles: t }) {
	return t.map((t) => t.map((t) => e[t]));
}
function Ia(e, t, n, r) {
	for (let i of Fa(n)) e.face(t, i, null, r);
	for (let r of n.outlines_mm) e.polyline(t, r);
}
var La = /* @__PURE__ */ new WeakMap();
function Ra(e, t) {
	if (La.has(e)) return La.get(e);
	let n = (e) => [0, 1].map((t) => Math.min(...e.map((e) => e[t]))).concat([0, 1].map((t) => Math.max(...e.map((e) => e[t])))), r = n(e.vertices_mm), i = (e, t) => [0, 1].every((n) => e[n] <= t[n + 2] && t[n] <= e[n + 2]), a = (e) => e.filter((e) => i(n(e), r)).map((e) => {
		let t = Math.sign(e.reduce((t, n, r) => {
			let i = e[(r + 1) % e.length];
			return t + n[0] * i[1] - i[0] * n[1];
		}, 0));
		return e.map(([n, r], i) => {
			let [a, o] = e[(i + 1) % e.length], s = a - n, c = o - r, l = Math.hypot(s, c);
			return l > 1e-6 ? [
				-c,
				s,
				0,
				c * n - s * r
			].map((e) => e * t / l) : null;
		}).filter(Boolean);
	}), o = a(t), s = I.roof_geometry.eave_junctions.wall_caps.flatMap((e) => {
		let [t, n, r] = e.plane;
		return a([e.polygon_mm]).map((i) => [...i, [
			t,
			n,
			-1,
			r - Fd(e.plane)
		]]);
	}), c = (e, t) => t.map((t) => t.reduce(Vo, e)).filter((e) => e.length >= 3), l = Fa(e).flatMap((e) => c(e, o)).flatMap((e) => c(e, s));
	return La.set(e, l), l;
}
function za(e, t, n = null) {
	if (e.cad_mesh && !e.source_length_open_joint) return t ? Ra(e.cad_mesh, t) : Fa(e.cad_mesh);
	let r = Na(e).filter((e) => !n || e.axis_piece_id === n);
	if (!t) return r.flatMap(({ faces: e }) => e);
	let i = I.roof_geometry.eave_junctions;
	return r.flatMap(({ faces: e, roof_cell_id: n }) => {
		let r = t.map((t) => $d(e, t)).filter((e) => e.length);
		if (!i.under_eaves.some((e) => e.upper_cell_id === n)) return r.flat();
		let a = i.wall_caps.filter((e) => e.upper_cell_id === n);
		return r.flatMap((e) => a.flatMap((t) => {
			let [n, r, i] = t.plane;
			return ef($d(e, t.polygon_mm), [
				n,
				r,
				-1,
				i - Fd(t.plane)
			]);
		}));
	});
}
function Ba(e, t, n, r) {
	let i = I.roof_frame.stair_base_plate, [a, o, s] = n.a_mm, [c] = n.b_mm, l = (a + c) / 2, u = (c - a) / 2, d = i.hole_diameter_mm / 2, f = (i.hole_rows_xz_mm[1][0] - i.hole_rows_xz_mm[0][0]) / 2, p = o - n.width_mm / 2, m = o + n.width_mm / 2, h = (e, t) => [
		e[0] + l,
		t,
		e[1] + s
	];
	for (let [n, a] of i.hole_rows_xz_mm) a.forEach((i, o) => {
		let s = o ? (a[o - 1] + i) / 2 : -u, c = o + 1 < a.length ? (i + a[o + 1]) / 2 : u, l = Fo([
			s,
			n - f,
			c,
			n + f
		]), g = Array.from({ length: 12 }, (e, t) => [i + d * Math.cos(t * Math.PI / 6), n + d * Math.sin(t * Math.PI / 6)]);
		for (let n of M.subtract(l, g)) e.face(t, n.map((e) => h(e, p)), [
			0,
			-1,
			0
		], r), e.face(t, n.map((e) => h(e, m)).reverse(), [
			0,
			1,
			0
		], r);
		for (let n = 0; n < g.length; n++) {
			let i = g[n], a = g[(n + 1) % g.length];
			e.face(t, [
				h(a, p),
				h(i, p),
				h(i, m),
				h(a, m)
			], null, r);
		}
		e.polyline(t, g.map((e) => h(e, p)), !0), e.polyline(t, g.map((e) => h(e, m)), !0);
	});
	for (let i of za(n, null)) i.every((e) => e[1] === i[0][1]) || (e.face(t, i, null, r), e.polyline(t, i, !0));
}
function Va(e, t, n, r, i = null) {
	let a = ya(n);
	if (a.length > 1 && i === null) {
		a.forEach((i, a) => Va(e, t, n, r, a));
		return;
	}
	let o = n.family === "window-headers" ? n.id : "frame-member:" + pa(n.id, i), s = i === null ? null : a[i].id, c = t.vertices.length;
	if (n.cad_mesh && !n.source_length_open_joint && !r) Ia(e, t, n.cad_mesh, o);
	else if (n.post_base_plate) Ba(e, t, n, o);
	else for (let i of za(n, r, s)) e.face(t, i, null, o), e.polyline(t, i, !0);
	if (J === "frame" && t.id !== "frame-selected") {
		t.faceTints ??= [];
		let e = sa(o);
		for (let n = c; n < t.vertices.length; n += 6) t.faceTints.push(...e);
	}
}
function Ha() {
	let e = [];
	for (let t of fl()) {
		let n = [
			-t.cell.plane[0],
			-t.cell.plane[1],
			1
		], r = n.map((e) => e / Math.hypot(...n)), i = t.width / 2 + 17.5, a = t.height / 2 + 17.5, o = H("timber.1.width"), s = H("timber.1.height"), c = (e, n) => t.centre.map((i, a) => i + t.u[a] * e + t.v[a] * n - r[a] * (I.roof_frame.known_packet_above_rafter_mm + s / 2)), l = I.roof_frame.members.filter((e) => e.family === "rafters" && e.facet_id === t.cell.facet_id && [t.point(0, -a), t.point(0, a)].every((t) => t[0] >= Math.min(e.a_mm[0], e.b_mm[0]) && t[0] <= Math.max(e.a_mm[0], e.b_mm[0]))).map((e) => (e.grid_coordinate_mm - t.centre[1]) * t.u[1]), u = Math.max(...l.filter((e) => e < -i)) + o / 2, d = Math.min(...l.filter((e) => e > i)) - o / 2, f = (n, r, i) => {
			let a = "frame-window:" + t.id + ":" + e.length;
			e.push({
				id: a,
				family: "window-headers",
				label: "Обрамление окна · помещение " + t.location.room_id,
				a_mm: n,
				b_mm: r,
				width_mm: o,
				height_mm: s,
				width_axis: i,
				axis_length_mm: Math.hypot(...Mo(r, n)),
				window_id: t.id,
				status: "conditional_window_framing_not_engineered_header",
				note: "Обрамление 50×200 мм — вариант отображения. Несущая способность, крепёж и размеры рабочих перемычек требуют согласования.",
				input_fact_ids: [
					"timber.1.width",
					"timber.1.height",
					"window.ОК-11.block_width"
				],
				input_geometry_ids: []
			});
		};
		for (let e of [-1, 1]) {
			let n = e * (a + o / 2);
			if (f(c(u, n), c(d, n), t.v), t.location.room_id === "19") {
				let n = e * (i + o / 2);
				l.some((e) => Math.abs(e - n) < .001) || f(c(n, -a), c(n, a), t.u);
			}
		}
	}
	return e;
}
function Ua(e, t, n) {
	let r = e.layers.get("frame-window-headers") || e.addLayer("frame-window-headers", [
		.69,
		.52,
		.34
	], {
		visible: t,
		showEdges: J !== "house",
		order: 17,
		explodeOrder: 4
	});
	Y["frame-window-headers"] = ["Обрамления окон · условный вариант", r.color], e.frameWindowScenario = I.roof_frame ? Ha() : [];
	for (let t of e.frameWindowScenario) Va(e, r, t, n);
}
function Wa(e) {
	return e !== "counter" && e !== "battens" && !j.showFrame ? !1 : j.family === "all" ? e === "counter" ? j.counter : e !== "battens" || j.battens : j.family === e;
}
var Ga = [
	"walls2",
	"upperFrame",
	"slab2",
	"roofBelt",
	"vents",
	"ventInsulation",
	"ventCaps"
];
function Ka(e) {
	j.showWalls = e;
	for (let t of Ga) {
		let n = q.layers.get(t);
		n.visible = e, n.opacity = t === "roofBelt" ? 1 : t === "slab2" ? .34 : .24;
	}
	Q(), q.request();
	let t = B("frame-context");
	t && (t.checked = e);
}
function qa(e, t, { yaw: n = -.66, pitch: r = .82 } = {}) {
	let i = q;
	i.walk && (i.walk = null, i.resetInput(), Yc()), i.target = [...e], i.span = t * i.fitAspect(), i.pan = [0, 0], i.pitch = r, i.yaw = n, i.request(), B("viewport").scrollIntoView({ block: "nearest" });
}
function Ja(e, t) {
	if (e.family === "eave-connectors") return [
		[0, e.axis_length_mm],
		[-e.width_mm / 2, e.width_mm / 2],
		[-e.height_mm / 2, e.height_mm / 2]
	];
	let n = xa(t), r = za(e, null, t.id).flat();
	return r.length ? n.map((e) => {
		let n = r.map((n) => No(Mo(n, t.a_mm), e));
		return [Math.min(...n), Math.max(...n)];
	}) : null;
}
function Ya(e, t, n) {
	let r = za(e, null, t.id), i = e.source_length_open_joint ? null : e.cad_mesh?.outlines_mm;
	e.post_base_plate && !e.cad_mesh && (r = [], i = [], Ba({
		face: (e, t) => r.push(t),
		polyline: (e, t, n) => i.push(n ? [...t, t[0]] : t)
	}, null, e));
	let a = e.post_base_plate ? [
		"Ширина",
		"Толщина",
		"Высота"
	] : e.bearing_block ? [
		"Высота",
		"Ширина",
		"Глубина"
	] : [
		"Длина",
		"Ширина",
		"Высота"
	], o = B("frame-piece-preview"), s = xa(t);
	Xa(o, r, s, t.a_mm, n, a.map((e) => e[0]), i), r.length ? ht(o, {
		title: ma(e),
		sheets: [["house_2", 22]],
		source: "Каркас · геометрия модели",
		faces: r,
		outlines: i,
		axes: s,
		origin: t.a_mm,
		names: a,
		color: ia[e.family]?.color,
		placement: () => {
			j.isolate && (j.isolate = null, lo(), uo(e.id)), qa(t.a_mm.map((e, n) => (e + t.b_mm[n]) / 2), Math.max(1200, Math.hypot(...Mo(t.a_mm, t.b_mm)) * 1.35)), _t();
		}
	}) : o.replaceWith("Для этой позиции доступна осевая схема каркаса.");
}
function Xa(e, t, n, r, i, a = [
	"Д",
	"Ш",
	"В"
], o = null) {
	let s = e?.getContext("2d");
	if (!s) return;
	let c = (e) => n.map((t) => No(Mo(e, r), t)), l = t.map((e) => ({
		points: e.map(c),
		edge: !1
	}));
	if (o) for (let e of o) for (let t = 1; t < e.length; t++) l.push({
		points: [c(e[t - 1]), c(e[t])],
		edge: !0
	});
	let [[u, d], [f, p], [m, h]] = i, g = a ? [
		[
			[
				u,
				f,
				h
			],
			[
				d,
				f,
				h
			],
			[0, -25]
		],
		[
			[
				d,
				f,
				m
			],
			[
				d,
				p,
				m
			],
			[12, 25]
		],
		[
			[
				d,
				f,
				m
			],
			[
				d,
				f,
				h
			],
			[31, 0]
		]
	] : [], _ = .55, v = .48, y;
	e.tabIndex = 0, e.setAttribute("aria-label", "3D-вид детали. Тяните или нажимайте стрелки для поворота"), e.addEventListener("pointerdown", (t) => {
		t.button !== 0 || y || (y = {
			id: t.pointerId,
			x: t.clientX,
			y: t.clientY
		}, e.setPointerCapture(t.pointerId));
	}), e.addEventListener("pointermove", (e) => {
		y?.id === e.pointerId && (b((e.clientX - y.x) * .012, (e.clientY - y.y) * .012), y.x = e.clientX, y.y = e.clientY);
	}), e.addEventListener("lostpointercapture", () => {
		y = null;
	}), e.addEventListener("keydown", (e) => {
		let t = {
			ArrowLeft: [-.15, 0],
			ArrowRight: [.15, 0],
			ArrowUp: [0, -.12],
			ArrowDown: [0, .12]
		}[e.key];
		t && (e.preventDefault(), b(...t));
	});
	function b(e, t) {
		_ += e, v = Math.max(-1.45, Math.min(1.45, v + t)), x();
	}
	function x() {
		let t = Math.cos(_), n = Math.sin(_), r = Math.cos(v), i = Math.sin(v), c = ([e, a, o]) => [t * e - n * a, i * (n * e + t * a) - r * o], u = [
			n * r,
			t * r,
			i
		];
		if (!l.length) return;
		let d = [[Infinity, -Infinity], [Infinity, -Infinity]], f = (e) => {
			let t = c(e);
			for (let e = 0; e < 2; e++) d[e][0] = Math.min(d[e][0], t[e]), d[e][1] = Math.max(d[e][1], t[e]);
		};
		for (let e of l) for (let t of e.points) f(t);
		for (let [e, t] of g) f(e), f(t);
		let p = Math.min(...d.map(([t, n], r) => (r ? e.height - 108 : e.width - 112) / Math.max(1, n - t))), m = (t) => c(t).map((t, n) => (t - (d[n][0] + d[n][1]) / 2) * p + (n ? e.height : e.width) / 2);
		s.clearRect(0, 0, e.width, e.height), s.lineJoin = "round";
		for (let e of l) e.depth = e.points.reduce((e, t) => e + No(t, u), 0) / e.points.length;
		for (let { points: e, edge: t } of l.sort((e, t) => e.depth - t.depth || Number(e.edge) - Number(t.edge))) {
			let n = e.map(m);
			if (s.beginPath(), n.forEach(([e, t], n) => n ? s.lineTo(e, t) : s.moveTo(e, t)), t) {
				s.strokeStyle = "#615e52", s.lineWidth = .6, s.stroke();
				continue;
			}
			s.closePath();
			let r = Po(Mo(e[1], e[0]), Mo(e.at(-1), e[0])), i = Math.abs(No(r, [
				.2,
				.55,
				.81
			])) / (Math.hypot(...r) || 1);
			s.fillStyle = `hsl(36 17% ${58 + 25 * i}%)`, s.fill(), o || (s.strokeStyle = "#615e52", s.lineWidth = .9, s.stroke());
		}
		s.strokeStyle = "#a55230", s.fillStyle = "#884c32", s.lineWidth = 1.5, s.font = "600 16px system-ui";
		function h(e, t, [n, r], i) {
			let a = m(e), o = m(t), c = [a[0] + n, a[1] + r], l = [o[0] + n, o[1] + r];
			s.beginPath(), s.moveTo(...a), s.lineTo(...c), s.lineTo(...l), s.lineTo(...o), s.stroke(), s.fillText(i, (c[0] + l[0]) / 2 + 5, (c[1] + l[1]) / 2 - 5);
		}
		g.forEach(([e, t, n], r) => h(e, t, n, a[r]));
	}
	x();
}
function Za() {
	return J === "house" && !j.coverHidden;
}
function Qa(e, t, n) {
	Va(e, t, n, Za() ? Pa() : null, j.selectedPly), e.labels = e.labels.filter((e) => e.kind !== "frame-size");
	let r = ha(n);
	if (r.length !== 1 || J !== "frame") return;
	let [i] = r, a = Ja(n, i);
	if (!a) {
		e.line(t, i.a_mm, i.b_mm);
		return;
	}
	if (!j.dimensions) return;
	let [o, s, c] = xa(i), [[l, u], [d, f], [p, m]] = a, h = f + 120, g = m + 90, _ = (e, t, n) => i.a_mm.map((r, i) => r + o[i] * e + s[i] * t + c[i] * n);
	e.line(t, _(l, h, g), _(u, h, g));
	for (let n of [l, u]) e.line(t, _(n, f, m), _(n, h + 40, g));
	e.labels.push({
		text: `${U(u - l, 1)} мм вдоль детали · ${n.width_mm} × ${n.height_mm} мм`,
		p: _((l + u) / 2, h, g),
		layer: t.id,
		kind: "frame-size"
	});
}
var $a = {
	garage: {
		label: "Гараж и затяжки",
		point: [
			3265,
			2250,
			5150
		],
		span: 8200
	},
	eave: {
		label: "Мауэрлат гаража",
		point: [
			125,
			890,
			3890
		],
		span: 2700
	},
	southeast: {
		label: "Юго-восточный карниз",
		point: [
			12540,
			2780,
			4240
		],
		span: 2700
	},
	southHipFoot: {
		label: "Диагональ № 3 · нижняя опора",
		get point() {
			return I.roof_frame.south_hip_connection.view_target_mm;
		},
		span: 1360,
		context: !0,
		yaw: -2,
		pitch: 1.16
	},
	ridge: {
		label: "Главный конёк",
		point: [
			6665,
			9355,
			8800
		],
		span: 5100
	},
	valley: {
		label: "Ендова над входом",
		point: [
			6400,
			4800,
			5300
		],
		span: 6700
	},
	shafts: {
		label: "Шахты ВК-2 и ВК-3",
		point: [
			3150,
			7880,
			6870
		],
		span: 6100
	},
	bed: {
		label: "Стойка и лежень",
		point: [
			6665,
			10025,
			3300
		],
		span: 2700
	}
};
function eo(e) {
	e.context && Ka(!0), qa(e.point, e.span, e);
}
function to(e) {
	let t = e.corner_plate_ids;
	if (!t) return null;
	let n = t.map(fa), r = I.floor2.roof_belt, i = r.runs.find((e) => e.id === n[0].support_id), a = r.insulation.find((e) => e.run_id === i.id), o = n[0].datum_mm + n[0].height_mm, [, , s] = xa(ya(e)[0]), c = Na(e, { uncutSeat: !0 }), l = Na(e).flatMap(({ faces: t }) => Io(e.id, e.family, t).sides.filter(({ plane: e }) => Math.abs(e[2] - 1) < 1e-9 && Math.abs(e[3] + o) < 1e-5)), u = (e) => e.length ? Math.max(0, ...e.flat().map((e) => (o - e[2]) * s[2])) : 0, d = n.map((e) => {
		let t = Na(e).map(({ faces: t }) => Io(e.id, e.family, t)), n = t.flatMap((e) => c.flatMap((t) => e.sides.reduce((e, { plane: t }) => ef(e, t), t.faces))), r = t.reduce((e, t) => e + l.reduce((e, { face: n }) => e + zo(t.sides.reduce((e, { plane: t }) => Vo(e, t), n), [
			0,
			0,
			1
		]), 0), 0);
		return {
			id: e.id,
			normal_cut_mm: u(n),
			horizontal_bearing_mm2: r
		};
	}), f = i.bounds_mm.map((e, t) => t < 2 ? Math.min(e, a.bounds_mm[t]) : Math.max(e, a.bounds_mm[t])), p = u(c.flatMap(({ faces: e }) => $d(e, Fo(f))));
	return {
		id: e.id,
		belt_id: i.id,
		bearing_top_mm: o,
		plates: d,
		full_strip_normal_cut_mm: p
	};
}
function no(e, t) {
	let n = J === "house";
	e.frameWallClipped = Za();
	let r = e.frameWallClipped && I.roof_frame ? Pa() : null, i = {};
	for (let [r, a] of Object.entries(ia)) {
		let o = n ? [
			"posts",
			"beds",
			"purlins"
		].includes(r) : t && Wa(r), s = "frame-" + r;
		i[r] = e.layers.get(s) || e.addLayer(s, a.color, {
			visible: o,
			showEdges: !n,
			order: 16,
			explodeOrder: 4
		});
	}
	if (Ua(e, t, r), e.framePending = !I.roof_frame, e.framePending) return;
	for (let t of ua()) Va(e, i[t.family], t, r);
	let a = e.layers.get("frame-selected") || e.addLayer("frame-selected", [
		.91,
		.4,
		.12
	], {
		visible: !0,
		order: 20,
		explodeOrder: 4
	}), o = fa(j.selected);
	o && (a.dependsOn = "frame-" + o.family, Qa(e, a, o));
}
function ro(e) {
	if (!e.framePending) return;
	let t = rp;
	return hf(["roof-frame"], () => {
		t === rp && e.framePending && io(e);
	});
}
function io(e) {
	e.hitTargets = e.hitTargets.filter((e) => !e.layer.startsWith("frame-")), e.hitSegments = e.hitSegments.filter((e) => !e.layer.startsWith("frame-"));
	for (let [t, n] of e.layers) t.startsWith("frame-") && (n.vertices = [], n.edges = []);
	no(e, !1), J === "house" && Qd(e);
	for (let [t, n] of e.layers) t.startsWith("frame-") && e.commitLayer(n);
	yc(e), F(e), Q(), e.request();
}
function ao() {
	let e = q, t = e?.layers.get("frame-selected");
	if (!t) return;
	let n = fa(j.selected);
	t.vertices = [], t.edges = [], e.hitTargets = e.hitTargets.filter((e) => e.layer !== t.id), e.labels = e.labels.filter((e) => e.kind !== "frame-size"), t.dependsOn = n && !j.isolate ? "frame-" + n.family : null, n && Qa(e, t, n), e.commitLayer(t), e.request();
}
function oo(e) {
	let [t, n] = e.split("@");
	j.isolate && j.isolate !== t && (j.isolate = null, lo()), j.selected = t || null, j.selectedPly = n ? n - 1 : null;
	let r = fa(t);
	J === "frame" && r && !j.isolate && !q.layers.get("frame-" + r.family)?.visible && (["counter", "battens"].includes(r.family) || (j.showFrame = !0), j.family = r.family, lo(), B("frame-family").value = j.family);
	let i = B("frame-member");
	if (i) {
		let t = B("frame-search");
		t && !Array.from(i.options).some((t) => t.value === e) && (t.value = "", t.oninput()), i.value = e;
	}
	ao(), uo(t), r && Mp();
}
function so() {
	let e = pa(j.selected, j.selectedPly), t = (t, n) => `<option value="${V(t)}" ${t === e ? "selected" : ""}>${V(n)}</option>`;
	return da().map((e) => {
		let n = ma(e) + (/^\d+$/.test(e.position) ? " · поз. " + e.position : ""), r = ya(e);
		return r.length === 1 ? t(e.id, n) : t(e.id, n + (ga(e) ? " · весь ряд" : " · сборка")) + r.map((r, i) => t(pa(e.id, i), n + " · " + _a(e, i))).join("");
	}).join("");
}
function co() {
	let e = B("frame-tools");
	if (!e) return;
	let t = B("construction-layers");
	if (t && t.replaceChildren(), e.hidden = J !== "frame", e.hidden) return;
	let n = [...q.layers.values()].filter((e) => e.id.startsWith("frame-nails-")), r = n.length ? q.layers.get("frame-rafters").visible : j.showFrame;
	e.innerHTML = `<div class="frame-primary-tools">
  <details class="desk-group frame-style-choice" ${e.querySelector(".frame-style-choice")?.open ? "open" : ""}><summary>Стиль отображения</summary><div class="roof-render-styles">${Object.entries(aa).map(([e, t]) => `<button type="button" data-frame-style="${e}" aria-pressed="${e === j.style}">${t}</button>`).join("")}</div></details>
  <label class="frame-search">Найти по марке или номеру<input id="frame-search" type="search" placeholder="Например, поз. 1 или № 47"></label>
  <label class="frame-part-picker"><span class="sr-only">Выбрать деталь</span><select id="frame-member"><option value="">Выбрать деталь</option>${so()}</select></label>
 </div>
 <details id="frame-advanced" ${Wf !== "roof" || j.advanced ? "open" : ""}><summary>Слои каркаса</summary><div class="frame-advanced-tools">
  ${L ? `<label class="control"><input id="frame-timber" type="checkbox" ${r ? "checked" : ""}> Каркас</label><label class="control"><input id="frame-cover" type="checkbox" ${j.coverHidden ? "" : "checked"}> Покрытие</label>` : ""}
  <label>Группа<select id="frame-family"><option value="all">Весь каркас</option>${Object.entries(ia).map(([e, t]) => `<option value="${e}" ${e === j.family ? "selected" : ""}>${t.label}</option>`).join("")}</select></label>
  <label>Участок<select id="frame-zone"><option value="">Весь каркас</option>${Object.entries($a).map(([e, t]) => `<option value="${e}">${V(t.label)}</option>`).join("")}</select></label>
  <label class="control"><input id="frame-context" type="checkbox" ${j.showWalls ? "checked" : ""}> ${L ? "Стены и опоры" : "Стены, пояс, плита и шахты"}</label>
  <label class="control"><input id="frame-counter" type="checkbox" ${j.counter ? "checked" : ""}> Контробрешётка</label>
  <label class="control"><input id="frame-battens" type="checkbox" ${j.battens ? "checked" : ""}> Обрешётка</label>
  ${n.map((e) => `<label class="control"><input data-frame-nails="${e.id}" type="checkbox" ${e.visible ? "checked" : ""}>
   <span class="layer-swatch" style="--c:rgb(${e.color.map((e) => e * 255).join(",")})"></span>${Y[e.id][0]}</label>`).join("")}
  <label class="control"><input id="frame-dimensions" type="checkbox" ${j.dimensions ? "checked" : ""}> Размеры на сцене</label>
  <button id="frame-flight">${q.walk?.flight ? "Выйти из полёта" : "Свободный полёт"}</button>
 </div></details>`, t && t.append(B("frame-advanced")), B("frame-advanced").querySelectorAll("[data-frame-nails]").forEach((e) => e.onchange = () => {
		q.layers.get(e.dataset.frameNails).visible = e.checked, Q(), q.request();
	}), e.querySelectorAll("[data-frame-style]").forEach((e) => e.onclick = () => {
		j.style = e.dataset.frameStyle, la();
	}), B("frame-advanced").ontoggle = (e) => {
		Wf === "roof" && (j.advanced = e.target.open);
	}, la();
	let i = (e) => e.toLocaleLowerCase("ru").replace(/поз(?:иция)?[.\s]*(?=\d)/g, "поз ").replace(/№\s*/g, "№"), a = B("frame-search"), o = B("frame-member"), s = [...o.options];
	a && (a.oninput = () => {
		let e = i(a.value.trim()), t = j.selected ? pa(j.selected, j.selectedPly) : "", n = /^(?:поз |№)\d+$/.test(e) ? RegExp(e + "(?![0-9])") : null, r = s.slice(1).filter((t) => {
			let r = i(t.textContent);
			return n ? n.test(r) : r.includes(e) || t.value.toLowerCase().includes(e);
		});
		s[0].textContent = r.length ? "Выбрать деталь" : "Совпадений нет", o.replaceChildren(s[0], ...r), o.value = r.some((e) => e.value === t) ? t : "";
	}), B("frame-context").onchange = (e) => Ka(e.target.checked), B("frame-cover") && (B("frame-cover").onchange = (e) => {
		j.coverHidden = !e.target.checked, ra(q);
	}), B("frame-timber") && (B("frame-timber").onchange = (e) => {
		j.showFrame = e.target.checked, lo();
	}), B("frame-dimensions").onchange = (e) => {
		j.dimensions = e.target.checked, ao();
	}, j.selected && ao(), B("frame-zone").onchange = (e) => {
		let t = $a[e.target.value];
		t ? eo(t) : (q.home("frame"), q.request());
	}, B("frame-flight").onclick = () => q.walk?.flight ? ol() : rl("15", !0), B("frame-family").onchange = (e) => {
		j.family = e.target.value, lo();
	}, B("frame-member").onchange = (e) => oo(e.target.value);
	for (let e of ["counter", "battens"]) B("frame-" + e).onchange = (t) => {
		j[e] = t.target.checked, lo();
	};
}
function lo() {
	for (let e of Object.keys(ia)) {
		let t = q.layers.get("frame-" + e);
		t && (t.visible = !j.isolate && Wa(e));
	}
	let e = B("frame-timber");
	e && (e.checked = j.showFrame);
	let t = q.layers.get("frame-selected"), n = fa(j.selected);
	t && (t.dependsOn = j.isolate || !n ? null : "frame-" + n.family), Q(), q.request();
}
function uo(e) {
	let t = fa(e);
	if (!t) return fo();
	let n = t.cad_mesh ? da().filter((e) => e.family === "eave-connectors" && e.input_geometry_ids.includes("roof_frame.members." + t.id)) : [], r = t.bearing_block, i = t.end_batten_seat ?? t.deck_edge_support, a = i?.tested_screw_lengths_into_base_mm, o = i?.side_fastening, s = ga(t), c = ha(t), l = c[0], u = c.length === 1 ? l.fixing_offsets_mm : null, d = s?.garage_fit, f = l.id === d?.piece_id ? d.fastener : null, p = f ?? I.roof_frame.counter_batten_cuts?.fastener_screen, m = c.length === 1 ? Ja(t, l) : null, h = m ? m.map(([e, t]) => U(t - e, 2)).join(" × ") : null, g = m ? m.map(([e, t]) => U(t - e, 2)) : [], _ = h ? `<figure class="frame-piece-card">
  <canvas id="frame-piece-preview" width="480" height="264" aria-label="Эскиз выбранной детали с размерами"></canvas>
  <figcaption><span class="sr-only" data-frame-size>${h} мм</span><dl>${(t.post_base_plate ? [
		"Ширина",
		"Толщина",
		"Высота"
	] : r ? [
		"Высота",
		"Ширина",
		"Глубина"
	] : [
		"Длина",
		"Ширина",
		"Высота"
	]).map((e, t) => `<div><dt>${e}</dt><dd>${g[t]} <small>мм</small></dd></div>`).join("")}</dl></figcaption>
 </figure>` : c.length === 1 ? "<p class=\"tiny muted\">Осевая схема · объём в этой привязке отсутствует.</p>" : `<p class="tiny muted">${s ? "Выберите отрезок, чтобы увидеть его размеры." : "Выберите один брус в сборке, чтобы увидеть его габарит."}</p>`, v = J === "frame" ? `<div class="frame-piece-actions"><button data-frame-member-focus="${V(t.id)}">Приблизить</button><button data-frame-isolate="${V(t.id)}">${j.isolate === t.id ? "Вернуть каркас" : "Изолировать"}</button></div>` : "", y = I.roof_frame.vk2_support_details, b = y?.rafter_id === t.id ? `<div data-vk2-connector-check>
  <p class="tiny">Проверочный ЛВЛ 90 × 200 мм</p>
  <div class="frame-piece-actions"><button data-roof-detail="${V(y.full_detail_id)}">Стропило целиком</button><button data-roof-detail="${V(y.eave_detail_id)}">Карнизный узел</button><button data-roof-detail="${V(y.ridge_detail_id)}">Коньковый узел</button><button data-vk2-support-takeoff>Ведомость двух опор</button></div>
 </div>` : "", x = {
		"batten-101": "batten-101-south",
		"rafter-ok11-head": "rafter-ok11-head-trial"
	}[t.id] ?? t.id, S = [
		"rafter-ok11-head",
		"rafter-77",
		"rafter-78",
		"diagonal-2"
	].includes(t.id), C = S || [
		"batten-101",
		"rafter-76",
		"diagonal-9"
	].includes(t.id) ? `<div class="buttons-row"><button data-roof-detail="ok11-frame" data-roof-detail-variant="${S ? "current-fit" : "archive"}" data-roof-detail-part="${V(x)}">Каркас вокруг ОК-11 в 3D</button></div>` : "", w = t.id === "post-1" ? "<div class=\"buttons-row\"><button data-roof-detail=\"post12-shoe\">Стальная опора в 3D</button></div>" : "", T = ["post-4", "bed-post-4"].includes(t.id) ? I.roof_frame.east_post14_base_detail : null, E = [
		"purlin-9",
		"mauerlat-dormer-s-west",
		"mauerlat-dormer-s-east"
	].includes(t.id), D = I.roof_frame.mauerlat_steel_details?.[t.id], O = I.roof_frame.garage_saddle_details?.[t.id], ee = ["diagonal-pos4", "purlin-8"].includes(t.id) ? I.roof_frame.garage_valley_upper_detail : null, te = ["diagonal-9", "purlin-10"].includes(t.id) ? I.roof_frame.east_bay_valley_upper_detail : null, ne = t.id === "diagonal-pos4" ? I.roof_frame.garage_valley_pivot_detail : null, re = t.id === "rafter-47" ? I.roof_frame.garage_rafter47_detail : null, ie = t.slab_bearings?.[A().id], ae = t.floor1_projection, oe = t.bearing_fit, se = t.central_bearing, ce = t.west_bearing, le = t.garage_ridge_seat, ue = t.garage_valley_fit, de = t.vk1_fit, fe = t.vk3_fit, pe = t.vk2_edge_support, me = to(t), he = t.hip_corner_fit, ge = he ? me.plates.find((e) => e.id === t.plate_seats[0].plate_id) : null, _e = t.diagonal_post_head, ve = t.bay_support, ye = t.bay_valley_bearing, be = t.valley_support, xe = t.gable_fit, Se = t.dormer_gable_fit, Ce = t.dormer_bearing, we = Ce && I.floor2?.lintels?.south_dormer_fronton?.rows.find((e) => e.member_id === t.id), Te = Ce?.conditional_support || t.position === "dormer-post", Ee = t.valley_packet_fit, De = t.north_corner_fit, Oe = t.eave_extension, ke = t.post_base_plate ? "Крепёж требует расчёта" : t.source_length_open_joint ? "Открытое пересечение с прогоном" : Te ? "Опирание внутреннего конца требует уточнения" : de || t.vk1_end_cut_mm ? "Проходка ВК‑1 требует согласования" : fe ? "Проходка ВК‑3 требует согласования" : pe ? "Дополнительная опора требует расчёта" : be || ye?.console_id || r?.diagonal_id || t.dormer_valley_support_id ? "Предложенная опора требует расчёта" : ye?.post_id ? "Вынос требует расчёта" : ce || le || ue ? "Опора и крепёж требуют расчёта" : se ? "Опоры прогона требуют расчёта" : r ? "Крепёж бруска требует расчёта" : me ? "Угловая опора требует решения" : ve ? "Отметка мауэрлата требует сверки" : Oe || t.status === "garage_outboard_rafter" ? "Вынос требует расчёта" : xe ? "Болтовое соединение требует расчёта" : Se ? "Грань южного фронтона требует сверки" : De ? "Положение крайнего ряда требует согласования" : _e ? "Опора на Пм 1 требует расчёта" : ie?.area_mm2 === 0 ? "Лежень вне Пм 1" : Ce || t.dormer_upper_bearing_id || Ee ? "Соединение требует расчёта" : oe?.shim_id || t.ridge_bearing_shim ? "Опорная прокладка требует проверки" : oe ? "Длина по ведомости требует сверки" : "";
	B("inspector").innerHTML = `<div class="eyebrow">${j.selectedPly === null ? "ВЫБРАННАЯ ДЕТАЛЬ" : _a(t, j.selectedPly)}</div><h3>${V(ma(t))}</h3>${t.lvl_trial ? "<span class=\"status amber\">ЛВЛ-брус на проверке</span>" : ke ? `<span class="status amber">${ke}</span>` : ""}${_}${v}${fd(t)}${b}${C}${w}
 ${D ? `<div class="frame-piece-actions"><button data-roof-detail="${V(D)}">Стальная опора выноса в 3D</button></div>` : ""}
 ${O ? `<div class="frame-piece-actions"><button data-roof-detail="${V(O)}">Опора стропила в 3D</button></div>` : ""}
 ${ee ? `<div class="frame-piece-actions"><button data-roof-detail="${V(ee)}">Стык ендовы с прогоном 8 в 3D</button></div>` : ""}
 ${te ? `<div class="frame-piece-actions"><button data-roof-detail="${V(te)}">Опора ендовы у прогона № 10</button></div>` : ""}
 ${t.id === "purlin-10" ? "<div class=\"frame-piece-actions\"><button data-purlin10-screws>Перекрёстные винты прогона № 10</button></div>" : ""}
 ${T ? `<div class="frame-piece-actions"><button data-roof-detail="${V(T)}">Стык стойки № 14 с лежнем</button></div>` : ""}
 ${E ? "<div class=\"frame-piece-actions\"><button data-roof-detail=\"south-fronton-hold-down\">Крепление у южного фронтона</button><button data-roof-detail=\"south-fronton-pr4\">Опирание над входом</button></div>" : ""}
 ${t.id === "rafter-89" ? "<div class=\"frame-piece-actions\"><button data-roof-detail=\"rafter-89-lvl\">Стропило ЛВЛ и три опоры в 3D</button></div>" : ""}
 ${[
		"rafter-89",
		"rafter-90",
		"rafter-vk2"
	].includes(t.id) ? "<div class=\"frame-piece-actions\"><button data-roof-lvl-stock>Обмер цельных ЛВЛ</button></div>" : ""}
 ${ne ? `<div class="frame-piece-actions"><button data-roof-detail="${V(ne)}">Нижняя опора ендовы</button></div>` : ""}
 ${t.id === I.roof_frame.garage_east_rail_takeoff?.member_id ? "<div class=\"frame-piece-actions\"><button data-garage-east-rail-takeoff>Стальная балка · обмер примерки</button></div>" : ""}
 ${t.id === I.roof_frame.garage_west_rail_takeoff?.member_id ? "<div class=\"frame-piece-actions\"><button data-garage-west-rail-takeoff>Стальная балка · обмер примерки</button></div>" : ""}
 ${re ? `<div class="frame-piece-actions"><button data-roof-detail="${V(re)}">Торец стропила у ендовы в 3D</button></div>` : ""}
 ${d ? `<div class="frame-piece-actions"><button data-roof-detail="${V(d.detail_id)}">Крепление контрбруска в 3D</button></div>` : ""}
 <details class="frame-piece-source"><summary>${t.post_base_plate || t.lvl_trial || s || i || t.fastener_fit ? "Размеры в модели и источники" : r || t.shim_fit ? "Размеры в модели и исходные листы" : "Размеры по проекту и источник"}</summary>
 <div class="detail-list"><div class="detail-row">Сечение<b>${U(t.width_mm, 2)} × ${U(t.height_mm, 2)} мм</b></div><div class="detail-row">Длина оси в модели<b>${U(l.station_range_mm ? l.station_range_mm[1] - l.station_range_mm[0] : t.axis_length_mm, 3)} мм</b></div>${t.stock_length_mm ?? oe?.source_length_mm ? `<div class="detail-row">Длина по ведомости<b>${U(t.stock_length_mm ?? oe.source_length_mm)} мм</b></div>` : ""}</div>
 ${s ? `<p>${d ? `У опоры перекрёстный вентиляционный разрыв ${U(d.gap_mm, 1)} мм.` : `Вентиляционные разрывы по ${I.roof_frame.counter_batten_cuts.nominal_gap_mm} мм.`} Шаг обрешётки ${I.roof_frame.counter_batten_cuts.roof_batten_step_mm} мм.</p>` : ""}
 ${u && p ? `<p data-counter-fixings>Проверочные оси ${f ? "шурупов HBS EVO" : "гвоздей"} Ø${U(p.diameter_mm, 1)} × ${U(p.length_mm)} мм. От торца А вдоль бруска · ${u.map((e) => U(e, 1)).join(" / ")} мм. Рабочее количество зависит от расчёта усилий.</p>` : ""}
 ${t.fastener_fit ? `${t.fastener_fit_revision ? "<p>Крепёж и глубина захода по исходной CAD-примерке АР-8.</p>" : ""}<ul class="tiny" data-member-fastener-fit>${t.fastener_fit.map((e) => `<li>${e.is_nail ? "Гвозди" : "Винты"} Ø${U(e.diameter_mm, 1)} × ${U(e.length_mm)} мм · ${e.count} шт. Заход с учётом запаса от ${U(e.engagement_mm, 1)} мм.</li>`).join("")}</ul>` : ""}
 ${i ? `<p>${t.deck_edge_support ? "Площадь нижней посадки" : "Площадь прилегания"} ${U(i.measured_contact_mm2, 1)} мм². Рабочее крепление требует расчёта.</p>${a ? `<p>В исходной CAD-примерке АР-8 испытывались винты Ø5,6 × 160 мм. Заход в ендову ${a.map((e) => U(e, 2)).join(" / ")} мм.</p>` : ""}${o ? `<p>Боковое крепление в исходной CAD-примерке АР-8 · ${o.count} винта Ø${U(o.nominal_diameter_mm)} × ${U(o.nominal_length_mm)} мм. Минимальный заход в стропило ${U(o.minimum_rafter_engagement_mm, 2)} мм.</p>` : ""}${t.deck_edge_support ? G("house_1", 12, "АР‑11 · слои кровли") : G("house_2", 22, "КД‑2 · план диагоналей")}` : ""}
 ${t.post_base_plate ? `<div class="buttons-row">${G("house_2", 23, "КД‑3 · исходный узел")}<a href="${V(I.roof_frame.stair_base_plate.catalogue_url)}" target="_blank" rel="noopener">Каталог NP20/80/240</a></div>` : ""}
 ${t.lvl_trial ? `<p>По КД‑4 ${t.lvl_trial.source_section_mm.join(" × ")} мм. В сцене цельный брус без нахлёста. Длина заводской заготовки ${U(t.lvl_trial.catalogue_blank_mm)} мм.</p><a href="${V(t.lvl_trial.source_url)}" target="_blank" rel="noopener">Сортамент Ultralam R</a>` : ""}
 ${ie ? `<p>Контакт с Пм 1 в модели · ${U(ie.area_mm2, 1)} из ${U(ie.sole_area_mm2, 1)} мм² подошвы.${ie.plan_gap_mm ? ` До плиты в плане ${U(ie.plan_gap_mm, 1)} мм.` : ""}</p>${G("house_2", 12, "КЖ-7 · Пм 1")}` : ""}
 ${ae ? `<p>Проекция подошвы на первый этаж · ${U(ae.area_mm2)} мм².</p>
 ${ae.hits.length ? `<ul class="tiny">${ae.hits.map((e) => `<li>${V(e.label)} · ${U(e.area_mm2)} мм²</li>`).join("")}</ul>` : "<p>Под проекцией нет стены.</p>"}
 <p class="tiny">Передача нагрузки через плиту требует расчёта.</p>
 ${G("house_1", 4, "АР‑3 · первый этаж")}${ae.hits.some((e) => e.collection === "lintel_envelopes") ? G("house_2", 16, "КЖ‑11 · перемычки") : ""}` : ""}
 ${t.dormer_upper_bearing_id ? `<p>${V(t.coordinate_rule)}</p>` : ""}
 ${t.shim_fit ? `<p>Примерочная деталь. Толщина получена из размера 75 мм на КД‑3. Рабочее соединение требует расчёта.</p>${G("house_2", 23, "КД‑3 · затяжка")}` : ""}
 ${t.eave_cleat || t.eave_cleat_id ? `<div class="buttons-row"><button data-roof-detail="eave">Карнизный стык в 3D</button>${G("house_2", 23, "КД‑3 · сечение 1–1")}</div>` : ""}
 ${t.diagonal_cleat || t.diagonal_cleat_id ? `<div class="buttons-row">${G("house_2", 22, "КД‑2 · узел 1 и сечение а–а")}</div>` : ""}
 ${t.eave_hanger_end_cut ? `<p>Отступ торца под подвес ${U(t.eave_hanger_end_cut.metal_allowance_mm, 1)} мм.</p>
 <button data-frame-stock-member="${V(t.eave_hanger_end_cut.beam_id)}">Карнизная балка</button>` : ""}
 ${n.length ? `<div class="buttons-row">${n.map((e) => `<button data-frame-stock-member="${V(e.id)}">${V(e.label)}</button>`).join("")}</div>` : ""}
 ${oe?.shim_id ? `<p>Между прогонами ${U(oe.clear_height_mm)} мм. Под стойкой показана опорная прокладка ${U(oe.shim_thickness_mm)} мм.</p>
 <button data-frame-stock-member="${V(oe.shim_id)}">Прокладка под стойкой</button>` : t.source_length_open_joint ? `<p>Просвет между опорами ${U(oe.clear_height_mm)} мм. Полная длина по КД-4 — ${U(oe.source_length_mm)} мм. Стойка пересекает прогон на ${U(oe.source_excess_mm)} мм. Посадка требует рабочего разреза.</p>` : ""}
 ${t.ridge_cap_id ? `<button data-frame-stock-member="${V(t.ridge_cap_id)}">Вкладыш под диагоналями</button>` : ""}
 ${t.ridge_bearing_cap?.axial_contact ? "<p>Торцевой упор в прогон 7 · 120 × 30 мм. Остальная торцевая поверхность отступает на 3 мм.</p>" : ""}
 ${se ? `<p>Под стойкой 13. Ось X = ${U(t.a_mm[0])} мм, низ +${U(t.datum_mm / 1e3, 3)} м. Просвет до ВК-2 ${U(se.shaft_clearance_mm)} мм. Торец у Г укорочен на ${U(se.south_end_trim_mm)} мм для просвета до стропила.</p>${G("house_2", 22, "КД-2 · прогон 19")}${G("house_2", 12, "КЖ-7 · ВК-2")}` : ""}
 ${ce ? `<p>Низ бруса в 3D · +${(ce.bottom_mm / 1e3).toFixed(3).replace(".", ",")} м. ${V(t.coordinate_rule)}</p>${G("house_2", 22, "КД-2 · выноска позиции 21")}${G("house_1", ce.axis === 1 ? 10 : 5, ce.axis === 1 ? "АР-9 · разрез у лестницы" : "АР-4 · стена по оси Г")}` : ""}
 ${le ? `<p>Горизонтальная площадка по верху прогона 8 на +${U(le.top_mm / 1e3, 3)} м. Глубина подрезки поперёк сечения до ${U(le.depth_normal_mm, 2)} мм.</p>${G("house_2", 23, "КД-3 · сечение гаражного конька")}` : ""}
 ${t.stock_span_mm ? "<p>После отвесного запила нижний торец ограничен длиной заготовки 3400 мм по КД-4.</p>" : ""}
 ${ue ? `<p>Брус сдвинут вдоль ендовы на ${U(ue.advance_mm, 2)} мм до оси мауэрлата. Глубина запила поперёк сечения до ${U(ue.depth_normal_mm, 2)} мм.</p>` : ""}
 ${ye?.post_id ? `<p>От оси стойки 18 до нижнего торца ${U(ye.axis_overhang_mm, 1)} мм вдоль бруса.</p>` : ""}
 ${be ? `<p>Подошва на мауэрлате над Мп 2. При выносе внутрь от опоры требуется крепление от поворота.</p>${G("house_2", 15, "КЖ-10 · Мп 2")}` : ""}
 ${de ? `<p>Просвет до ВК‑1 в 3D · ${U(de.clearance_mm)} мм.</p><p>${V(t.coordinate_rule)}</p>${G("house_1", 20, "АР-19 · ВК-1")}` : ""}
 ${fe ? `<p>Просвет до ВК‑3 в 3D · ${U(fe.clearance_mm)} мм. Ось ряда по цепи КД‑2 · ${U(fe.source_axis_mm)} мм. Ось в сцене · ${U(fe.model_axis_mm)} мм.</p>${G("house_1", 22, "АР-21 · ВК-3")}` : ""}
 ${pe ? `<p>Ось дополнительного ряда у северной границы ВК‑2 · ${U(pe.axis_mm)} мм. Просвет до кирпича ${U(pe.clearance_mm)} мм.</p>${G("house_1", 21, "АР-20 · ВК-2")}` : ""}
 ${r ? `<p>Высоты по краям ${r.edge_heights_mm.map((e) => U(e, 2)).join(" и ")} мм. Подошва на продольном брусе, наклонная грань под ${r.diagonal_id ? "ендовой" : "стропилом"}.</p>` : ""}
 ${ge ? `<p>Нижний конец поднят на ${U(he.eave_raise_mm, 1)} мм. Глубина запила поперёк бруса ${U(ge.normal_cut_mm, 2)} мм. Площадка опирания на боковой мауэрлат ${U(ge.horizontal_bearing_mm2, 1)} мм². Отметка у конька сохранена.</p>` : ""}
 ${ve ? `<p>Верх пояса по КЖ-10 и низ бруса в сцене · +${U(ve.belt_top_mm / 1e3, 3)} м. Верх бруса · +${U(ve.beam_top_mm / 1e3, 3)} м. КД-2 указывает +${U(ve.plan_elevation_mm / 1e3, 3)} м без уточнения грани.</p>` : ""}
 ${Oe ? `<p>За торцом Мп 2 · ${U(Oe.length_mm)} мм до кромки ската по АР-8. В кладке на этом участке предусмотрен показанный в 3D просвет ${U(Oe.clearance_mm)} мм.</p>${G("house_1", 9, "АР-8 · кромка ската")}` : ""}
 ${_e ? `<p>${V(t.coordinate_rule)} Высота по оси до скоса · ${U(_e.top_at_axis_mm - t.a_mm[2], 1)} мм.</p>${G("house_2", 12, "КЖ-7 · Пм 1")}` : ""}
 ${t.family === "ties" ? `<p>По КД-3 между наружными гранями пары ${U(2 * t.width_mm + H("roof.tie.clear_gap"))} мм.</p>${G("house_2", 23, "КД-3 · затяжка")}<button data-roof-tie-materials>Крепёж затяжек гаража</button>` : ""}
 ${xe ? `<p>Ось первой пары по цепи КД-2 · Y = ${U(t.joint_row_mm)} мм. Просвет от доски до фронтона ${U(xe.wall_gap_mm, 1)} мм.</p>` : ""}
 ${Se ? `<p>Ось ряда по КД-2 · Y = ${U(t.grid_coordinate_mm)} мм. До кладки по плану АР-4 в сцене ${U(Se.plan_clearance_mm)} мм. По цепи разреза АР-10 расчётный просвет ${U(Se.section_clearance_mm)} мм.</p>${G("house_1", 5, "АР-4 · план")}${G("house_1", 11, "АР-10 · разрез")}` : ""}
 ${Ce ? `<p>Низ +${U(Ce.bottom_mm / 1e3, 3)} м. ${Te ? "На КД-2 опора внутреннего конца не обозначена." : `Подошва на стойке 17 · ${U(Ce.post_area_mm2)} мм².`} На фронтоне ${we ? `контакт с AAC ${U(we.aac_area_mm2)} из ${U(we.nominal_area_mm2)} мм²` : `${U(Ce.wall.horizontal_area_mm2)} мм²`}.</p>${we ? "<button data-dormer-fronton-seats>Подошва и ПР-1</button>" : ""}<p>${V(t.coordinate_rule)}</p>${G("house_1", 5, "АР-4 · фронтон")}` : ""}
 ${Ee ? `<p>Ось ниже кровельной поверхности на ${U(Ee.axis_drop_mm, 2)} мм по вертикали. Верх бруса подогнан к плоскости под контрбрусками.</p>` : ""}
 ${De ? `<p>Ось по КД-2 X = ${U(De.source_axis_mm)} мм. В сцене ряд смещён на ${U(De.inward_shift_mm)} мм к середине ската, на X = ${U(De.model_axis_mm)} мм. Шаг до соседнего ряда ${U(De.neighbour_spacing_mm)} мм.</p><p>Глубина запила поперёк доски ${U(t.plate_seats[0].depth_normal_mm, 2)} мм.</p>` : ""}
 <p>${V(t.note)}</p>${t.family === "rafters" && t.plate_seats ? `<p>Длина площадки в модели ${t.plate_seats.map((e) => U(e.bearing_mm, 2)).join(" / ")} мм. Расчётная длина опирания и крепёж остаются открытыми.</p>` : ""}${t.ridge_cut && t.family === "rafters" ? "<p>Торец в 3D доведён до вертикальной плоскости конька. Узел опирания на прогон требует проверки.</p>" : ""}<div class="hash">${V(t.id)}<br>А = ${l.a_mm.map((e) => U(e, 3)).join(" / ")}<br>Б = ${l.b_mm.map((e) => U(e, 3)).join(" / ")} мм</div>
 <div class="buttons-row">${G("house_2", 22, "КД-2 · план")}${t.hold_down_fit ? "" : G("house_2", 24, "КД-4 · ведомость")}${t.hold_down_fit || t.support_id || t.plate_seats ? G("house_2", 15, "КЖ-10 · Мп 2") : ""}${t.hold_down_fit || t.plate_seats ? G("house_2", 23, "КД-3 · сечения") : ""}</div>${t.input_fact_ids.map((e) => W(e, R.get(e)?.label)).join("<br>")}
 </details>`, h && Ya(t, l, m);
}
function fo() {
	B("inspector").innerHTML = "<h3>Деталь каркаса</h3><p class=\"muted\">Выберите деталь в сцене или в списке. Здесь появятся её эскиз и размеры.</p>";
}
function po() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame.garage_valley_upper_takeoff, t = (t) => `<button data-roof-detail="${V(e.detail_id)}" data-roof-detail-part="${V(t.id)}">${V(t.label)} · 3D</button>`;
		K("КД-2 / КД-3 / КД-4", "Верхний башмак гаражной ендовы", `
   <p>В локальной сборке ${e.steel_count} стальных деталей. Масса по полным телам FreeCAD ${U(e.steel_mass_kg, 3)} кг при ${U(e.density_kg_m3)} кг/м³. Шесть болтов М12 крепят башмак к прогону № 8. Два посадочных болта с резьбой М14 удерживают ендову.</p>
   <div class="table-wrap"><table data-garage-upper-shoe-rows><thead><tr><th>Деталь</th><th>Размеры</th><th>Шт.</th><th>Масса, кг</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th><details><summary>${V(e.label)}</summary><div class="buttons-row">${e.parts.map(t).join("")}</div></details></th><td>${V(e.size)}</td><td>${e.count}</td><td>${U(e.mass_kg, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <details><summary>Координаты болтов в прогоне</summary><div class="table-wrap"><table data-garage-upper-shoe-axes><thead><tr><th>Брус</th><th>Y, мм</th><th>Z, мм</th></tr></thead><tbody>
   ${e.purlin_bolts.map((e) => `<tr><td>${e.beam === "lower" ? "Нижний" : "Верхний"}</td>${e.yz_mm.map((e) => `<td>${U(e)}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div></details>
   <p>В поздней примерке пересверлены обе щеки и заменены восемь деталей двух креплений ендовы. Монтажные пластины, полка и крепёж прогона совпадают с ранней сборкой.</p>
   <p>Во FreeCAD сверены ${e.weld_contacts.length} стыков деталей. Рабочие размеры швов и усиление древесины остаются открытыми.</p>
   <div class="buttons-row"><button data-roof-detail="${V(e.detail_id)}">Башмак в 3D</button>${G("house_2", 22, "КД-2 · план")}${G("house_2", 23, "КД-3 · сечение 2–2")}${G("house_2", 24, "КД-4 · ведомость")}</div>`);
	});
}
function mo(e) {
	return z(["roof-frame", "facts"], () => {
		let t = I.roof_frame.east_bay_steel_overhang_takeoff, n = t.regions.find((t) => t.member_id === e), r = t.regions.find((e) => e !== n), i = n.rows.filter((e) => e.id.startsWith("rod-")).flatMap((e) => e.parts).sort((e, t) => e.axis_xy_mm[0] - t.axis_xy_mm[0] || e.axis_xy_mm[1] - t.axis_xy_mm[1]), a = (e) => `<details><summary>${V(e.label)}</summary><div class="buttons-row">${e.parts.map((e) => `<button data-roof-detail="${V(n.detail_id)}" data-roof-detail-part="${V(e.id)}">${V(e.label)} · 3D</button>`).join("")}</div></details>`, o = (e, t) => `<div class="table-wrap"><table ${t ? "data-bay-steel-rows" : "data-bay-underside-rows"}><thead><tr><th>Деталь</th><th>Размеры</th><th>Шт.</th><th>Обмер</th></tr></thead><tbody>
   ${e.map((e) => `<tr><th>${t ? a(e) : V(e.label)}</th><td>${V(e.size)}</td><td>${e.count}</td><td>${U(e.mass_kg ?? e.quantity, 3)} ${e.kind === "grout" ? "мл" : "кг"}</td></tr>`).join("")}
   </tbody></table></div>`;
		K("КД-2 / КД-4 / КЖ-10", `${n.title} стальная опора восточного выступа`, `
   <p>Стальная опора в крупном плане. ${n.counts.steel} детали и ${n.counts.weld} тел швов дают ${U(n.steel_mass_kg, 3)} кг по FreeCAD. Четыре тела подливки и заделки дают ${U(n.grout_ml, 3)} мл. В общем каркасе показан деревянный мауэрлат.</p>
   ${o(n.rows, !0)}
   <details><summary>Координаты тяг М16</summary><div class="table-wrap"><table data-bay-steel-anchors><thead><tr><th>X, мм</th><th>Y, мм</th><th>Длина, мм</th><th>Заделка, мм</th><th>Доступ</th></tr></thead><tbody>
   ${i.map((e) => `<tr>${[
			...e.axis_xy_mm,
			e.length_mm,
			e.embedment_mm
		].map((e) => `<td>${U(e)}</td>`).join("")}<td>${e.access_before_gable ? "До закрытия фронтона" : "—"}</td></tr>`).join("")}
   </tbody></table></div></details>
   <h3>Примерка нижнего крепления стропил</h3>
   <p>Стропила № ${n.underside.rafters.join(", ")}. Добавлены 35 деталей и 40 тел швов массой ${U(n.underside.new_parts_mass_kg, 3)} кг. Верхняя накладка в этой сборке удлинена до ${U(n.underside.cap.length_mm)} мм. Прибавка массы накладки ${U(n.underside.cap.added_mass_kg, 3)} кг.</p>
   ${o(n.underside.rows, !1)}
   <p>Рабочее крепление стропил, анкеровка, швы и закупочный расход материалов требуют уточнения.</p>
   <div class="buttons-row"><button data-roof-detail="${V(n.detail_id)}">Опора в 3D</button><button data-bay-steel-takeoff="${V(r.member_id)}">${V(r.title)} опора</button>${G("house_2", 22, "КД-2 · план")}${G("house_2", 15, "КЖ-10 · Мп 2")}</div>`);
	});
}
function ho(e) {
	return z(["roof-frame", "facts"], () => {
		let t = I.roof_frame[`garage_${e}_rail_takeoff`], n = e === "west", r = t.rows.filter((e) => e.id.startsWith("rod-")).flatMap((e) => e.parts).sort((e, t) => e.axis_xy_mm[1] - t.axis_xy_mm[1] || e.axis_xy_mm[0] - t.axis_xy_mm[0]), i = (e) => n ? `<details><summary>${V(e.label)}</summary><div class="buttons-row">${e.parts.map((e) => `<button data-roof-detail="${V(t.detail_id)}" data-roof-detail-part="${V(e.id)}">${V(e.label)} · 3D</button>`).join("")}</div></details>` : V(e.label), a = ([e, t]) => `X = ${U(e)} мм, Y = ${U(t)} мм`;
		K("КД-4 / КЖ-10", `${n ? "Западная" : "Восточная"} карнизная балка гаража`, `
   <p>${n ? "Удлинённая сборка с дальней тягой." : "Локальная сборка со скруглёнными карманами R6."} ${t.counts.steel} стальных деталей и ${t.counts.weld} тел швов дают ${U(t.steel_mass_kg, 3)} кг по FreeCAD. Объём подливки и заделки ${U(t.grout_ml, 3)} мл. В общем каркасе на этом участке показан деревянный мауэрлат.</p>
   <div class="table-wrap"><table data-garage-${e}-rail-rows><thead><tr><th>Деталь</th><th>Размеры</th><th>Шт.</th><th>Обмер</th></tr></thead><tbody>
   ${t.rows.map((e) => `<tr><th>${i(e)}</th><td>${V(e.size)}</td><td>${e.count}</td><td>${U(e.mass_kg ?? e.quantity, 3)} ${e.kind === "grout" ? "мл" : "кг"}</td></tr>`).join("")}
   </tbody></table></div>
   <details><summary>Координаты тяг М16</summary><div class="table-wrap"><table data-garage-${e}-rail-anchors><thead><tr><th>X, мм</th><th>Y, мм</th><th>Длина, мм</th><th>Заделка, мм</th></tr></thead><tbody>
   ${r.map((e) => `<tr>${[
			...e.axis_xy_mm,
			e.length_mm,
			e.embedment_mm
		].map((e) => `<td>${U(e)}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div></details>
   ${n ? `<p>Дальняя тяга стальной сборки на ${a(t.far_anchor_xy_mm)}. При этой раскладке исключается пробный анкер деревянного мауэрлата на ${a(t.superseded_timber_anchor.axis_xy_mm)}. Площадка под стропилом № 56 составляет ${U(t.rafter56_seat_mm2, 2)} мм².</p>` : ""}
   <p>Рабочая анкеровка, местная арматура Мп 2, сварка и закупочный расход материалов открыты.</p>
   <div class="buttons-row">${n ? `<button data-roof-detail="${V(t.detail_id)}">Стальная опора в 3D</button>` : "<button data-garage-pivot-takeoff>Ведомость поворотной опоры</button>"}${G("house_2", 15, "КЖ-10 · Мп 2")}${G("house_2", 24, "КД-4 · мауэрлат")}</div>`);
	});
}
function go() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame.garage_valley_pivot_takeoff, { rail: t, hanger: n } = e, r = (t, n) => `<button data-roof-detail="${V(e.detail_id)}" data-roof-detail-part="${V(t)}">${V(n)} · 3D</button>`, i = t.nearby_anchors.find((e) => e.superseded), a = ([e, t]) => `X = ${U(e)} мм, Y = ${U(t)} мм`;
		K("КД-2 / КД-4 / КЖ-10", "Поворотная опора ендовы поз. 4", `
   <p>Локальная примерка. ${e.count} стальных деталей, ${U(e.mass_kg, 3)} кг по полным телам FreeCAD при ${U(e.density_kg_m3)} кг/м³. ${n.shared_count} деталей относятся к замене крепления подвеса № 47. Четыре шайбы под головками используются в обеих сборках.</p>
   <div class="table-wrap"><table data-garage-pivot-rows><thead><tr><th>Деталь</th><th>Размеры</th><th>Шт.</th><th>Масса, кг</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th><details><summary>${V(e.label)}</summary><div class="buttons-row">${e.parts.map((e) => r(e.id, e.label)).join("")}</div></details></th><td>${V(e.size)}</td><td>${e.count}</td><td>${U(e.mass_kg, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Карнизная балка, её плита с вырезами, анкеры и подливка показаны как окружение опоры. Тяга М16 на ${a(i.axis_xy_mm)} относится к ранней раскладке. В поздней примерке её заменяют две оси на ${t.replacement_axes_xy_mm.map(a).join(" и ")}.</p>
   <div class="buttons-row">${r(i.id, "Ось ранней раскладки")}<button data-rafter47-hanger-takeoff>Ведомость подвеса № 47</button><button data-garage-east-rail-takeoff>Ведомость карнизной балки</button>${G("house_2", 15, "КЖ-10 · Мп 2")}</div>
   <p>Рабочие швы, выбор опоры, анкеры и расход материалов требуют уточнения.</p>`);
	});
}
function _o() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame.garage_rafter47_hanger_takeoff, t = (e, t, n) => `<button data-roof-detail="${V(e)}" data-roof-detail-part="${V(t)}">${V(n)} · 3D</button>`, n = e.local_pivot;
		K("КД-2 / КД-4", "Подвес стропила № 47", `
   <p>В общем каркасе ${e.steel_count} стальных деталей. Масса тел ${U(e.steel_mass_kg, 3)} кг при ${U(e.density_kg_m3)} кг/м³. В том числе подвес с болтами и шайбами без винтов усиления ${U(e.hardware_mass_kg, 3)} кг.</p>
   <div class="table-wrap"><table data-rafter47-hanger-rows><thead><tr><th>Деталь</th><th>Размеры</th><th>Шт.</th><th>Масса, кг</th></tr></thead><tbody>
   ${e.rows.map((n) => `<tr><th><details><summary>${V(n.label)}</summary><div class="buttons-row">${n.parts.map((n) => t(e.detail_id, n.id, n.label)).join("")}</div></details></th><td>${V(n.size)}</td><td>${n.count}</td><td>${U(n.mass_kg, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>В локальной поворотной опоре накладки входят в две боковые тяги. Четыре болта ендовы заменены осями Ø12,5 мм с резьбой М12 в тех же отверстиях Ø13 мм. С ними применены втулки под гайки.</p>
   <div class="buttons-row">${t(n.detail_id, n.shared_plates[0].replacement_id, "Внутренняя тяга")}${t(n.detail_id, n.shared_axes[0].replacement_id, "Первая ось")}<button data-garage-pivot-takeoff>Ведомость поворотной опоры</button></div>
   <p>В локальной модели с разделкой кромок ${e.local_welds.parts.length} швов с ${U(e.local_welds.mass_kg, 3)} кг наплавленного металла. Технология провара, расход материалов и окончательное решение по опоре открыты.</p>
   <div class="buttons-row">${G("house_2", 22, "КД-2 · план")}${G("house_2", 24, "КД-4 · древесина")}</div>`);
	});
}
function vo() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame, t = e.vk2_support_takeoff, n = e.vk2_support_details, r = V(t.detail_id), i = (e) => `<button data-roof-detail="${r}" data-roof-detail-part="${V(e.id)}">${V(e.label)} · 3D</button>`;
		K("КД-2 / КЖ-10", "Опоры ЛВЛ у ВК-2", `
   <p>Локальная примерка двух опор. ${t.steel_count} стальных тел с учётом восьми швов, ${U(t.steel_mass_kg, 3)} кг по геометрии при ${U(t.density_kg_m3)} кг/м³.</p>
   ${t.regions.map((e) => `<h3>${V(e.title)}</h3><div class="table-wrap"><table><thead><tr><th>Деталь</th><th>Размеры</th><th>Количество</th><th>Масса, кг</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th><details><summary>${V(e.label)}</summary><div class="buttons-row">${e.parts.map(i).join("")}</div></details></th><td>${V(e.size)}</td><td>${U(e.quantity, 3)} ${vf(e.unit)}</td><td>${U(e.mass_kg, 3)}</td></tr>`).join("")}</tbody></table></div>`).join("")}
   <p>Подливка толщиной ${U(t.grout.thickness_mm)} мм, ${U(t.grout.volume_ml, 3)} мл по геометрии. Северные прокладки в примерке 7 мм, рабочую толщину определяют по фактическому ЛВЛ.</p>
   <p>Рабочие швы, расход сварочных и анкерных материалов, подливка для закупки и арматура Мп 2 требуют уточнения.</p>
   <div class="buttons-row">${i(t.grout)}<button data-roof-detail="${V(n.ridge_detail_id)}">Конёк в 3D</button><button data-roof-detail="${V(n.eave_detail_id)}">Карниз в 3D</button>${G("house_2", 22, "КД-2 · план")}${G("house_2", 15, "КЖ-10 · Мп 2")}</div>`);
	});
}
function yo() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame, t = e.lvl_stock_takeoff, n = e.comparisons.find((e) => e.position === "1"), r = (e) => e.detail_id ? `<button data-roof-detail="${V(e.detail_id)}" data-roof-detail-part="${V(e.part_id)}">${V(e.label)} · 3D</button>` : J === "frame" ? `<button data-frame-stock-member="${V(e.member_id)}">${V(e.label)} · 3D</button>` : V(e.label), i = t.rows.find((e) => e.member_id === "rafter-89").detail_id;
		K("КД-2 / КД-4", "Цельные стропила ЛВЛ", `
   <p>В общем каркасе ${t.board_count} оси досок 50 × 200 мм суммарной длиной ${U(t.board_axis_length_m, 3)} м и один ЛВЛ № 90. КД-4 сохраняет ${U(n.source_quantity)} м для позиции 1.</p>
   <div class="table-wrap"><table><thead><tr><th>Ряд</th><th>Схема</th><th>Y, мм</th><th>Длина вдоль волокон, мм</th><th>Чистый объём, м³</th><th>Заготовка, мм</th></tr></thead><tbody>
   ${t.rows.map((e) => `<tr><th>${r(e)}</th><td>${e.status === "current_frame" ? "Общий каркас" : "Локальная замена доски"}</td><td>${U(e.station_y_mm)}</td><td>${U(e.finished_length_mm, 2)}</td><td>${U(e.net_volume_m3, 6)}</td><td>${e.section_mm.join(" × ")} × ${U(e.blank_mm)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Для № 89 и ряда у ВК-2 в общей сцене сохранены доски 50 × 200 мм. Чистые объёмы ЛВЛ учитывают запилы и отверстия по соответствующим телам.</p>
   <div class="buttons-row">${t.plates89.map((e) => `<button data-roof-detail="${V(i)}" data-roof-detail-part="${V(e.id)}">${V(e.label)} · ${e.size_mm.join(" × ")} мм</button>`).join("")}${G("house_2", 22, "КД-2 · план")}${G("house_2", 24, "КД-4 · ведомость")}</div>
   <p>Крепление пластин и удержание стропила № 89 остаются открытыми.</p>`);
	});
}
function bo() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame.south_fronton_hold_down_takeoff, t = V(e.detail_id), n = e.grout, r = (e) => e.map((e) => `<button data-roof-detail="${t}" data-roof-detail-part="${V(e.id)}">${V(e.label)} · 3D</button>`).join("");
		K("АР-4 / КД-2 / КЖ-7 / КЖ-10", "Крепление трёх брусьев над ОК-8", `
   <p>Локальная примерка для прежнего проёма 1200 мм. У проёма шириной 1260 мм требуется повторно проверить опоры и крепления.</p>
   <p>${e.steel_count} стальных деталей, ${U(e.steel_mass_kg, 3)} кг по чистым объёмам при ${U(e.density_kg_m3)} кг/м³. Низ поперечины на ${U(e.window_gap_mm)} мм выше верха проёма в модели.</p>
   <div class="table-wrap"><table><thead><tr><th>Деталь</th><th>Размеры</th><th>Штук</th><th>Масса, кг</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th><details><summary>${V(e.label)}</summary><div class="buttons-row">${r(e.parts)}</div></details></th><td>${V(e.size)}</td><td>${e.count}</td><td>${U(e.mass_kg, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <details><summary>${V(n.label)} · ${U(n.volume_ml, 3)} мл по геометрии</summary><p>${V(n.size)}. Закупочный расход и потери при инъекции открыты.</p><div class="buttons-row">${r(n.parts)}</div></details>
   <p>Открыты параметры сварных швов, положение арматуры Пм 1, рабочие длины резьбы, класс крепежа и монтажный зазор над окном.</p>
   <div class="buttons-row"><button data-roof-detail="${t}">Весь узел в 3D</button>${G("house_1", 5, "АР-4 · ОК-8")}${G("house_2", 22, "КД-2 · каркас")}${G("house_2", 12, "КЖ-7 · Пм 1")}${G("house_2", 15, "КЖ-10 · Мп 2")}</div>`);
	});
}
function xo() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame.east_bay_valley_shoe_takeoff, t = V(e.detail_id), n = (e) => `<button data-roof-detail="${t}" data-roof-detail-part="${V(e.id)}">${V(e.label)} · 3D</button>`;
		K("КД-2 / КД-4", "Башмак северной ендовы у прогона № 10", `
   <p>${e.count} деталей в проверочной сборке, ${U(e.mass_kg, 3)} кг по чистым объёмам стали при ${U(e.density_kg_m3)} кг/м³.</p>
   <div class="table-wrap"><table><thead><tr><th>Деталь</th><th>Размеры</th><th>Штук</th><th>Масса, кг</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th><details><summary>${V(e.label)}</summary><div class="buttons-row">${e.parts.map(n).join("")}</div></details></th><td>${V(e.size)}</td><td>${e.count}</td><td>${U(e.mass_kg, 3)}</td></tr>`).join("")}</tbody></table></div>
   <p>Толщина полки в модели ${U(e.seat_thickness_mm.vertical, 3)} мм по вертикали и ${U(e.seat_thickness_mm.normal, 3)} мм по нормали к её плоскости. Толщина заготовки, длины и катеты швов, класс и гладкая часть болтов остаются открытыми.</p>
   <div class="buttons-row"><button data-roof-detail="${t}">Весь башмак в 3D</button>${G("house_2", 22, "КД-2 · план кровли")}${G("house_2", 24, "КД-4 · древесина")}</div>`);
	});
}
function So() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame, t = e.east_purlin10_screw_takeoff, n = V(t.detail_id), r = (e) => `<button data-roof-detail="${n}" data-roof-detail-part="${V(e.id)}">№ ${Number(e.id.slice(4))} · 3D</button>`;
		K("КД-2 / КД-4", "Перекрёстные винты прогона № 10", `
   <p>${t.count} винтов ${V(t.article)} Ø${U(t.diameter_mm)} × ${U(t.length_mm)} мм. ${t.stations_x_mm.length} пар, угол ${U(t.angle_to_grain_deg)}° к волокнам, шаг ${t.pitch_range_mm.map((e) => U(e)).join("–")} мм. Предварительное сверление в хвойной древесине Ø${U(t.predrill_softwood_mm)} мм.</p>
   <p>Кладка фронтона перекрывает прямой подход по пробному габариту к ${t.blocked_access_count} винтам. Сборка предполагает соединение двух брусьев до их установки. Размеры выемок под головки и допуски открыты.</p>
   <div class="buttons-row"><button data-roof-detail="${n}">Вся раскладка в 3D</button><button data-roof-detail="${V(e.east_bay_valley_upper_detail)}">Башмак ендовы</button>${G("house_2", 22, "КД-2 · план")}${G("house_2", 24, "КД-4 · древесина")}</div>
   <div class="table-wrap"><table><thead><tr><th>X пары, мм</th><th>Южный винт</th><th>Северный винт</th><th>Подход перекрыт, шт.</th></tr></thead><tbody>
   ${t.stations_x_mm.map((e, n) => {
			let i = t.screws.slice(2 * n, 2 * n + 2);
			return `<tr><th>${U(e)}</th><td>${r(i[0])}</td><td>${r(i[1])}</td><td>${i.filter((e) => e.fronton_access_blocked).length || "—"}</td></tr>`;
		}).join("")}
   </tbody></table></div>`);
	});
}
function Co() {
	return z(["roof-frame", "facts"], () => {
		let e = I.roof_frame.east_post14_takeoff, t = e.anchor_trial, n = (e, t) => `<button data-roof-detail="${V(e.detail_id)}" data-roof-detail-part="${V(t.id)}">${V(t.label)} · 3D</button>`, r = e.ends.flatMap((e) => e.rows.map((t) => `<tr>
   <th><details><summary>${V(t.label)}</summary><p>${V(t.note)}</p><div class="buttons-row">${t.parts.map((t) => n(e, t)).join("")}</div></details></th>
   <td>${V(e.label)}</td><td>${V(t.size)}</td><td>${t.count}</td><td>${t.mass_kg === null ? "—" : U(t.mass_kg, 2)}</td></tr>`));
		K("КД-2 / КД-3 / КД-4 / КЖ-7", "Крепёж восточной стойки № 14", `
   <p>У подошвы стойки учтено ${e.part_count} деталей. Верхнее сопряжение с прогоном № 10 остаётся открытым. Масса уголков рассчитана по геометрии при плотности ${U(e.steel_density_kg_m3)} кг/м³.</p>
   <div class="table-wrap"><table><thead><tr><th>Деталь</th><th>Стык</th><th>Размеры</th><th>Штук</th><th>Масса, кг</th></tr></thead><tbody>${r.join("")}</tbody></table></div>
   <p>Оси X = ${t.axes_mm.map((e) => e[0]).join(" и ")} мм, Y = ${U(t.axes_mm[0][1])} мм уже учтены в обмере лежней. Примерка на отрыв использует ${V(t.product)} с заделкой ${U(t.embedment_mm)} мм.</p>
   <p>Открытые количества для рабочего узла</p><ul>${t.open_items.map((e) => `<li>${V(e.label)}</li>`).join("")}</ul>
   <div class="buttons-row">${e.ends.map((e) => `<button data-roof-detail="${V(e.detail_id)}">${V(e.label)} · 3D</button>`).join("")}
   ${G("house_2", 22, "КД-2 · каркас")}${G("house_2", 23, "КД-3 · узел")}${G("house_2", 24, "КД-4 · ведомость")}${G("house_2", 12, "КЖ-7 · Пм 1")}</div>`);
	});
}
function wo() {
	return z(["roof-frame", "facts"], () => {
		let { rows: e, quantities: t } = I.roof_frame.garage_tie_takeoff, { bolt: n, washer: r, nut: i } = I.roof_frame.garage_tie_fastener, a = [
			["Болты М" + n.diameter_mm + " × " + n.length_mm, t.bolts],
			[`Шайбы ${r.side_mm} × ${r.side_mm} × ${r.thickness_mm} мм`, t.washers],
			[`Гайки М${n.diameter_mm} · высота ${U(i.height_mm, 1)} мм`, t.nuts],
			["Стальные прокладки 220 × 65 × 12,5 мм", t.shims]
		], o = /* @__PURE__ */ new Map();
		for (let t of e) o.has(t.station_mm) || o.set(t.station_mm, []), o.get(t.station_mm).push(t);
		let s = (e) => `<button data-roof-tie-variant="${V(e.rafter_id)}">Стропило № ${V(e.rafter_id.split("-").at(-1))} · 3D</button>`;
		K("КД-2 / КД-3", "Крепёж затяжек гаража", `
   <p>На КД-3 показан болт М16. В модельной примерке по два болта на стык, две шайбы и одна гайка на болт. Прокладки заполняют промежутки по обе стороны стропила.</p>
   <table><thead><tr><th>Деталь</th><th>В примерке, шт.</th></tr></thead><tbody>
   ${a.map(([e, t]) => `<tr><th>${e}</th><td>${t}</td></tr>`).join("")}</tbody></table>
   <div class="table-wrap"><table><thead><tr><th>Ось Y, мм</th><th>Западный стык</th><th>Восточный стык</th></tr></thead><tbody>
   ${[...o].map(([e, t]) => `<tr><th>${U(e)}</th>${t.map((e) => `<td>${s(e)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
   <p>Общая толщина пакета ${U(e[0].stack_mm)} мм. У первого ряда от конца стержня до плоскости фронтона ${U(e[0].tip_to_fronton_mm, 1)} мм. Усилия, отступы, допуски отверстий и доступ инструмента остаются открытыми.</p>
   <div class="buttons-row">${G("house_2", 22, "КД-2 · схема")}${G("house_2", 23, "КД-3 · узел")}${G("house_2", 24, "КД-4 · ведомость")}</div>`);
	});
}
function To() {
	return z([
		"facts",
		"roof-frame",
		"structure"
	], () => {
		let e = I.roof_frame.bed_takeoff, t = A().id;
		K("КД-3 / КД-4 / КЖ-7", "Лежни на плите Пм 1", `
   <p>В деревянной части текущего каркаса ${e.rows.length} лежней. Их длина ${U(e.length_m, 2)} м, объём ${U(e.timber_m3, 3)} м³. В КД-4 указано ${U(e.source_length_m, 2)} п. м. Под коньком северного окна на лежень опирается деревянная стойка № 14.</p>
   <p>По КД-3 под лежнями ${e.waterproofing_layers} слоя гидроизоляции. Площадь одного слоя по всем подошвам ${U(e.contact_m2[t], 3)} м², двух слоёв ${U(e.waterproofing_m2[t], 3)} м². Материал и раскрой открыты.</p>
   <div class="table-wrap"><table><thead><tr><th>Деревянная опора</th><th>Длина, мм</th><th>Подошва на Пм 1, м²</th><th>Оси под перегородками</th></tr></thead><tbody>
   ${e.rows.map((e) => `<tr><th><button data-roof-bed-focus="${V(e.member_id)}">${V(e.label)} · 3D</button></th>
    <td>${U(e.length_mm)}</td><td>${U(e.contact_m2[t], 3)}</td><td>${e.anchors.filter((e) => e.partition_ids.length).length} из ${e.anchors.length}</td></tr>`).join("")}
   </tbody></table></div>
   <p>${e.anchor_count} осей Ø${U(e.anchor_diameter_mm)} с шагом ${U(e.anchor_spacing_mm)} мм. Перегородки перекрывают ${e.covered_anchor_count} оси сверху в текущей сборке. Рабочая глубина, сверление и усилия остаются открытыми.</p>
   <div class="buttons-row"><button data-roof-bed-focus="all">Все лежни · 3D</button>${G("house_2", 23, "КД-3 · узел")}${G("house_2", 24, "КД-4 · ведомость")}${G("house_2", 12, "КЖ-7 · плита")}</div>`);
	});
}
function Eo(e) {
	return B("source-dialog").close(), Object.assign(j, {
		family: "all",
		coverHidden: !0,
		selected: null,
		isolate: null
	}), $(L ? "roof" : "model", "frame", () => {
		let t = q, n = I.roof_frame.bed_takeoff, r = A().id;
		for (let e of t.layers.values()) e.visible = ["frame-beds", "slab2"].includes(e.id);
		t.layers.get("frame-beds").opacity = .28, t.layers.get("slab2").opacity = .2;
		function i(e, n, r) {
			return Y[e] = [n, r], t.addLayer(e, r, {
				visible: !0,
				order: 23,
				showEdges: !1
			});
		}
		let a = i("frame-bed-film", "Гидроизоляция под лежнями", [
			.16,
			.57,
			.52
		]), o = i("frame-bed-anchors", "Пробные оси анкеров", [
			.25,
			.34,
			.65
		]), s = i("frame-bed-covered", "Оси под перегородками", [
			.84,
			.28,
			.1
		]), c = e === "all" ? n.rows : n.rows.filter((t) => t.member_id === e);
		for (let e of c) {
			for (let i of e.contact_rects_mm[r]) t.face(a, Fo(i).map(([e, t]) => [
				e,
				t,
				n.slab_top_mm + .05
			]), [
				0,
				0,
				1
			], "roof:beds");
			for (let r of e.anchors) {
				let [e, i] = r.xyz_mm;
				t.tube(r.partition_ids.length ? s : o, [
					e,
					i,
					n.slab_top_mm
				], r.xyz_mm, n.anchor_diameter_mm / 2, 8, "roof:beds");
			}
		}
		for (let e of [
			a,
			o,
			s
		]) t.commitLayer(e);
		let l = c.flatMap((e) => e.footprint_mm);
		qa([...[0, 1].map((e) => (Math.min(...l.map((t) => t[e])) + Math.max(...l.map((t) => t[e]))) / 2), n.slab_top_mm], e === "all" ? 13e3 : 2600, {
			yaw: -.35,
			pitch: .85
		}), Q();
	});
}
function Do() {
	return z(["facts", "roof-frame"], () => {
		let e = I.roof_frame.batten_takeoff, t = e.layout, n = e.rows.filter((e) => e.family === "battens").flatMap((e) => e.pieces.filter((e) => e.supports.length < 2).map((t) => ({
			...t,
			member_id: e.member_id
		}))), r = {
			counter: "Контробрешётка",
			battens: "Обрешётка"
		}, i = (e) => e.model_volume_m3 == null ? "—" : U(e.model_volume_m3, 6);
		K("КД-2 / КД-3 / КД-4", "Обрешётка и контробрешётка", `
   <p>Объёмы сняты с тел в 3D после вырезов под окна, проходок и вентиляционных разрывов. Длины измерены между крайними точками каждой связной детали вдоль её волокон. Подкладки и крепёж относятся к своим узлам.</p>
   <div class="table-wrap"><table><thead><tr><th>Слой</th><th>Сечение КД-4, мм</th><th>Детали</th><th>Длина деталей, м</th><th>Объём в 3D, м³</th><th>Объём КД-4, м³</th></tr></thead><tbody>
   ${e.summary.map((e) => `<tr><th>${r[e.id]}</th><td>${e.section_mm.join(" × ")}</td><td>${e.pieces} <small>из них местных ${e.local_pieces}</small></td>
   <td>${U(e.piece_length_sum_m, 3)}</td><td>${i(e)}</td><td>${W(e.input_fact_ids.at(-1), _f(e.input_fact_ids.at(-1)))}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Шаг досок ${U(t.horizontal_step_mm)} мм в плане соответствует ${t.slope_distance_range_mm.map((e) => U(e, 2)).join("–")} мм вдоль ската. При шаге ${U(t.comparison_slope_step_mm)} мм вдоль ската укрупнённая оценка по чистой площади ${U(t.comparison_net_roof_m2, 3)} м² даёт ${U(t.comparison_continuous_volume_m3, 6)} м³. Рабочий шаг и раскрой остаются открытыми.</p>
   ${n.length ? `<h3>Доски с одной опорой или без опоры</h3><div class="table-wrap"><table><thead><tr><th>Доска</th><th>Длина, мм</th><th>Опоры снизу</th><th>Свесы за крайними опорами, мм</th></tr></thead><tbody>
   ${n.map((e) => `<tr><th><button data-roof-batten-member="${V(e.member_id)}">№ ${V(e.member_id.split("-").at(-1))} · в 3D</button></th>
    <td>${U(e.length_mm, 2)}</td><td>${e.supports.length}</td><td>${e.end_overhangs_mm?.map((e) => U(e, 2)).join(" / ") ?? "—"}</td></tr>`).join("")}
   </tbody></table></div>` : ""}
   <div class="buttons-row">
   ${e.reference_sheets.map(([e, t, n]) => G(e, t, n)).join("")}</div>`);
	});
}
function Oo() {
	return z(["facts", "roof-frame"], () => {
		let e = I.roof_frame.batten_takeoff.fasteners, t = {
			counter: "Контробрешётка к стропилам",
			batten: "Обрешётка к контробрешётке"
		}, n = e.layers.map((e) => `<tr><th>${t[e.id]}</th>
   <td>Ø${U(e.diameter_mm, 1)} × ${U(e.length_mm)} мм</td><td>${e.archived_axes}</td>
   <td>${e.matched_count}</td><td>${e.rejected_count}</td></tr>`), r = /* @__PURE__ */ new Map();
		for (let t of e.garage_screws) {
			let e = `Ø${U(t.diameter_mm, 1)} × ${U(t.length_mm)} мм`;
			r.set(e, (r.get(e) ?? 0) + t.axes.length);
		}
		for (let [e, t] of r) n.push(`<tr><th>Шурупы HBS EVO в контрбрусках гаража</th>
   <td>${e}</td><td>—</td><td>${t}</td><td>—</td></tr>`);
		K("АР-11 / ПРОВЕРКА РАСКЛАДКИ", "Гвозди обрешётки и контробрешётки", `
   <p>Из архивной раскладки в ведомость внесены оси, которые полностью проходят через обе заданные деревянные детали текущей модели. Количества справочные. Рабочий шаг, крепление местных опор, стыки OSB и закупка открыты.</p>
   <div class="table-wrap"><table><thead><tr><th>Соединение</th><th>Крепёж</th><th>В архиве</th><th>Учтено</th><th>Отложено</th></tr></thead><tbody>${n.join("")}</tbody></table></div>
   ${e.trial_board.shown_on_trial_axis ? "" : `<p>Оси доски ${V(e.trial_board.id.split("-")[1])} относятся к отдельной примерке со сдвигом ${U(e.trial_board.delta_x_mm)} мм. Они отмечены вместе с осями, где в текущих деталях найден разрыв.</p>`}
   ${e.garage_screws.length ? "<p>В узлах гаража учтены шурупы из местной раскладки. Архивные нижние гвозди на этих отрезках исключены. Верхние оси над ними отложены до совместной сверки крепежа.</p>" : ""}
   <div class="buttons-row"><button data-roof-batten-fasteners-view>Показать оси в 3D</button>${G("house_1", 12)}${G("house_2", 24)}</div>`);
	});
}
function ko() {
	return B("source-dialog").close(), Object.assign(j, {
		counter: !0,
		battens: !0,
		coverHidden: !0,
		family: "all",
		advanced: !0,
		selected: null,
		isolate: null
	}), $(L ? "roof" : "model", "frame", () => {
		let e = I.roof_frame.batten_takeoff.fasteners;
		function t(e, t, n, r) {
			let i = q.addLayer("frame-nails-" + e, n, {
				visible: !0,
				showEdges: !1,
				order: 22,
				explodeOrder: 4
			});
			Y[i.id] = [t, n];
			for (let { head_mm: e, tip_mm: t } of r) q.tube(i, e, t, 8, 5, "roof:batten-fasteners");
			q.commitLayer(i);
		}
		t("counter", "Гвозди контрбрусков", [
			.1,
			.47,
			.54
		], e.layers[0].matched), t("batten", "Гвозди обрешётки", [
			.4,
			.29,
			.63
		], e.layers[1].matched), e.garage_screws.length && t("garage", "Шурупы гаража", [
			.2,
			.5,
			.29
		], e.garage_screws.flatMap((e) => e.axes)), t("excluded", "Отложенные оси", [
			.86,
			.24,
			.09
		], e.layers.flatMap((e) => e.rejected));
		for (let e of Object.keys(ia)) q.layers.get("frame-" + e).visible = ["battens", "counter"].includes(e);
		for (let e of ["frame-battens", "frame-counter"]) q.layers.get(e).opacity = .25;
		qa([
			6600,
			7800,
			6300
		], 2e4, {
			yaw: -.55,
			pitch: .55
		}), co(), Q();
	});
}
function Ao(e) {
	return B("source-dialog").close(), j.counter = !0, j.battens = !0, j.coverHidden = !0, j.family = "all", $(L ? "roof" : "model", "frame", () => {
		let t = fa(e);
		oo(e), qa(t.a_mm.map((e, n) => (e + t.b_mm[n]) / 2), 2300);
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-frame-open]") && (Wf === "roof" ? B("roof-scene-mount").scrollIntoView() : $("model", "frame")), e.target.closest("[data-vk2-support-takeoff]") && vo(), e.target.closest("[data-rafter47-hanger-takeoff]") && _o(), e.target.closest("[data-garage-pivot-takeoff]") && go(), e.target.closest("[data-garage-east-rail-takeoff]") && ho("east"), e.target.closest("[data-garage-west-rail-takeoff]") && ho("west"), e.target.closest("[data-garage-upper-shoe-takeoff]") && po();
	let t = e.target.closest("[data-bay-steel-takeoff]");
	t && mo(t.dataset.baySteelTakeoff), e.target.closest("[data-roof-lvl-stock]") && yo(), e.target.closest("[data-ok8-hold-down-takeoff]") && bo(), e.target.closest("[data-east-bay-shoe-takeoff]") && xo(), e.target.closest("[data-purlin10-screws]") && So(), e.target.closest("[data-post14-takeoff]") && Co(), e.target.closest("[data-roof-bed-takeoff]") && To();
	let n = e.target.closest("[data-roof-bed-focus]");
	n && Eo(n.dataset.roofBedFocus), e.target.closest("[data-roof-tie-materials]") && wo();
	let r = e.target.closest("[data-roof-tie-variant]");
	r && Ct("tie", null, r.dataset.roofTieVariant), e.target.closest("[data-roof-batten-takeoff]") && Do(), e.target.closest("[data-roof-batten-fasteners]") && Oo(), e.target.closest("[data-roof-batten-fasteners-view]") && ko();
	let i = e.target.closest("[data-roof-batten-member]");
	i && Ao(i.dataset.roofBattenMember);
	let a = e.target.closest("[data-frame-stock-member]");
	if (a) {
		B("source-dialog").close();
		let e = fa(a.dataset.frameStockMember);
		oo(e.id);
		let t = e.post_base_plate ? e.height_mm * 2.35 : e.axis_length_mm * 1.25;
		e.hold_down_fit ? eo($a.southHipFoot) : qa(e.a_mm.map((t, n) => (t + e.b_mm[n]) / 2), t);
	}
	let o = e.target.closest("[data-frame-point]");
	if (o) {
		B("source-dialog").close(), Ka(!0);
		let e = o.dataset.framePoint.split(",").map(Number), t = q.resetLayer("frame-contact-marker", [
			.87,
			.28,
			.12
		], {
			visible: !0,
			order: 26
		});
		for (let n = 0; n < 3; n++) {
			let r = [...e], i = [...e];
			r[n] -= 85, i[n] += 85, q.line(t, r, i);
		}
		q.commitLayer(t), qa(e, 1600);
	}
	let s = e.target.closest("[data-frame-member-focus]");
	if (s) {
		let e = fa(s.dataset.frameMemberFocus), t = ha(e), [n] = t.length === 1 ? t : va(e), r = n.station_range_mm ? Math.hypot(...Mo(n.b_mm, n.a_mm)) : e.axis_length_mm;
		e.hold_down_fit ? eo($a.southHipFoot) : qa(n.a_mm.map((e, t) => (e + n.b_mm[t]) / 2), Math.max(1200, r * 1.25));
	}
	let c = e.target.closest("[data-frame-isolate]");
	if (c) {
		let e = c.dataset.frameIsolate;
		j.isolate = j.isolate === e ? null : e, lo(), uo(e);
	}
});
var jo = .01, Mo = (e, t) => e.map((e, n) => e - t[n]), No = (e, t) => e.reduce((e, n, r) => e + n * t[r], 0), Po = ([e, t, n], [r, i, a]) => [
	t * a - n * i,
	n * r - e * a,
	e * i - t * r
], Fo = ([e, t, n, r]) => [
	[e, t],
	[n, t],
	[n, r],
	[e, r]
];
function Io(e, t, n) {
	let r = n.flat(), i = [
		0,
		1,
		2
	].map((e) => r.reduce((t, n) => t + n[e], 0) / r.length), a = [
		0,
		1,
		2
	].map((e) => Math.min(...r.map((t) => t[e]))).concat([
		0,
		1,
		2
	].map((e) => Math.max(...r.map((t) => t[e])))), o = [];
	for (let e of n) {
		let t = e.map((t, n) => Po(Mo(t, e[0]), Mo(e[(n + 1) % e.length], e[0]))).reduce((e, t) => e.map((e, n) => e + t[n]), [
			0,
			0,
			0
		]), n = Math.hypot(...t);
		if (n < 1e-6) continue;
		let r = No(t, Mo(i, e[0])) < 0 ? -1 : 1, a = t.map((e) => e * r / n);
		o.push({
			face: e,
			plane: [...a, -No(a, e[0])]
		});
	}
	return {
		id: e,
		family: t,
		faces: n,
		centre: i,
		bounds: a,
		sides: o
	};
}
function Lo(e, t, n, r, i) {
	let a = n.map((e) => [...e, M.z(r, e)]), o = n.map((e) => [...e, M.z(i, e)]);
	return Io(e, t, [
		a,
		o,
		...n.map((e, t) => {
			let r = (t + 1) % n.length;
			return [
				a[t],
				a[r],
				o[r],
				o[t]
			];
		})
	]);
}
function Ro(e) {
	let t = e.cad_mesh, n = (e) => [...new Set(t.vertices_mm.map((t) => t[e]))].sort((e, t) => e - t), r = n(0), i = n(1), a = [];
	for (let n of t.triangles) {
		let r = n.map((e) => t.vertices_mm[e]), i = [
			0,
			1,
			2
		].filter((e) => r.every((t) => t[e] === r[0][e]));
		if (i.length !== 1) throw Error("Грани рамы требуют повторного разбиения: " + e.id);
		i[0] === 2 && a.push(r);
	}
	let o = ya(e)[0].id, s = [];
	for (let t = 1; t < r.length; t++) for (let n = 1; n < i.length; n++) {
		let c = (r[t - 1] + r[t]) / 2, l = (i[n - 1] + i[n]) / 2, u = /* @__PURE__ */ new Set();
		for (let e of a) {
			let t = e.map(([t, n], r) => {
				let [i, a] = e[(r + 1) % 3];
				return (i - t) * (l - n) - (a - n) * (c - t);
			});
			(t.every((e) => e >= 0) || t.every((e) => e <= 0)) && u.add(e[0][2]);
		}
		let d = [...u].sort((e, t) => e - t);
		if (d.length % 2) throw Error("Незамкнутая CAD-оболочка рамы: " + e.id);
		for (let a = 1; a < d.length; a += 2) {
			let c = Fo([
				r[t - 1],
				i[n - 1],
				r[t],
				i[n]
			]);
			s.push(Lo(o, e.family, c, [
				0,
				0,
				d[a - 1]
			], [
				0,
				0,
				d[a]
			]));
		}
	}
	if (!s.length) throw Error("Пустое CAD-тело рамы: " + e.id);
	return s;
}
function zo(e, t) {
	let n = 0;
	for (let r = 1; r + 1 < e.length; r++) n += No(Po(Mo(e[r], e[0]), Mo(e[r + 1], e[0])), t);
	return Math.abs(n) / 2;
}
function Bo(e, t) {
	let n = 0;
	for (let r of e) for (let e = 1; e + 1 < r.length; e++) n += Math.abs(No(Mo(r[0], t), Po(Mo(r[e], t), Mo(r[e + 1], t)))) / 6;
	return n;
}
function Vo(e, t) {
	let n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r], a = e[(r + 1) % e.length], o = No(t.slice(0, 3), i) + t[3], s = No(t.slice(0, 3), a) + t[3];
		o >= -1e-7 && n.push(i), o >= -1e-7 != s >= -1e-7 && n.push(i.map((e, t) => e + (a[t] - e) * o / (o - s)));
	}
	return n;
}
function* Ho(e, t) {
	for (let n of e.sides) for (let e of t.sides) {
		let r = n.plane.slice(0, 3);
		if (No(r, e.plane.slice(0, 3)) > -.99999999 || Math.abs(n.plane[3] + e.plane[3]) > jo) continue;
		let i = t.sides.reduce((e, { plane: t }) => Vo(e, t), n.face), a = zo(i, r);
		a > jo ** 2 && (yield {
			normal: r,
			polygon: i,
			area: a
		});
	}
}
function Uo(e, t, n) {
	let r = jo, i = [
		0,
		1,
		2
	].map((n) => Math.min(e.bounds[n + 3], t.bounds[n + 3]) - Math.max(e.bounds[n], t.bounds[n]));
	if (i.some((e) => e < -.01)) return null;
	if (i.every((e) => e > r)) {
		let n = t.sides.reduce((e, t) => ef(e, t.plane), e.faces), i = n.flat();
		if (i.length) {
			let a = [
				0,
				1,
				2
			].map((e) => i.reduce((t, n) => t + n[e], 0) / i.length);
			if ([...e.sides, ...t.sides].every(({ plane: e }) => No(e.slice(0, 3), a) + e[3] > r)) {
				let e = Bo(n, a);
				if (e > 0) return {
					volume_mm3: e,
					area_mm2: 0,
					point_mm: a,
					overlap_bounds_mm: [
						0,
						1,
						2
					].map((e) => Math.min(...i.map((t) => t[e]))).concat([
						0,
						1,
						2
					].map((e) => Math.max(...i.map((t) => t[e]))))
				};
			}
		}
	}
	let a = 0, o = null, s = Infinity, c = -Infinity;
	for (let { polygon: r, area: i } of Ho(e, t)) if (a += i, o = r[0], n) for (let e of r) {
		let t = n(e);
		s = Math.min(s, t), c = Math.max(c, t);
	}
	if (!a) return null;
	let l = {
		volume_mm3: 0,
		area_mm2: a,
		point_mm: o
	};
	return n && (l.station_range_mm = [s, c]), l;
}
var M = (() => {
	let e = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2];
	function t(t, n) {
		let r = [];
		for (let i = 0; i < t.length; i++) {
			let a = t[i], o = t[(i + 1) % t.length], s = e(n, a), c = e(n, o), l = s >= -1e-7, u = c >= -1e-7;
			if (l && r.push(a), l !== u) {
				let e = s / (s - c);
				r.push(a.map((t, n) => t + (o[n] - t) * e));
			}
		}
		return r.filter((e, t) => !t || Math.hypot(...e.map((e, n) => e - r[t - 1][n])) > 1e-6);
	}
	let n = (e, t) => e.map((e, n) => e - t[n]), r = (e) => Math.abs(e.reduce((t, n, r) => {
		let i = e[(r + 1) % e.length];
		return t + n[0] * i[1] - i[0] * n[1];
	}, 0)) / 2;
	function i(t, n, r, i) {
		let a = r.polygon_mm, o = a.map((t) => [...t, e(r.bottom_plane, t)]), s = a.map((t) => [...t, e(r.top_plane, t)]);
		t.face(n, s, null, i), t.face(n, [...o].reverse(), null, i);
		for (let e = 0; e < a.length; e++) {
			let r = (e + 1) % a.length;
			t.face(n, [
				o[e],
				o[r],
				s[r],
				s[e]
			], null, i), t.line(n, o[e], o[r]), t.line(n, s[e], s[r]), t.line(n, o[e], s[e]);
		}
	}
	function a(i, { length: a = 625, height: o = 250, joint: c = 2, bed: l = 20 } = {}) {
		if (![
			a,
			o,
			c,
			l
		].every(Number.isFinite) || o < 50 || o > 500 || a < 100 || c < 1 || c > 3 || l < 0 || l > 100) throw Error("Проверьте параметры кладки.");
		let u = i.course_prisms ?? i.mesh_prisms, d = i.display_parameters.base_mm, f = Math.max(...u.flatMap((t) => t.polygon_mm.map((n) => e(t.top_plane, n)))), p = [], m = new Map(i.walls.map((e) => [e.id, e])), h = 0;
		for (let i = d + l; i < f - 1e-6; i += o + c) {
			h++;
			let s = Math.min(f, i + o), l = [], d = /* @__PURE__ */ new Set();
			for (let f of u) {
				if (f.material !== "aac") continue;
				let u = m.get(f.wall_id), p = u.axis, g = u.bounds_mm.map(Number), _ = g[p], v = g[p + 2], y = a + c, b = h % 2 ? 0 : y / 2;
				for (let c = _ - b; c < v - 1e-6; c += y) {
					let m = f.polygon_mm;
					if (m = t(m, p === 0 ? [
						1,
						0,
						-Math.max(_, c)
					] : [
						0,
						1,
						-Math.max(_, c)
					]), m = t(m, p === 0 ? [
						-1,
						0,
						Math.min(v, c + a)
					] : [
						0,
						-1,
						Math.min(v, c + a)
					]), m.length < 3 || r(m) < 1e-4) continue;
					let g = [[f.bottom_plane, t(m, n(f.bottom_plane, [
						0,
						0,
						i
					]))], [[
						0,
						0,
						i
					], t(m, n([
						0,
						0,
						i
					], f.bottom_plane))]];
					f.bottom_plane[0] === 0 && f.bottom_plane[1] === 0 && g.splice(0, g.length, [f.bottom_plane[2] >= i ? f.bottom_plane : [
						0,
						0,
						i
					], m]);
					for (let [i, m] of g) {
						if (m.length < 3 || r(m) < 1e-4) continue;
						let g = [[f.top_plane, t(m, n([
							0,
							0,
							s
						], f.top_plane))], [[
							0,
							0,
							s
						], t(m, n(f.top_plane, [
							0,
							0,
							s
						]))]];
						f.top_plane[0] === 0 && f.top_plane[1] === 0 && g.splice(0, g.length, [f.top_plane[2] <= s ? f.top_plane : [
							0,
							0,
							s
						], m]);
						for (let [s, m] of g) {
							let g = t(m, n(s, i));
							if (g.length < 3 || r(g) < 1e-4) continue;
							let y = g.map((t) => e(s, t) - e(i, t));
							if (Math.max(...y) < 1e-5) continue;
							let b = g.map((e) => e[0]), x = g.map((e) => e[1]), S = g.map((t) => e(i, t)), C = g.map((t) => e(s, t)), w = `upper:${h}:${u.id}:${Math.round(c * 1e3)}`, T = w + ":" + l.length;
							l.push({
								id: T,
								stock_key: w,
								stock_at_mm: c,
								roof_cap_id: f.roof_cap_id || f.roof_cell_id,
								wall_id: u.id,
								axis: p,
								polygon_mm: g,
								bottom_plane: i,
								top_plane: s,
								bounds_mm: [
									Math.min(...b),
									Math.min(...x),
									Math.min(...S),
									Math.max(...b),
									Math.max(...x),
									Math.max(...C)
								],
								cut: c < _ || c + a > v || Math.min(...y) < o - .01
							}), d.add(w);
						}
					}
				}
			}
			p.push({
				index: h,
				z_mm: i,
				top_mm: s,
				pieces: l,
				stock_positions: d.size
			});
		}
		let g = 0;
		for (let e of p) for (let t of e.pieces) t.volume_m3 = s(t), g += t.volume_m3;
		return {
			status: "conditional_roof_cut_course_scenario",
			accepted_for_construction: !1,
			parameters: {
				length: a,
				height: o,
				joint: c,
				bed: l,
				base: d,
				top: f
			},
			rows: p,
			fragment_count: p.reduce((e, t) => e + t.pieces.length, 0),
			stock_positions: p.reduce((e, t) => e + t.stock_positions, 0),
			net_block_geometry_m3: g,
			bond_audit: { status: "not_verified_at_roof_cuts_and_junctions" },
			limitations: [
				"Профиль оболочки до кровли — параметр просмотра, не рабочая высота кладки.",
				"Сетка625×250, шов/постель, крайние подрезки и углы требуют монтажной проверки.",
				"Пояса, верхние перемычки и запилы не назначены этим сценарием.",
				"Части одного stock_key могут лежать в нескольких ячейках кровли; это одна условная позиция блока, не несколько закупочных блоков."
			]
		};
	}
	function o(e, n) {
		let i = e, a = [], o = n.reduce((e, t, r) => {
			let i = n[(r + 1) % n.length];
			return e + t[0] * i[1] - i[0] * t[1];
		}, 0) > 0 ? 1 : -1;
		for (let e = 0; e < n.length && i.length >= 3; e++) {
			let s = n[e], c = n[(e + 1) % n.length], l = c[0] - s[0], u = c[1] - s[1], d = [
				-u * o,
				l * o,
				(u * s[0] - l * s[1]) * o
			], f = t(i, d.map((e) => -e));
			f.length >= 3 && r(f) > 1e-5 && a.push(f), i = t(i, d);
		}
		return a;
	}
	function s({ polygon_mm: t, bottom_plane: n, top_plane: i }) {
		let a = 0;
		for (let o = 1; o < t.length - 1; o++) {
			let s = [
				t[0],
				t[o],
				t[o + 1]
			];
			a += r(s) * s.reduce((t, r) => t + e(i, r) - e(n, r), 0) / 3;
		}
		return a / 1e9;
	}
	function c(e, n) {
		let r = e;
		for (let e = 0; e < n.length && r.length; e++) {
			let i = n[e], a = n[(e + 1) % n.length], o = a[0] - i[0], s = a[1] - i[1];
			(o || s) && (r = t(r, [
				-s,
				o,
				s * i[0] - o * i[1]
			]));
		}
		return r;
	}
	function l(e, r) {
		return t(t(e.polygon_mm, n(e.top_plane, [
			0,
			0,
			r
		])), n([
			0,
			0,
			r
		], e.bottom_plane));
	}
	function u(e, r) {
		let i = [
			0,
			0,
			r
		], a = e.bottom_plane, o = e.top_plane, c = e.polygon_mm;
		if (o[0] === 0 && o[1] === 0 && o[2] <= r) return s(e);
		let l = t(t(c, n(i, a)), n(o, i)), u = t(c, n(i, o));
		return s({
			polygon_mm: l,
			bottom_plane: a,
			top_plane: i
		}) + s({
			polygon_mm: u,
			bottom_plane: a,
			top_plane: o
		});
	}
	function d(t, n) {
		let r = t.axis, i = 1 - r, a = t.polygon_mm.filter((e) => Math.abs(e[r] - n) < 1e-5);
		if (a.length < 2) return [];
		let o = a.reduce((e, t) => t[i] < e[i] ? t : e), s = a.reduce((e, t) => t[i] > e[i] ? t : e);
		return [
			[o[i], e(t.bottom_plane, o)],
			[s[i], e(t.bottom_plane, s)],
			[s[i], e(t.top_plane, s)],
			[o[i], e(t.top_plane, o)]
		];
	}
	function f(e, t, n) {
		let i = /* @__PURE__ */ new Map(), a = [], o = (e, t) => e + ":" + Math.round(t * 1e6);
		for (let s of e.pieces) {
			let e = s.axis, c = s.stock_at_mm, l = c + t;
			if (Math.abs(c - s.bounds_mm[e]) < 1e-5) {
				let e = d(s, c), t = o(s.wall_id, c);
				r(e) > 1e-6 && (i.has(t) || i.set(t, []), i.get(t).push(e));
			}
			if (Math.abs(l - s.bounds_mm[e + 3]) < 1e-5) {
				let e = d(s, l);
				r(e) > 1e-6 && a.push({
					face: e,
					wall_id: s.wall_id,
					along_mm: [l, l + n]
				});
			}
		}
		return a.flatMap(({ face: e, wall_id: t, along_mm: n }) => (i.get(o(t, n[1])) ?? []).map((r) => ({
			wall_id: t,
			along_mm: n,
			polygon_mm: c(e, r)
		})).filter((e) => r(e.polygon_mm) > 1e-6));
	}
	function p(e, t) {
		let n = e.course_prisms ?? e.mesh_prisms, { length: i, height: a, joint: o, base: d, bed: p } = t.parameters, m = () => ({
			fragments: 0,
			stock_positions: 0,
			envelope_m3: 0,
			net_blocks_m3: 0,
			bed_m3: 0,
			horizontal_joint_m3: 0,
			vertical_joint_m3: 0
		}), h = new Map(e.walls.filter((e) => e.material === "aac").map((e) => {
			let t = 1 - e.axis;
			return [e.id, {
				wall_id: e.id,
				role: e.id.startsWith("upper-ext") ? "external" : "internal",
				thickness_mm: e.bounds_mm[t + 2] - e.bounds_mm[t],
				...m()
			}];
		}));
		for (let e of n) {
			if (e.material !== "aac") continue;
			let t = h.get(e.wall_id);
			t.envelope_m3 += s(e), p && (t.bed_m3 += u(e, d + p));
		}
		let g = /* @__PURE__ */ new Map();
		for (let e of t.rows) {
			let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
			for (let i of e.pieces) {
				let a = h.get(i.wall_id);
				a.fragments++, a.net_blocks_m3 += i.volume_m3, n.has(i.wall_id) || n.set(i.wall_id, /* @__PURE__ */ new Set()), n.get(i.wall_id).add(i.stock_key);
				let s = l(i, e.z_mm);
				for (let e of g.get(i.wall_id) ?? []) [0, 1].some((t) => i.bounds_mm[t] >= e.bounds[t + 3] || i.bounds_mm[t + 3] <= e.bounds[t]) || (a.horizontal_joint_m3 += r(c(s, e.foot)) * o / 1e9);
				let u = l(i, e.top_mm);
				r(u) > 1e-6 && (t.has(i.wall_id) || t.set(i.wall_id, []), t.get(i.wall_id).push({
					bounds: i.bounds_mm,
					foot: u
				}));
			}
			for (let { wall_id: t, polygon_mm: n } of f(e, i, o)) h.get(t).vertical_joint_m3 += r(n) * o / 1e9;
			for (let [e, t] of n) h.get(e).stock_positions += t.size;
			g = t;
		}
		let _ = /* @__PURE__ */ new Map(), v = m(), y = Object.keys(v);
		for (let e of h.values()) {
			let t = e.role + "-" + e.thickness_mm;
			_.has(t) || _.set(t, {
				role: e.role,
				thickness_mm: e.thickness_mm,
				...m()
			});
			let n = _.get(t);
			for (let t of y) n[t] += e[t], v[t] += e[t];
		}
		for (let e of [
			...h.values(),
			..._.values(),
			v
		]) e.unallocated_m3 = e.envelope_m3 - e.net_blocks_m3 - e.bed_m3 - e.horizontal_joint_m3 - e.vertical_joint_m3;
		for (let e of _.values()) e.block_volume_equivalent = Math.ceil(e.net_blocks_m3 / (i * a * e.thickness_mm / 1e9) - 1e-9);
		return {
			status: "scenario_geometry",
			accepted_for_construction: !1,
			parameters: t.parameters,
			total: v,
			walls: [...h.values()],
			groups: [..._.values()],
			purchase_quantities: null
		};
	}
	return {
		z: e,
		clip: t,
		area: r,
		prism: i,
		prismVolume: s,
		upperCourses: a,
		upperMasonryTakeoff: p,
		subtract: o,
		intersect: c,
		volumeBelow: u,
		verticalJointFaces: f
	};
})();
window.HouseShapes = M;
function Wo(e, t, n) {
	let { clip: r, area: i, intersect: a, subtract: o, volumeBelow: s, verticalJointFaces: c } = M, l = (e) => Number(n[e].value), u = l("groove"), d = u / 2, f = l("diameter"), p = l("interval"), m = l("extension"), h = l("first"), { length: g, joint: _ } = t.parameters, v = 1e-5;
	if (l("grooves") !== 2 || f >= u) throw Error("Проверьте сечение арматуры кладки.");
	let y = (e, t, n, r) => [
		[e, t],
		[n, t],
		[n, r],
		[e, r]
	], b = (e, t, n, r) => e === 0 ? [
		t,
		n,
		r
	] : [
		n,
		t,
		r
	], x = (e, t, n, r, i) => e === 0 ? y(t, r, n, i) : y(r, t, i, n), S = e.walls.filter((e) => {
		let t = 1 - e.axis;
		return e.material === "aac" && Number(e.bounds_mm[t + 2]) - Number(e.bounds_mm[t]) === 400;
	}), C = new Map(S.map((e) => [e.id, e])), w = new Map(S.map((t) => [t.id, e.course_prisms.filter((e) => e.wall_id === t.id)])), T = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map();
	function D(e, t, n) {
		let s = e.axis, c = Number(e.bounds_mm[s]), l = Number(e.bounds_mm[s + 2]), f = x(s, c, l, n - d, n + d), p = [f];
		for (let n of w.get(e.id)) {
			let e = [
				n.top_plane[0],
				n.top_plane[1],
				n.top_plane[2] - t
			], s = [
				-n.bottom_plane[0],
				-n.bottom_plane[1],
				t - u - n.bottom_plane[2]
			], c = r(r(a(n.polygon_mm, f), e), s);
			i(c) > 1e-6 && (p = p.flatMap((e) => o(e, c)));
		}
		let m = p.filter((e) => i(e) > 1e-6).map((e) => {
			let t = e.map((e) => e[s]);
			return [Math.min(...t), Math.max(...t)];
		}).sort((e, t) => e[0] - t[0]), h = [], g = c;
		for (let [e, t] of m) e > g + v && h.push([g, e]), g = Math.max(g, t);
		return l > g + v && h.push([g, l]), h;
	}
	function O(e, t) {
		let n = e.index + ":" + t.id;
		if (T.has(n)) return T.get(n);
		let r = Number(t.bounds_mm[1 - t.axis]), i = e.top_mm, a = [r + 100, r + 300], o = [];
		if (i - e.z_mm >= u) {
			let [e, n] = a.map((e) => D(t, i, e));
			for (let [t, r] of e) for (let [e, i] of n) {
				let n = Math.max(t, e) + d, a = Math.min(r, i) - d;
				a - n > v && o.push([n, a]);
			}
		}
		let s = {
			crosses: a,
			paired: o
		};
		return T.set(n, s), s;
	}
	function ee(e, t, n, r, o, l) {
		let f = e.axis, p = t.top_mm, m = p - u, h = [...b(f, r, n - d, m), ...b(f, o, n + d, p)], v = x(f, r, o, n - d, n + d), S = 0;
		for (let n of t.pieces) {
			let t = n.bounds_mm;
			if (n.wall_id !== e.id || [
				0,
				1,
				2
			].some((e) => t[e] >= h[e + 3] || t[e + 3] <= h[e])) continue;
			let r = a(n.polygon_mm, v);
			if (i(r) <= 1e-6) continue;
			let o = {
				...n,
				polygon_mm: r
			};
			S += s(o, p) - s(o, m);
		}
		E.has(t.index) || E.set(t.index, c(t, g, _));
		let C = y(n - d, m, n + d, p), w = 0;
		for (let n of E.get(t.index)) {
			if (n.wall_id !== e.id) continue;
			let t = Math.min(o, n.along_mm[1]) - Math.max(r, n.along_mm[0]);
			t > 0 && (w += t * i(a(n.polygon_mm, C)) / 1e9);
		}
		let T = (o - r) / 1e3, D = T * u * u / 1e6;
		if (S + w > D + 1e-8) throw Error("Пересечение расчётных объёмов штрабы.");
		return {
			wall_id: e.id,
			row: t.index,
			window_id: l,
			a_mm: b(f, r, n, p - d),
			b_mm: b(f, o, n, p - d),
			groove_bounds_mm: h,
			length_m: T,
			removed_aac_m3: S,
			displaced_joint_m3: w,
			filled_gap_m3: Math.max(0, D - S - w)
		};
	}
	let te = t.rows.filter((e) => e.index % p === 0), ne = e.openings.filter((e) => e.id.startsWith("upper-w") && C.has(e.wall_id));
	function re(e) {
		let n = e ? [t.rows[h - 1], ...te] : te, r = [], i = [];
		function a(e, t, n, i, a, o = null) {
			for (let s of n) r.push({
				id: "upper-masonry-bar-" + (r.length + 1),
				...ee(e, t, s, i, a, o)
			});
		}
		for (let e of n) for (let t of S) {
			let { crosses: n, paired: r } = O(e, t);
			for (let [i, o] of r) a(t, e, n, i, o);
		}
		for (let e of ne) {
			let o = C.get(e.wall_id), s = o.axis, c = e.bounds_mm.map(Number), l = c[s] - m, u = c[s + 3] + m, d = t.rows.findLast((e) => e.top_mm <= c[2] && !n.includes(e)), f = d ? O(d, o) : null, p = f?.paired.some(([e, t]) => e <= l + v && u <= t + v), h = p ? "fits" : d ? "short_seat" : "no_separate_course", g = r.length;
			p && a(o, d, f.crosses, l, u, e.id), i.push({
				opening_id: e.id,
				wall_id: e.wall_id,
				sill_mm: c[2],
				row: d?.index ?? null,
				course_top_mm: d?.top_mm ?? null,
				requested_limits_mm: [l, u],
				status: h,
				bar_ids: r.slice(g).map((e) => e.id)
			});
		}
		function o(e) {
			let t = (t) => e.reduce((e, n) => e + n[t], 0), n = t("length_m"), r = n * u * u / 1e6;
			return {
				segments: e.length,
				length_m: n,
				mass_kg: n * l("mass"),
				groove_m3: r,
				removed_aac_m3: t("removed_aac_m3"),
				displaced_joint_m3: t("displaced_joint_m3"),
				filled_gap_m3: t("filled_gap_m3"),
				fill_m3: r - n * Math.PI * (f / 2) ** 2 / 1e6
			};
		}
		return {
			id: e ? "with_first" : "periodic",
			regular_rows: n.map((e) => e.index),
			placed_regular_rows: [...new Set(r.filter((e) => !e.window_id).map((e) => e.row))],
			bars: r,
			windows: i,
			total: o(r),
			regular: o(r.filter((e) => !e.window_id)),
			under_windows: o(r.filter((e) => e.window_id)),
			by_wall: S.map((e) => ({
				wall_id: e.id,
				...o(r.filter((t) => t.wall_id === e.id))
			}))
		};
	}
	return {
		status: "straight_paired_groove_trial",
		accepted_for_construction: !1,
		purchase_quantities: null,
		groove_mm: u,
		axis_from_side_mm: 100,
		straight_end_inset_mm: d,
		variants: [re(!1), re(!0)]
	};
}
function Go(e) {
	let t = {
		toilet: "Унитаз",
		basin: "Раковина с тумбой",
		sink: "Кухонная мойка",
		bathtub: "Ванна",
		shower: "Душевая зона"
	};
	e.fixtureBounds = [];
	for (let n of [1, 2]) {
		let r = [
			"house",
			"services3d",
			"floor" + n
		].includes(J), i = n === 1 ? 1 : 3, a = e.addLayer("fixtures" + n, [
			.92,
			.93,
			.89
		], {
			visible: r,
			explodeOrder: i,
			showEdges: !1
		}), o = e.addLayer("fixtureMetal" + n, [
			.5,
			.57,
			.59
		], {
			visible: r,
			explodeOrder: i,
			showEdges: !1
		}), s = e.addLayer("fixtureWater" + n, [
			.28,
			.6,
			.68
		], {
			visible: r,
			explodeOrder: i,
			opacity: .45,
			order: 28,
			showEdges: !1
		}), c = e.addLayer("fixtureCabinet" + n, [
			.56,
			.43,
			.29
		], {
			visible: r,
			explodeOrder: i,
			showEdges: !1
		});
		for (let r of I.experience.sanitary_fixtures || []) {
			let i = es(r), l = I.experience.rooms.find((e) => e.id === i.room_id);
			if (l.floor !== n) continue;
			let u = "fixture:" + i.id, d = l.elevation_mm, f = (e) => rs(i, d, e), p = (t, n) => e.face(t, n.map(f), null, u), m = (e, t, n, r, i, a, o) => {
				let s = [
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
				]) p(e, t.map((e) => s[e]));
			}, h = (t, n, r, i = 12) => e.tube(t, f(n), f(r), i, 10, u), g = (e, t, n, r, i) => Array.from({ length: 24 }, (a, o) => [
				e + r * Math.cos(o * Math.PI / 12),
				t + i * Math.sin(o * Math.PI / 12),
				n
			]), _ = (e, t, n) => {
				for (let r = 0; r < t.length; r++) {
					let i = (r + 1) % t.length;
					p(e, [
						t[r],
						t[i],
						n[i],
						n[r]
					]);
				}
			}, v = (e, t) => {
				for (let n = 1; n < t.length - 1; n++) p(e, [
					t[0],
					t[n],
					t[n + 1]
				]);
			};
			if (i.type === "toilet") {
				_(a, g(0, 0, 0, 100, 140), g(0, 30, 280, 130, 165)), _(a, g(0, 60, 250, 125, 145), g(0, 70, 430, 210, 270));
				let e = g(0, 70, 445, 210, 270), t = g(0, 70, 445, 150, 200);
				_(a, g(0, 70, 430, 210, 270), e), _(a, e, t), _(a, t, g(0, 70, 315, 80, 115)), v(s, g(0, 70, 320, 80, 115)), m(a, -180, -340, 430, 180, -150, 780), m(a, -190, -345, 780, 190, -145, 800), m(o, -35, -280, 800, 35, -230, 805);
			} else if (i.type === "basin" || i.type === "sink") {
				let e = i.size_mm[0], t = i.size_mm[1];
				m(c, -e / 2 + 20, -t / 2 + 20, 0, e / 2 - 20, t / 2 - 20, 730), _(a, g(0, 10, 765, e * .34, t * .28), g(0, 10, 850, e / 2, t / 2)), _(a, g(0, 10, 850, e / 2, t / 2), g(0, 10, 850, e * .36, t * .31)), _(a, g(0, 10, 850, e * .36, t * .31), g(0, 10, 775, e * .22, t * .15)), _(a, g(0, 10, 775, e * .22, t * .15), g(0, 10, 775, 27, 27)), _(o, g(0, 10, 775, 27, 27), g(0, 10, 775, 17, 17)), v(s, g(0, 10, 780, e * .22, t * .15)), h(o, [
					0,
					-t * .34,
					840
				], [
					0,
					-t * .34,
					1060
				], 16), h(o, [
					0,
					-t * .34,
					1060
				], [
					0,
					0,
					1060
				], 14), h(o, [
					0,
					0,
					1060
				], [
					0,
					0,
					1020
				], 14), m(o, -70, t / 2 - 14, 650, 70, t / 2 + 2, 665);
			} else if (i.type === "bathtub") {
				let e = i.size_mm[0] / 2, t = i.size_mm[1] / 2;
				_(a, g(0, 0, 0, e * .85, t * .92), g(0, 0, 580, e, t)), _(a, g(0, 0, 580, e, t), g(0, 0, 580, e - 65, t - 65)), _(a, g(0, 0, 580, e - 65, t - 65), g(0, 0, 280, e - 120, t - 140)), _(a, g(0, 0, 280, e - 120, t - 140), g(0, -t * .64, 280, 27, 27)), _(o, g(0, -t * .64, 280, 27, 27), g(0, -t * .64, 280, 17, 17)), v(s, g(0, 0, 420, e - 90, t - 100)), h(o, [
					0,
					-t + 100,
					580
				], [
					0,
					-t + 100,
					800
				], 16), h(o, [
					0,
					-t + 100,
					800
				], [
					0,
					-t + 300,
					800
				], 14);
			} else if (i.type === "shower") {
				let e = i.size_mm[0] / 2, t = i.size_mm[1] / 2;
				m(a, -e, -t, 0, e, t, 25);
				for (let [n, r, i, o] of [
					[
						-e,
						-t,
						e,
						-t + 45
					],
					[
						-e,
						t - 45,
						e,
						t
					],
					[
						-e,
						-t,
						-e + 45,
						t
					],
					[
						e - 45,
						-t,
						e,
						t
					]
				]) m(a, n, r, 25, i, o, 80);
				m(o, -45, -45, 25, 45, 45, 30), p(s, [
					[
						-e,
						-t,
						80
					],
					[
						e,
						-t,
						80
					],
					[
						e,
						-t,
						2e3
					],
					[
						-e,
						-t,
						2e3
					]
				]), p(s, [
					[
						-e,
						-t,
						80
					],
					[
						-e,
						t,
						80
					],
					[
						-e,
						t,
						2e3
					],
					[
						-e,
						-t,
						2e3
					]
				]);
				for (let [n, r] of [
					[-e, -t],
					[e, -t],
					[-e, t]
				]) h(o, [
					n,
					r,
					80
				], [
					n,
					r,
					2e3
				], 10);
				h(o, [
					0,
					-t + 50,
					850
				], [
					0,
					-t + 50,
					2e3
				], 16), h(o, [
					0,
					-t + 50,
					2e3
				], [
					0,
					-t + 250,
					2e3
				], 14), m(o, -100, -t + 150, 2e3, 100, -t + 350, 2025);
			}
			let [y, b, x] = i.size_mm, S = [
				[
					-y / 2,
					-b / 2,
					0
				],
				[
					y / 2,
					-b / 2,
					0
				],
				[
					y / 2,
					b / 2,
					0
				],
				[
					-y / 2,
					b / 2,
					0
				]
			].map(f), C = [
				Math.min(...S.map((e) => e[0])),
				Math.min(...S.map((e) => e[1])),
				d,
				Math.max(...S.map((e) => e[0])),
				Math.max(...S.map((e) => e[1])),
				d + x
			];
			e.fixtureBounds.push({
				id: u,
				room_id: l.id,
				floor: n,
				bounds_mm: C
			}), P(e, u, {
				title: t[i.type] + " · " + l.name,
				status: i.status,
				facts: i.input_fact_ids,
				note: i.note + ` Условный габарит ${i.size_mm.join("×")} мм.`
			});
		}
	}
}
function Ko() {
	let e = I.experience.service_scenario.indoor;
	return N.selectedServices ? e.heater_xy_mm : e.previous_heater_xy_mm;
}
function qo() {
	let e = I.experience.cooker, [t, n] = e.centre_xy_mm, [r, i] = e.size_mm;
	return [
		t + r / 4,
		n - i / 2,
		460
	];
}
function Jo(e, t, n) {
	let r = I.experience.service_scenario.indoor;
	if (N.selectedServices) {
		let e = r.gas_boiler, i = e.outer_start_mm, a = e.inlet_mm;
		n(t, "pipe:gas-boiler", [
			i,
			[
				a[0],
				a[1],
				i[2]
			],
			a
		], e.display_diameter_mm / 2, "Газ · ввод в котельную к котлу", [], r.gas_note, {
			network: "gas",
			floor: 1,
			section: "floor1",
			status: "layout_choice"
		});
		return;
	}
	let i = I.floor1.walls.filter((e) => e.id.startsWith("ext")), a = [
		15,
		0,
		1,
		2,
		3,
		4,
		5,
		6
	].map((e) => {
		let t = Is(i, gc, e);
		return {
			...t,
			line: t.face + t.sign * 85
		};
	}), o = 8100, s = 2690, c = qo(), l = a[0], u = a.at(-1), d = [
		[
			Number(l.wall.bounds_mm[2]) + 36,
			o,
			850
		],
		[
			Number(l.wall.bounds_mm[2]) + 36,
			o,
			s
		],
		[
			l.line,
			o,
			s
		]
	];
	for (let e = 1; e < a.length; e++) {
		let t = a[e - 1], n = a[e], r = [
			0,
			0,
			s
		];
		r[t.cross] = t.line, r[n.cross] = n.line, d.push(r);
	}
	let f = Number(u.wall.bounds_mm[3]);
	d.push([
		c[0],
		u.line,
		s
	], [
		c[0],
		f + 15,
		s
	], [
		c[0],
		f + 15,
		c[2]
	], c), n(t, "pipe:gas-cooker", d, 12, "Газ · от котельной до кухонной плиты", [], "Прежняя схема газовой плиты с обходом фасадов.", {
		network: "gas",
		floor: 1
	});
	for (let [n, r] of a.entries()) {
		let i = d[n + 2], a = d[n + 3], o = Math.abs(a[r.axis] - i[r.axis]), s = Math.ceil(o / 1800);
		for (let n = 0; n < s; n++) {
			let o = i.map((e, t) => e + (a[t] - e) * (n + .5) / s), c = [...o];
			c[r.cross] = r.face, e.tube(t, c, o, 8, 8, "pipe:gas-cooker");
		}
	}
}
function Yo(e) {
	if (![
		"house",
		"floor1",
		"services3d"
	].includes(J)) return;
	let t = X(e, "appliances", {
		explodeOrder: 1,
		showEdges: !1
	}), n = X(e, "applianceTrim", {
		explodeOrder: 1,
		showEdges: !1
	}), r = (t, n, r, i, a, o, s, c) => e.box(t, r, i, a, o, s, c, n, !1), [i, a] = Ko(), o = "pipe:heater", s = 1430, c = (e) => Array.from({ length: 32 }, (t, n) => [
		i + 175 * Math.cos(n * Math.PI / 16),
		a + 175 * Math.sin(n * Math.PI / 16),
		e
	]);
	e.tube(t, [
		i,
		a,
		750
	], [
		i,
		a,
		s
	], 175, 32, o), e.face(t, c(750).reverse(), [
		0,
		0,
		-1
	], o), e.face(t, c(s), [
		0,
		0,
		1
	], o), r(n, o, i - 45, a - 175 - 5, 991, i + 45, a - 175 + 8, 1100), r(n, o, i - 75, a + 145, 1050, i + 75, a + 183, 1110);
	let l = I.experience.service_scenario.indoor.hot_water_peak_fixtures || [], u = l.includes("shower") && l.includes("bath");
	P(e, o, {
		title: "Накопительный водонагреватель · котельная",
		status: "user_design_scenario",
		facts: u ? ["room.5.name", "room.19.name"] : [],
		sheets: [
			["house_1", 3],
			["house_1", 4],
			["house_1", 5]
		],
		note: "Настенный бак. Подвод холодной воды и выход горячей расположены снизу." + (u ? " По решению владельца бак подбирают для одновременной работы душа в помещении № 5 и набора ванны в помещении № 19." : "") + " Ёмкость и мощность подлежат подбору."
	});
	let d = I.experience.cooker, [f, p] = d.centre_xy_mm, [m, h, g] = d.size_mm, _ = "appliance:cooker";
	if (r(t, _, f - m / 2, p - h / 2, 5, f + m / 2, p + h / 2, g), r(n, _, f - 233, p + h / 2, 160, f + 233, p + h / 2 + 8, 595), r(n, _, f - 195, p + h / 2 + 10, 632, f + 195, p + h / 2 + 29, 653), N.selectedServices) {
		r(n, _, f - m / 2 + 8, p - h / 2 + 8, g, f + m / 2 - 8, p + h / 2 - 8, g + 4);
		for (let n of [-145, 145]) for (let r of [-145, 145]) {
			let i = (e, t) => [
				f + n + e * Math.cos(t * Math.PI / 16),
				p + r + e * Math.sin(t * Math.PI / 16),
				g + 5
			];
			for (let n = 0; n < 32; n++) e.face(t, [
				i(89, n),
				i(89, n + 1),
				i(81, n + 1),
				i(81, n)
			], [
				0,
				0,
				1
			], _);
		}
		let i = I.experience.sanitary_fixtures.find((e) => e.id === "kitchen-sink"), a = i.centre_xy_mm[0] + i.size_mm[0] / 2, o = f - m / 2, s = "appliance:kitchen-worktop";
		r(t, s, a, p - h / 2, 810, o, p + h / 2, 850), r(t, s, a + 8, p - h / 2 + 25, 65, o - 8, p + h / 2 - 25, 810), P(e, s, {
			title: "Рабочая поверхность · кухня",
			status: "user_design_scenario",
			facts: ["room.2.name"],
			note: "Между мойкой и панелью выделено " + (o - a) + " мм для подготовки продуктов. Столешница выровнена с краем мойки."
		}), e.interiorObstacles.push([
			a,
			p - h / 2,
			65,
			o,
			p + h / 2,
			850
		]), P(e, _, {
			title: "Индукционная панель · кухня",
			status: d.status,
			facts: ["room.2.name"],
			note: "Электрическая панель над духовкой. Место оставляет рабочую поверхность со стороны мойки. Подбор мощности и питающей линии входит в электропроект."
		});
		let c = I.experience.service_scenario.indoor.gas_boiler, l = c.bounds_mm, u = "appliance:gas-boiler";
		r(t, u, ...l), r(n, u, l[0] + 110, l[1] - 8, l[2] + 100, l[3] - 110, l[1], l[2] + 170), e.interiorObstacles.push(l), P(e, u, {
			title: "Газовый котёл · котельная",
			status: "user_design_scenario",
			facts: ["room.10.name"],
			note: c.note + " Корпус расположен на стене Е лицевой стороной к помещению."
		});
	} else {
		for (let t of [-145, 145]) for (let r of [-145, 145]) {
			let i = [
				f + t,
				p + r,
				g + 3
			];
			e.tube(n, i, [
				i[0],
				i[1],
				g + 16
			], 65, 16, _);
			for (let [t, r] of [[85, 0], [0, 85]]) e.tube(n, [
				i[0] - t,
				i[1] - r,
				g + 18
			], [
				i[0] + t,
				i[1] + r,
				g + 18
			], 7, 8, _);
		}
		let t = qo();
		e.tube(n, t, [
			t[0],
			t[1] + 15,
			t[2]
		], 17, 10, _), P(e, _, {
			title: "Газовая плита · исходный вариант кухни",
			status: d.status,
			facts: ["room.2.name"],
			note: "В сравнительной схеме подвод газа подходит к задней стороне плиты."
		});
	}
	e.interiorObstacles.push([
		f - m / 2,
		p - h / 2,
		5,
		f + m / 2,
		p + h / 2,
		g
	], [
		i - 175,
		a - 175,
		750,
		i + 175,
		a + 175,
		s
	]);
}
function Xo(e) {
	let t = I.experience.rooms.find((e) => e.id === I.experience.sauna.room_id), [[n, r], [i], [, a]] = t.polygon_mm, o = I.floor1.openings.find((e) => e.id === "d-sauna").bounds_mm.map(Number), s = "sauna:lining", c = "sauna:benches", l = "sauna:electric-heater", u = X(e, "saunaWood", {
		explodeOrder: 1,
		showEdges: !1
	}), d = X(e, "saunaBenches", {
		explodeOrder: 1,
		showEdges: !1
	}), f = X(e, "saunaStove", {
		explodeOrder: 1,
		showEdges: !1
	}), p = X(e, "saunaStones", {
		explodeOrder: 1,
		showEdges: !1
	}), m = (t, n, r, i, a, o, s, c) => e.box(t, r, i, a, o, s, c, n, !1), h = (e, t, n, r, i, a = 8) => {
		let o = Math.ceil((n - t) / 105), c = (n - t) / o;
		for (let n = 0; n < o; n++) {
			let o = t + n * c + 1.3, l = t + (n + 1) * c - 1.3, d = r + i * 3, f = r + i * 17, p = Math.min(d, f), h = Math.max(d, f);
			e ? m(u, s, o, p, a, l, h, 2310) : m(u, s, p, o, a, h, l, 2310);
		}
	};
	h(!0, n + 18, i - 18, r, 1), h(!1, r, a, n, 1), h(!1, r, a, i, -1), h(!0, n + 18, o[0], a, -1), h(!0, o[3], i - 18, a, -1), h(!0, o[0], o[3], a, -1, o[5] + 6);
	let g = i - 720;
	for (let [e, t, i, a] of [[
		860,
		r + 23,
		480,
		6
	], [
		435,
		r + 505,
		280,
		4
	]]) {
		let r = i / a;
		for (let i = 0; i < a; i++) m(d, c, n + 26, t + i * r, e - 35, g, t + (i + 1) * r - 5, e);
		for (let r of [n + 66, g - 85]) for (let n of [t + 24, t + i - 66]) m(u, c, r, n, 3, r + 48, n + 45, e - 35);
		m(u, c, n + 30, t + i - 53, e - 97, g - 4, t + i - 16, e - 35);
	}
	for (let e of [1080, 1210]) m(d, c, n + 35, r + 20, e, g, r + 51, e + 86);
	let _ = i - 310, v = r + 325;
	m(f, l, _ - 180, v - 161, 105, _ + 180, v + 161, 715);
	for (let e of [_ - 129, _ + 94]) m(f, l, e, v - 125, 4, e + 35, v + 125, 105);
	for (let e = 0; e < 5; e++) m(p, l, _ - 131, v + 161, 260 + e * 58, _ + 131, v + 167, 272 + e * 58);
	for (let t = 0; t < 12; t++) {
		let n = _ - 123 + t % 4 * 80 + 8 * Math.sin(t), r = v - 91 + Math.floor(t / 4) * 89, i = 720 + 8 * Math.cos(t), a = 43 + 4 * Math.sin(2 * t), o = Array.from({ length: 7 }, (e, o) => [
			n + a * Math.cos(o * 2 * Math.PI / 7 + t),
			r + a * .86 * Math.sin(o * 2 * Math.PI / 7 + t),
			i
		]);
		for (let [a, s] of o.entries()) e.face(p, [
			s,
			o[(a + 1) % 7],
			[
				n - 6,
				r + 4,
				i + 30 + t % 3 * 5
			]
		], null, l);
	}
	for (let [n, r] of [
		[s, "Вагонка"],
		[c, "Двухъярусный полок"],
		[l, "Электрическая каменка с камнями"]
	]) P(e, n, {
		title: r + " · сауна",
		status: I.experience.sauna.status,
		facts: t.source_fact_ids,
		note: "Вариант обстановки сауны № 6. Модель каменки, мощность и монтажные размеры подлежат подбору."
	});
	e.interiorObstacles.push([
		n,
		r,
		0,
		g,
		r + 785,
		860
	], [
		_ - 180,
		v - 161,
		4,
		_ + 180,
		v + 161,
		760
	]);
}
var Zo = [
	"sewer3d",
	"water3d",
	"sleeves3d",
	"septic3d",
	"rainwater",
	"fixtureDrains",
	"coldDistribution",
	"hotDistribution",
	"gasDistribution"
], Qo = {
	toilet: "Унитаз",
	sink: "Мойка",
	basin: "Раковина",
	bathtub: "Ванна",
	shower: "Душ"
}, $o = {
	all: Zo,
	rain: ["rainwater"],
	waste: [
		"fixtureDrains",
		"sewer3d",
		"septic3d"
	],
	cold: ["water3d", "coldDistribution"],
	hot: ["hotDistribution"],
	gas: ["gasDistribution"]
};
function es(e) {
	return !N.selectedServices && e.comparison_centre_xy_mm ? {
		...e,
		centre_xy_mm: e.comparison_centre_xy_mm
	} : e;
}
function ts() {
	let e = I.experience.sanitary_fixtures.map((e) => {
		let t = I.experience.rooms.find((t) => t.id === e.room_id);
		return `<option value="${V(e.id)}">${t.floor} этаж · ${V(t.name)} · ${Qo[e.type]}</option>`;
	});
	return `<div class="service-scenario-controls"><label>Показать сеть<select id="pipe-circuit"><option value="all">Все трубы</option><option value="rain">Дождевая вода · гараж</option><option value="waste">Канализация</option><option value="cold">Холодная вода</option><option value="hot">Горячая вода</option><option value="gas">${N.selectedServices ? "Газ в котельную" : "Газ к плите"}</option></select></label><label>Приблизить прибор<select id="pipe-fixture"><option value="">Дом целиком</option>${e.join("")}</select></label>${Bc()}<button data-service-takeoff>Обмер труб и проходок</button></div>`;
}
function ns(e) {
	let t = B("pipe-circuit"), n = B("pipe-fixture");
	t && (t.value = e.pipeCircuit || "all", n.value = e.pipeFocus || "", t.onchange = () => {
		e.pipeCircuit = t.value;
		for (let n of Zo) e.layers.get(n).visible = $o[t.value].includes(n);
		e.request(), Q();
	}, n.onchange = () => {
		e.pipeFocus = n.value;
		let t = I.experience.sanitary_fixtures.find((e) => e.id === n.value);
		if (!t) {
			e.home("services3d");
			return;
		}
		let r = I.experience.rooms.find((e) => e.id === t.room_id);
		e.target = [...es(t).centre_xy_mm, r.elevation_mm + 200], e.span = 3200 * e.fitAspect(), e.pan = [0, 0], e.request();
	});
}
function rs(e, t, n) {
	let r = e.rotation_deg * Math.PI / 180, i = Math.cos(r), a = Math.sin(r);
	return [
		e.centre_xy_mm[0] + n[0] * i - n[1] * a,
		e.centre_xy_mm[1] + n[0] * a + n[1] * i,
		t + n[2]
	];
}
function is(e, t) {
	let [n, r] = e.size_mm, i, a;
	switch (e.type) {
		case "toilet":
			i = [
				0,
				0,
				0
			], a = [
				-n * .38,
				-240,
				555
			];
			break;
		case "shower":
			i = [
				0,
				0,
				25
			], a = [
				0,
				-r / 2 + 50,
				850
			];
			break;
		case "bathtub":
			i = [
				0,
				-r * .32,
				280
			], a = [
				0,
				-r / 2 + 100,
				580
			];
			break;
		default: i = [
			0,
			10,
			775
		], a = [
			0,
			-r * .34,
			840
		];
	}
	let o = (n) => rs(e, t, n), s = o([
		a[0] + (e.type === "toilet" ? 0 : 9),
		a[1],
		a[2]
	]);
	return {
		waste: o(i),
		cold: s,
		hot: e.type === "toilet" ? null : o([
			a[0] - 9,
			a[1],
			a[2]
		])
	};
}
function as(e, t, n, r, i, a = !0) {
	let o = (e, t) => Math.hypot(...e.map((e, n) => e - t[n])), s = n.filter((e, t) => !t || o(e, n[t - 1]) > .001);
	if (s.length < 2) return;
	let c = (e, t, n) => e.map((e, r) => e + (t[r] - e) * n), l = [s[0]];
	for (let e = 1; e < s.length - 1; e++) {
		let t = s[e - 1], n = s[e], i = s[e + 1], a = o(t, n), u = o(n, i), d = Math.min(r * 1.8, a * .35, u * .35), f = c(n, t, d / a), p = c(n, i, d / u);
		l.push(f);
		for (let e = 1; e <= 4; e++) {
			let t = e / 4;
			l.push(c(c(f, n, t), c(n, p, t), t));
		}
	}
	l.push(s.at(-1));
	let u = (e, t) => [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	], d = (e) => e.map((t) => t / Math.hypot(...e)), f = null, p = null;
	for (let n = 0; n < l.length; n++) {
		let a = l[n], o = l[Math.max(0, n - 1)], s = l[Math.min(l.length - 1, n + 1)], c = d(s.map((e, t) => e - o[t]));
		f ||= Math.abs(c[2]) < .9 ? [
			0,
			0,
			1
		] : [
			1,
			0,
			0
		];
		let m = d(u(c, f));
		f = d(u(m, c));
		let h = Array.from({ length: 12 }, (e, t) => {
			let n = 2 * Math.PI * t / 12;
			return a.map((e, t) => e + r * (f[t] * Math.cos(n) + m[t] * Math.sin(n)));
		});
		if (p) for (let n = 0; n < 12; n++) {
			let r = (n + 1) % 12;
			e.face(t, [
				p[n],
				p[r],
				h[r],
				h[n]
			], null, i);
		}
		else e.face(t, h.slice().reverse(), c.map((e) => -e), i);
		n === l.length - 1 && e.face(t, h, c, i), p = h;
	}
	if (a && r >= 24) {
		let n = s.at(-2), a = s.at(-1), l = o(n, a), u = c(a, n, Math.min(1.05 * r, l * .22) / l);
		e.tube(t, u, a, r * 1.13, 12, i);
	}
}
function os(e, t, n, r, i, a) {
	let o = I.experience.service_scenario.indoor, s = e.resetLayer("fixtureDrains", [
		.57,
		.4,
		.29
	], {
		visible: t,
		showEdges: !1
	}), c = e.resetLayer("coldDistribution", [
		.18,
		.5,
		.73
	], {
		visible: t,
		showEdges: !1
	}), l = e.resetLayer("hotDistribution", [
		.79,
		.26,
		.2
	], {
		visible: t,
		showEdges: !1
	}), u = e.resetLayer("gasDistribution", [
		.91,
		.65,
		.13
	], {
		visible: t,
		showEdges: !1
	});
	if (![
		"house",
		"floor1",
		"floor2",
		"services3d"
	].includes(J)) return;
	let d = J === "floor1" ? [1] : J === "floor2" ? [2] : [1, 2], f = new Map(I.experience.rooms.map((e) => [e.id, e])), p = I.experience.sanitary_fixtures.map((e) => {
		let t = a[e.id], n = t ? {
			...e,
			centre_xy_mm: t
		} : es(e), r = f.get(n.room_id);
		return {
			f: n,
			room: r,
			ports: is(n, r.elevation_mm)
		};
	}), m = Number(I.slab2.bottom_mm), h = H("level.floor_2.elevation") * 1e3, g = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), v = N.sewerSlope / 100;
	for (let { f: e, room: t, ports: n } of p) {
		let a = o.fixture_stacks[e.id], c = r.get(a), l = N.selectedServices && a === "К1-2" ? o.wc1_riser.centre_mm : c.xy;
		if (!d.includes(t.floor)) continue;
		let u = "pipe:fixture:" + e.id, f = e.type === "toilet", p = (f ? Number(c.diameter) : o.waste_branch_mm) / 2, h = n.waste;
		if (!f) {
			let n = e.type === "shower" ? 80 : e.type === "bathtub" ? 110 : 150, r = t.elevation_mm, a = e.type === "shower" ? 0 : e.type === "bathtub" ? -e.size_mm[1] * .32 : 10, o = h[2] - r, c = [
				[
					0,
					a,
					o
				],
				[
					0,
					a,
					o - n
				],
				[
					0,
					a - 55,
					o - n
				],
				[
					0,
					a - 95,
					o - n + 42
				],
				[
					0,
					a - 160,
					o - n + 42
				]
			].map((t) => rs(e, r, t));
			i(s, u + ":trap", c, p, "Сифон · " + t.name, t.source_fact_ids, "Визуальный вариант гидрозатвора.", {
				fixture_id: e.id,
				network: "trap",
				section: "trap",
				floor: t.floor
			}), h = c.at(-1);
		}
		let y = t.floor + ":" + a, b = _.get(y) || 0;
		_.set(y, b + 1);
		let x = N.selectedServices && e.id === "upper-wc-basin" ? o.slab_passage_centres_mm[u + ":waste"] : h.slice(0, 2), S = Math.abs(x[0] - l[0]), C = Math.abs(x[1] - l[1]), w = Math.min(S, C) < p ? [x, l] : [
			x,
			[x[0], l[1]],
			l
		], T = w.reduce((e, t, n) => n ? e + Math.hypot(t[0] - w[n - 1][0], t[1] - w[n - 1][1]) : e, 0), E = t.floor === 2 ? m - 265 : -265, D = E - b * 135, O = Math.min(D, E - T * v, h[2] - T * v - 45);
		t.floor === 2 && g.set(a, Math.max(g.get(a) ?? -Infinity, O));
		let ee = O, te = w.map((e) => [...e, 0]);
		for (let e = te.length - 1; e >= 0; e--) te[e][2] = ee, e && (ee += Math.hypot(w[e][0] - w[e - 1][0], w[e][1] - w[e - 1][1]) * v);
		i(s, u + ":waste", [h, ...te], p, Qo[e.type] + " · слив в " + a, c.input_fact_ids, "От прибора к стояку. Подключение, диаметр внутренней ветви и отметки показаны как вариант.", {
			fixture_id: e.id,
			room_id: t.id,
			network: "waste",
			stack: a,
			floor: t.floor
		});
	}
	N.selectedServices && J === "floor1" && g.set("К1-2", m);
	for (let [e, t] of g) {
		let n = r.get(e), a = n.xy, c = N.selectedServices && e === "К1-2" ? o.wc1_riser : null, l = c?.centre_mm ?? a, u = c ? [
			[...l, t],
			[...l, c.turn_axis_z_mm],
			[...a, c.turn_axis_z_mm - Math.hypot(l[0] - a[0], l[1] - a[1]) * v],
			[...a, c.root_axis_z_mm]
		] : [[...l, t], [...l, 0]];
		i(s, "pipe:riser:" + e, u, Number(n.diameter) / 2, "Стояк · " + e, n.input_fact_ids, c ? "Стояк вдоль восточной стены санузла № 7. Под полом отвод идёт к гильзе К1-2." : "Ось стояка совпадает с трубой в выбранной гильзе Фм 1.", {
			network: "stack",
			stack: e
		});
	}
	let [y, b] = Ko(), x = [
		y - 60,
		b,
		750
	], S = [
		y + 60,
		b,
		750
	], C = I.services.find((e) => e.id === "В1-1").input_fact_ids, w = (e, t, n, r, a, s) => i(e, "pipe:" + t, n, r / 2, a, C, o.routing_note, s), T = (e) => Object.fromEntries(I["floor" + e].walls.map((e) => [e.id, e.bounds_mm.map(Number)])), E = T(1), D = T(2), O = E.bearingЕ[1], ee = [
		y - 170,
		O - 35,
		145
	];
	if (d.includes(1)) {
		let [t, r] = n, a = ee[1], s = [[
			t,
			r,
			0
		]];
		r < E.boiler[3] - 1e3 ? s.push([
			t + 35,
			r,
			0
		], [
			t + 35,
			r,
			-448
		], [
			t + 35,
			a,
			-448
		], [
			t + 35,
			a,
			145
		]) : s.push([
			t,
			r,
			145
		], [
			t,
			a,
			145
		]), w(c, "indoor-inlet", [...s, ee], o.water_riser_mm, "Холодная вода · от ввода В1", {
			network: "cold",
			floor: 1
		}), w(c, "heater-inlet", [
			ee,
			[
				ee[0],
				ee[1],
				580
			],
			[
				x[0],
				ee[1],
				580
			],
			[
				x[0],
				b,
				580
			],
			x
		], o.water_riser_mm, "Подвод холодной воды к водонагревателю", {
			network: "cold",
			floor: 1
		}), Jo(e, u, i);
	}
	for (let [t, n, r, i] of [[
		"cold",
		c,
		"ХВС",
		ee
	], [
		"hot",
		l,
		"ГВС",
		S
	]]) {
		let a = t === "hot", s = a ? 66 : 35, c = o.water_riser_xy_mm[0] + (a ? 260 : 0), l = o.water_riser_xy_mm[1] + (a ? 30 : 0), u = O - s, f = a ? 220 : 145, g = a ? -75 : -35, _ = h + g;
		if (d.includes(1)) {
			let d = a ? [i, [
				i[0],
				b,
				f
			]] : [i], p = E.boiler[0];
			if (N.selectedServices) {
				let [c, l] = o.north_pier_southwest_mm, m = c - (a ? 50 : 35), h = l - s, g = E.boiler[2] + s;
				d.push([
					m,
					i[1],
					f
				], [
					m,
					h,
					f
				], [
					g,
					h,
					f
				], [
					g,
					u,
					f
				]);
				for (let r of [c + 200, p - 150]) e.tube(n, [
					r,
					l,
					f
				], [
					r,
					h,
					f
				], 6, 8, "pipe:" + t + "-feed");
				let _ = "sleeve:boiler-" + t;
				e.tube(n, [
					p,
					h,
					f
				], [
					E.boiler[2],
					h,
					f
				], 20, 24, _), P(e, _, {
					title: "Проход " + r + " через стену котельной · габарит Ø40",
					note: "Показан выбранный габарит поперёк газобетонной стены. Герметизация и деталь прохода требуют подбора."
				});
			} else {
				a && d.push([
					i[0],
					u,
					f
				]);
				let r = p - i[0], o = Math.ceil(r / 850);
				for (let a = 0; a < o; a++) {
					let s = i[0] + r * (a + .5) / o;
					e.tube(n, [
						s,
						O,
						f
					], [
						s,
						u,
						f
					], 6, 8, "pipe:" + t + "-feed");
				}
			}
			w(n, t + "-feed", [
				...d,
				[
					c,
					u,
					f
				],
				[
					c,
					u,
					g
				],
				[
					c,
					l,
					g
				]
			], o.water_riser_mm, r + " · котельная и стояк", {
				network: t,
				floor: 1
			});
		}
		w(n, t + "-riser", [[
			c,
			l,
			d.includes(1) ? g : m
		], [
			c,
			l,
			d.includes(2) ? _ : m
		]], o.water_riser_mm, r + " · пристенный стояк", { network: t });
		for (let e of d) {
			let i = e === 1 ? g : _, d = (a, s) => w(n, t + "-" + a, s.map((e) => [...e, i]), o.water_riser_mm, r + " · магистраль вдоль стен", {
				network: t,
				floor: e
			}), f = (c, l, u = []) => {
				let { f: d, room: f, ports: m } = p.find((e) => e.f.id === c), h = m[t];
				if (!h) return;
				let g = d.type === "toilet" ? -d.size_mm[0] * .38 : a ? -75 : 75, _ = -d.size_mm[1] / 2 - 25 + s, v = rs(d, 0, [
					g,
					_,
					i
				]), y = h[2] - 65, b = rs(d, 0, [
					d.type === "toilet" ? g : a ? -9 : 9,
					_,
					y
				]), x = [
					l,
					...u.map((e) => [...e, i]),
					v,
					[
						v[0],
						v[1],
						y
					],
					b,
					[
						h[0],
						h[1],
						y
					],
					h
				];
				w(n, t + "-" + d.id, x, o.water_branch_mm, r + " · " + Qo[d.type] + " · " + f.name, {
					network: t,
					fixture_id: d.id,
					floor: e
				});
			};
			if (e === 1) {
				let e = E["hall-west"][0] - s, t = E["wet-north"][3] + s, n = E.guest[1] - s;
				d("shower-main", [
					[c, l],
					[e, l],
					[e, n]
				]);
				let r = p.find((e) => e.f.id === "wc1-toilet").f;
				f("wc1-toilet", [
					c,
					l,
					i
				], [[r.centre_xy_mm[0] - r.size_mm[0] * .38, l]]), f("shower", [
					e,
					t,
					i
				]), f("shower-basin", [
					e,
					n,
					i
				]);
				let m = a ? 26 : 18, h = E.boiler[2] + m, g = E["wc2-frame"][3] + m, _ = E.bearing3[0] - s;
				d("wc-main", [
					[c, u],
					[h, u],
					[h, g],
					[_, g]
				]);
				let v = p.find((e) => e.f.id === "wc2-basin").f;
				f("wc2-basin", [
					h,
					v.centre_xy_mm[1] + (a ? 75 : -75),
					i
				]), f("wc2-toilet", [
					_,
					g,
					i
				]);
				let y = (N.selectedServices ? o.lower_flight_east_mm : E.bearing3[2]) + s, b = E["tambour-north"][3] + s, x = E["tambour-east"][2] + m, S = E.ext7[3] + m;
				d("kitchen-main", [
					[_, g],
					[y, g],
					[y, b],
					[x, b],
					[x, S]
				]);
				let C = p.find((e) => e.f.id === "kitchen-sink").f;
				f("kitchen-sink", [
					x,
					S,
					i
				], [[C.centre_xy_mm[0] + (a ? -75 : 75), S]]);
			} else {
				let e = D["upper-bath-east"][2] + s, t = D["upper-wc-east"][0] - s, n = p.find((e) => e.f.id === "bath").f.centre_xy_mm[0] + (a ? -75 : 75);
				d("bath-main", [[c, l], [n, l]]), d("upper-wc-main", [[c, l], [t, l]]), f("upper-wc-toilet", [
					e,
					l,
					i
				]), f("upper-wc-basin", [
					t,
					l,
					i
				]);
				for (let e of ["bath", "bath-basin"]) f(e, [
					p.find((t) => t.f.id === e).f.centre_xy_mm[0] + (a ? -75 : 75),
					l,
					i
				]);
			}
		}
	}
}
function ss(e, t) {
	let n = e.resetLayer("rainwater", [
		.16,
		.49,
		.48
	], {
		visible: t,
		order: 25,
		showEdges: !1
	}), r = I.roof_geometry?.drainage?.garage_outlet;
	if (!N.selectedServices || !r || ![
		"house",
		"floor1",
		"services3d"
	].includes(J)) return;
	let i = r.parts.gutter, [a, o] = i.points_mm, s = r.gutter_width_mm / 2, c = (e, t) => [
		e[0] + s * Math.cos(t),
		e[1],
		e[2] + s * (1 - Math.sin(t))
	], l = "pipe:storm-gutter";
	for (let t = 0; t < 12; t++) {
		let r = Math.PI * t / 12, i = Math.PI * (t + 1) / 12;
		e.face(n, [
			c(a, r),
			c(o, r),
			c(o, i),
			c(a, i)
		], null, l);
	}
	let u = [["house_1", 9], ["house_1", 12]], d = (t, n, r) => P(e, t, {
		title: n,
		note: r,
		sheets: u,
		status: "user_design_scenario"
	});
	d(l, i.label, "От ендовы к южному торцу. Продольный уклон модели 3 мм/м.");
	for (let [t, i] of [["downpipe", r.downpipe_od_mm], ["collector", r.collector_od_mm]]) {
		let a = r.parts[t], o = "pipe:storm-" + t;
		as(e, n, a.points_mm, i / 2, o, !1), d(o, a.label, t === "collector" ? "От дождеприёмника в сторону точки сбора. Уклон модели 15 мм/м." : r.note);
	}
	e.ring(n, o[0], o[1], o[2], s);
	let [f, p, m] = r.receiver_top_mm, h = "pipe:storm-receiver", g = r.receiver_outlet_mm[2];
	for (let [t, r, i, a] of [
		[
			-120,
			-120,
			120,
			-106
		],
		[
			-120,
			106,
			120,
			120
		],
		[
			-120,
			-106,
			-106,
			106
		],
		[
			106,
			-106,
			120,
			106
		]
	]) e.box(n, f + t, p + r, g - 65, f + i, p + a, m, h, !1);
	for (let t of [
		-92,
		-68,
		68,
		92
	]) e.box(n, f + t - 4, p - 120, m - 6, f + t + 4, p + 120, m, h, !1);
	d(h, "Дождеприёмник у восточной стены гаража", "Съёмная решётка для обслуживания. Уровень верха следует пробному профилю отмостки.");
	let [_, v, y] = r.collection_inlet_mm, b = "pipe:storm-collection";
	e.tube(n, [
		_,
		v,
		y - 150
	], [
		_,
		v,
		-510
	], 200, 24, b), e.ring(n, _, v, -510, 200), d(b, "Точка сбора дождевой воды", r.note);
}
function cs(e, t, n = !1) {
	let r = (e, t) => e.map((e, n) => e - t[n]), i = (e, t) => e.reduce((e, n, r) => e + n * t[r], 0), a = (e) => e.map((e) => Math.round(e * 1e3)).join(","), o = Map.groupBy(e, (e) => e.network === "trap" || e.network === "stack" ? "waste" : e.network), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = [], u = /* @__PURE__ */ new Map(), d = [];
	for (let [e, t] of o) {
		let n = new Map(t.flatMap((e) => e.points_mm.map((e) => [a(e), e])));
		for (let o of t) {
			let t = o.section ?? (o.floor === 1 ? "floor1" : o.floor === 2 ? "floor2" : "common"), f = [
				e,
				t,
				o.diameter_mm
			].join(":"), p = c.get(f) ?? {
				network: e,
				section: t,
				diameter_mm: o.diameter_mm,
				route_ids: [],
				net_length_mm: 0,
				shared_length_mm: 0
			};
			p.route_ids.push(o.id), c.set(f, p);
			for (let [c, u] of o.points_mm.slice(0, -1).entries()) {
				let d = o.points_mm[c + 1], f = r(d, u), m = i(f, f);
				if (m < 1e-6) continue;
				let h = [];
				for (let e of n.values()) {
					let t = r(e, u), n = i(t, f) / m;
					n < -1e-9 || n > 1 + 1e-9 || Math.hypot(...t.map((e, t) => e - n * f[t])) > 1e-4 || h.push({
						p: e,
						t: n
					});
				}
				h.sort((e, t) => e.t - t.t);
				for (let [n, i] of h.slice(0, -1).entries()) {
					let c = h[n + 1], u = [a(i.p), a(c.p)].sort(), d = Math.hypot(...r(i.p, c.p));
					if (d < .001) continue;
					let f = [
						e,
						o.diameter_mm,
						...u
					].join(":");
					s.has(f) ? (p.shared_length_mm += d, l.push({
						route_ids: [s.get(f).route_id, o.id],
						length_mm: d
					})) : (p.net_length_mm += d, s.set(f, {
						network: e,
						diameter_mm: o.diameter_mm,
						route_id: o.id,
						section: t,
						a: i.p,
						b: c.p
					}));
				}
			}
			let m = o.circular_bend ? [o.circular_bend] : o.slab_bends ?? [];
			for (let t of m) {
				let n = t.points_mm ?? o.points_mm.slice(t.first_index, t.last_index + 1);
				p.net_length_mm += t.length_mm - ys(n);
				let r = u.get(o.id) ?? /* @__PURE__ */ new Set();
				for (let e of n) r.add(a(e));
				u.set(o.id, r), d.push({
					network: e,
					kind: "turn",
					turn_deg: t.angle_deg ?? 90,
					point_mm: t.mid_point_mm ?? n[Math.floor(n.length / 2)],
					diameters_mm: [o.diameter_mm],
					route_ids: [o.id]
				});
			}
		}
	}
	let f = /* @__PURE__ */ new Map();
	for (let e of s.values()) for (let [t, n] of [[e.a, e.b], [e.b, e.a]]) {
		let i = e.network + ":" + a(t), o = f.get(i) ?? {
			network: e.network,
			point_mm: t,
			legs: []
		};
		o.legs.push({
			...e,
			direction: r(n, t)
		}), f.set(i, o);
	}
	let p = d;
	for (let e of f.values()) {
		let { network: t, point_mm: n, legs: r } = e;
		if (r.length < 2 || r.every((e) => e.section === "trap" && e.route_id === r[0].route_id)) continue;
		let o = [...new Set(r.map((e) => e.diameter_mm))].sort((e, t) => e - t), s = {
			network: t,
			point_mm: n,
			diameters_mm: o,
			route_ids: [...new Set(r.map((e) => e.route_id))]
		};
		if (!(r.length === 2 && s.route_ids.length === 1 && u.get(r[0].route_id)?.has(a(n)))) {
			if (r.length > 2) p.push({
				...s,
				kind: "branch",
				degree: r.length
			});
			else {
				let [e, t] = r.map((e) => e.direction), n = i(e, t) / (Math.hypot(...e) * Math.hypot(...t)), a = 180 - Math.acos(Math.max(-1, Math.min(1, n))) * 180 / Math.PI;
				o.length > 1 ? p.push({
					...s,
					kind: "transition",
					turn_deg: a
				}) : a > .1 && p.push({
					...s,
					kind: "turn",
					turn_deg: a
				});
			}
		}
	}
	let m = e.find((e) => e.id === "pipe:septic")?.points_mm.at(-1), h = e.filter((e) => e.network === "waste" && e.fixture_id), g = new Map(e.filter((e) => e.network === "trap").map((e) => [e.fixture_id, e.points_mm[0]])), _ = (e, t) => {
		let n = /* @__PURE__ */ new Set(), r = [t];
		for (; r.length;) {
			let t = a(r.pop()), i = e + ":" + t;
			if (!n.has(t)) {
				n.add(t);
				for (let e of f.get(i)?.legs ?? []) r.push(a(e.a) === t ? e.b : e.a);
			}
		}
		return n;
	}, v = m ? _("waste", m) : null, y = m ? {
		outlet_xy_mm: m.slice(0, 2),
		fixture_count: h.length,
		disconnected_fixture_ids: h.filter((e) => !v.has(a(g.get(e.fixture_id) ?? e.points_mm[0]))).map((e) => e.fixture_id)
	} : null, b = e.find((e) => e.id === "pipe:water" && e.circular_bend), x;
	if (b) {
		let t = _("cold", b.points_mm[0]), n = e.filter((e) => e.network === "cold" && e.fixture_id), r = (e) => e && t.has(a(e.points_mm.at(-1)));
		x = {
			fixture_count: n.length,
			disconnected_fixture_ids: n.filter((e) => !r(e)).map((e) => e.fixture_id),
			heater_connected: r(e.find((e) => e.id === "pipe:heater-inlet"))
		};
	}
	let S = e.find((e) => e.id === "pipe:hot-feed"), C;
	if (S) {
		let t = _("hot", S.points_mm[0]), n = e.filter((e) => e.network === "hot" && e.fixture_id);
		C = {
			fixture_count: n.length,
			disconnected_fixture_ids: n.filter((e) => !t.has(a(e.points_mm.at(-1)))).map((e) => e.fixture_id)
		};
	}
	return {
		paths: e,
		hot_connectivity: C,
		totals: [...c.values()],
		overlaps: l,
		junctions: p,
		waste_connectivity: y,
		traps: e.filter((e) => e.network === "trap").map((e) => e.id),
		slab_crossings: _s(e, t, n),
		...x ? { cold_connectivity: x } : {}
	};
}
function ls(e, t, n, r) {
	let [i, a, o, s] = r.map(Number), c = a - t, l = s - t, u = Math.max(-n, i - e), d = Math.min(n, o - e);
	if (d <= u || l <= -n || c >= n) return 0;
	let f = (e) => Math.sqrt(Math.max(0, n ** 2 - e ** 2)), p = [u, d];
	for (let e of [c, l]) if (Math.abs(e) < n) {
		let t = f(e);
		for (let e of [-t, t]) e > u && e < d && p.push(e);
	}
	let m = (e) => (e * f(e) + n ** 2 * Math.asin(Math.max(-1, Math.min(1, e / n)))) / 2;
	p.sort((e, t) => e - t);
	let h = 0;
	for (let [e, t] of p.slice(0, -1).entries()) {
		let n = p[e + 1], r = f((t + n) / 2);
		if (Math.min(l, r) <= Math.max(c, -r)) continue;
		let i = m(n) - m(t);
		h += (l < r ? l * (n - t) : i) - (c > -r ? c * (n - t) : -i);
	}
	return h;
}
var us = {
	radius_mm: 100,
	step_mm: 5,
	min_gap_mm: 5
}, ds = [
	"field",
	"trim",
	"hoops"
];
function fs(e, t) {
	let n = [], r = (e, t, n, r, i) => {
		let a = (r) => e === "x" ? [
			+r,
			+t,
			+n
		] : [
			+t,
			+r,
			+n
		];
		return {
			axis: e,
			a: a(r),
			b: a(i)
		};
	};
	for (let e of t.field_mesh) for (let t of e.directions) for (let [i, [a, o, s]] of t.segments_mm.entries()) n.push({
		id: `field-${e.position}-${t.axis}-${i}`,
		group: "field",
		diameter_mm: e.diameter_mm,
		segments: [r(t.axis, a, t.axis_z_mm, o, s)]
	});
	for (let i of t.opening_trim.axes) for (let [t, a] of i.z_mm.entries()) i.covered_spans_mm.length && n.push({
		id: `${i.id}-mesh-${t + 1}`,
		group: "trim",
		diameter_mm: +e.opening_trim_rules.diameter_mm,
		segments: i.covered_spans_mm.map(([e, t]) => r(i.axis, i.station_mm, a, e, t))
	});
	let [i, a] = e.opening_hoop_rules.axis_z_mm;
	for (let o of t.opening_hoops.items) {
		if (!o.fits_with_plan_clearance) continue;
		let t = o.along_axis === "x" ? "y" : "x", s = [+o.web_mm, +o.tip_mm].sort((e, t) => e - t), c = (e) => r(t, o.station_mm, e, ...s), l = o.along_axis === "x" ? [+o.station_mm, +o.web_mm] : [+o.web_mm, +o.station_mm];
		n.push({
			id: o.id,
			group: "hoops",
			diameter_mm: +e.opening_hoop_rules.diameter_mm,
			segments: [
				c(i),
				{
					axis: "z",
					a: [...l, +i],
					b: [...l, +a]
				},
				c(a)
			]
		});
	}
	return n;
}
function ps(e, t) {
	let [n, r] = e.xy_mm, i = e.diameter_mm / 2, a = t.diameter_mm / 2, o = Infinity;
	for (let { axis: s, a: c, b: l } of t.segments) {
		if (s === "z") {
			if (Math.min(l[2], e.top_mm) <= Math.max(c[2], e.bottom_mm)) continue;
			o = Math.min(o, Math.hypot(n - c[0], r - c[1]) - i - a);
			continue;
		}
		let t = Math.max(e.bottom_mm - c[2], c[2] - e.top_mm, 0);
		if (t >= a) continue;
		let u = Math.sqrt(a ** 2 - t ** 2), d = s === "x" ? n : r, f = s === "x" ? r : n, p = s === "x" ? 0 : 1;
		o = Math.min(o, Math.hypot(Math.max(c[p] - d, d - l[p], 0), Math.max(Math.abs(f - c[1 - p]) - u, 0)) - i);
	}
	return o;
}
function ms(e, t) {
	let [n, r] = t.xy_mm, i = ([[e, t], [i, a]]) => {
		let o = i - e, s = a - t, c = Math.max(0, Math.min(1, ((n - e) * o + (r - t) * s) / (o ** 2 + s ** 2)));
		return Math.hypot(n - e - c * o, r - t - c * s);
	};
	return Math.min(...e.boundary_edges_mm.map((e) => i(e.map((e) => e.map(Number))))) - t.diameter_mm / 2;
}
function hs(e, t, n) {
	let r = new Map(ds.map((e) => [e, {
		minimum_mm: null,
		nearest_bar_id: null,
		hits: []
	}]));
	for (let t of n) {
		let n = ps(e, t);
		if (!Number.isFinite(n)) continue;
		let i = r.get(t.group);
		(i.minimum_mm === null || n < i.minimum_mm) && (i.minimum_mm = n, i.nearest_bar_id = t.id), n < -1e-7 && i.hits.push(t.id);
	}
	return {
		edge_gap_mm: ms(t, e),
		groups: Object.fromEntries(r)
	};
}
function gs(e, t, n) {
	if (!e.variants.some((e) => Object.values(e.steel.groups).some((e) => e.hits.length))) return null;
	let { radius_mm: r, step_mm: i, min_gap_mm: a } = us, o = [];
	for (let e = -r; e <= r; e += i) for (let t = -r; t <= r; t += i) {
		let n = Math.hypot(e, t);
		n <= r && o.push({
			dx: e,
			dy: t,
			distance: n
		});
	}
	o.sort((e, t) => e.distance - t.distance || e.dx - t.dx || e.dy - t.dy);
	let [s, c] = e.xy_mm, l = e.diameter_mm / 2, u = t.filter((t) => t !== e && t.top_mm > e.bottom_mm && e.top_mm > t.bottom_mm), d = n.map(({ variant: t, bars: n }) => ({
		variant: t,
		bars: n.filter((t) => ps(e, t) <= r + a)
	}));
	for (let { dx: t, dy: r, distance: i } of o) {
		let o = {
			...e,
			xy_mm: [s + t, c + r]
		}, f = Math.min(...u.map((e) => Math.hypot(s + t - e.xy_mm[0], c + r - e.xy_mm[1]) - l - e.diameter_mm / 2));
		if (f < a - 1e-7) continue;
		let p = !0;
		for (let { variant: e, bars: n } of d) {
			if (ms(e, o) < a - 1e-7 || n.some((e) => ps(o, e) < a - 1e-7)) {
				p = !1;
				break;
			}
			let i = e.disjoint_rectangles_mm.reduce((e, n) => e + ls(s + t, c + r, l, n), 0);
			if (Math.abs(i - Math.PI * l * l) > 1e-4) {
				p = !1;
				break;
			}
		}
		if (p) return {
			xy_mm: o.xy_mm,
			offset_mm: [t, r],
			distance_mm: i,
			min_steel_gap_mm: Math.min(...n.flatMap(({ bars: e }) => e.map((e) => ps(o, e)))),
			min_edge_gap_mm: Math.min(...n.map(({ variant: e }) => ms(e, o))),
			other_pipe_gap_mm: f
		};
	}
	return null;
}
function _s(e, t, n = !1) {
	let r = Number(t.bottom_mm), i = Number(t.top_mm), a = [], o = t.variants.map((e) => ({
		variant: e,
		bars: fs(t, e)
	}));
	for (let t of e) for (let [e, n] of t.points_mm.slice(0, -1).entries()) {
		let s = t.points_mm[e + 1], c = Math.max(r, Math.min(n[2], s[2])), l = Math.min(i, Math.max(n[2], s[2]));
		if (l - c < .001 || Math.hypot(s[0] - n[0], s[1] - n[1]) > 1e-5) continue;
		let [u, d] = n, f = t.diameter_mm / 2, p = t.room_id ? `${t.label} · пом. № ${t.room_id}` : t.label, m = {
			route_id: t.id,
			label: p,
			diameter_mm: t.diameter_mm,
			xy_mm: [u, d],
			bottom_mm: c,
			top_mm: l
		}, h = o.map(({ variant: e, bars: t }) => {
			let n = e.disjoint_rectangles_mm.reduce((e, t) => e + ls(u, d, f, t), 0);
			return {
				slab_variant: e.id,
				contact_m2: n / 1e6,
				intersection_m3: n * (l - c) / 1e9,
				steel: hs(m, e, t)
			};
		});
		h.some((e) => e.contact_m2 > 1e-9) && a.push({
			...m,
			variants: h
		});
	}
	if (n) for (let e of a) e.shift_trial = gs(e, a, o);
	return a;
}
var vs = 5, ys = (e) => e.slice(1).reduce((t, n, r) => t + Math.hypot(...n.map((t, n) => t - e[r][n])), 0);
function bs(e, t, n) {
	let r = Math.hypot(t[0] - e[0], t[1] - e[1]), i = Math.min(Math.PI / 4, Math.acos(Math.max(-1, 1 - r / (2 * n)))), a = Math.max(0, (r - 2 * n * (1 - Math.cos(i))) / Math.sin(i));
	return {
		distance: r,
		angle: i,
		straight: a,
		height: 2 * n * Math.sin(i) + a * Math.cos(i),
		length: 2 * n * i + a,
		radius: n
	};
}
function xs(e, t, n, r, i) {
	let { distance: a, angle: o, radius: s, height: c } = i, l = (i, o) => [
		e[0] + (t[0] - e[0]) * i / a,
		e[1] + (t[1] - e[1]) * i / a,
		n + r * o
	], u = (e) => l(s * (1 - Math.cos(e)), s * Math.sin(e)), d = (e) => l(a - s * (1 - Math.cos(e)), c - s * Math.sin(e)), f = [{
		kind: "bend",
		points_mm: [
			u(0),
			u(o / 2),
			u(o)
		]
	}, {
		kind: "bend",
		points_mm: [
			d(o),
			d(o / 2),
			d(0)
		]
	}];
	i.straight > 1e-7 && f.splice(1, 0, {
		kind: "line",
		points_mm: [u(o), d(o)]
	});
	let p = [];
	for (let e = 0; e <= 16; e++) p.push(u(o * e / 16));
	i.straight > 1e-7 && p.push(d(o));
	for (let e = 1; e <= 16; e++) p.push(d(o * (1 - e / 16)));
	return {
		points: p,
		parts: f
	};
}
function Ss(e, t, n, r) {
	let i = I.experience.service_scenario.indoor.slab_passage_centres_mm;
	if (e === "pipe:hot-bath-main" || e === "pipe:cold-bath-main") return [[...i[e.replace("-bath-main", "-riser")], t[0][2]], ...t];
	let a = i[e];
	if (!a) return t;
	let o = Number(I.slab2.top_mm) + vs, s = Number(I.slab2.bottom_mm) - vs, [c, l] = t, u = c.slice(0, 2), d = bs(u, a, n), f = (e, t, n, i) => {
		let a = xs(e, t, n, i, d);
		r.slab_bends ??= [];
		for (let e of [a.points.slice(0, 17), a.points.slice(-17)]) r.slab_bends.push({
			points_mm: e,
			length_mm: d.radius * d.angle,
			angle_deg: 180 * d.angle / Math.PI
		});
		return a.points;
	};
	if (e === "pipe:hot-riser" || e === "pipe:cold-riser") {
		let e = [...a, l[2]];
		return c[2] >= s ? [[...a, c[2]], e] : [
			c,
			...f(u, a, s - d.height, 1),
			e
		];
	}
	let p = f(u, a, o + d.height, -1);
	if (e === "pipe:fixture:upper-wc-basin:waste") return [
		c,
		...p,
		...t.slice(1)
	];
	let m = f(a, u, s, -1);
	return [
		c,
		...p,
		...m,
		...t.slice(1)
	];
}
var Cs = 35;
function ws(e, t, n) {
	let r = e.walls.find((e) => e.id === t.wall_id), i = t.bounds_mm.map(Number), a = r.axis, o = 1 - a, s = i[a + 3] - i[a], c = i[5] - i[2], l = t.label.match(/^Дверь\s*(\d+)/)?.[1], u = t.label.match(/ОК-\d+/)?.[0], d = l ? "door." + l : "window." + u, f = H(d + ".block_width"), p = H(d + ".block_height"), m = i[a] + (s - f) / 2, h = i[2] + (l ? 0 : (c - p) / 2), g = "leaf:" + t.id, _ = I.experience.opening_takeoff?.door_fittings?.find((e) => e.id === g);
	return {
		id: g,
		opening: t,
		wall: r,
		floor: n,
		b: i,
		axis: a,
		cross: o,
		width: s,
		height: c,
		door: !!l,
		type: u,
		prefix: d,
		blockWidth: f,
		blockHeight: p,
		fitting: _,
		range: [
			m,
			m + f,
			h,
			h + p,
			(i[o] + i[o + 3]) / 2
		],
		swing: I.experience.door_swings[t.id],
		openable: !t.arch,
		gate: l === "3"
	};
}
function Ts(e, t, n, r) {
	let i = e.range[4] + n;
	return e.axis === 0 ? [
		t,
		i,
		r
	] : [
		i,
		t,
		r
	];
}
function Es(e, t, n, r, i) {
	let a = (n - t) / 2, o = (a * a + i * i) / (2 * i), s = (t + n) / 2, c = Math.asin(a / o);
	return Array.from({ length: 97 }, (t, n) => {
		let a = c * (1 - 2 * n / 96);
		return Ts(e, s + o * Math.sin(a), 0, r + i - o + Math.cos(a) * o);
	});
}
function Ds(e, t, n) {
	let [r, i, a, o] = n.range, s = Cs, c = Es(n, r, i, a, o - a), l = Es(n, r + 60, i - 60, a + 60, o - a - 120), u = (r, i) => e.face(t, r.map((e) => e.map((e, t) => t === n.cross ? e + i : e)), null, n.id);
	for (let r = 0; r < c.length; r++) {
		let i = (r + 1) % c.length, a = [
			c[r],
			c[i],
			l[i],
			l[r]
		];
		u(a, -35), u(a, s);
		for (let a of [c, l]) {
			let o = a[r], c = a[i], l = (e, t) => e.map((e, r) => r === n.cross ? e + t : e);
			e.face(t, [
				l(o, -35),
				l(c, -35),
				l(c, s),
				l(o, s)
			], null, n.id);
		}
	}
	let d = (r + i) / 2, f = a + 60;
	for (let r of [
		24,
		48,
		72
	]) e.beam(t, Ts(n, d, 0, f), l[r], 16, 16, n.id);
	let p = Es(n, d - (i - r) * .28, d + (i - r) * .28, f, (o - f) * .46);
	for (let r = 1; r < p.length; r++) e.beam(t, p[r - 1], p[r], 16, 16, n.id);
	n.archGlass = l;
	let m = n.b, h = Es(n, m[n.axis], m[n.axis + 3], m[2], n.opening.arch.rise_mm);
	n.archPolygon = [
		h.at(-1),
		h[0],
		...h
	];
}
function Os(e) {
	let [t, n, r, i] = e.range, a = R.get(e.prefix + ".transom_height"), o = a ? r + H(e.prefix + ".lower_height") : i, s = [];
	for (let t = 1; R.has(e.prefix + ".panel_width_" + t); t++) s.push(H(e.prefix + ".panel_width_" + t));
	s.length || s.push(e.blockWidth);
	let c = [], l = t;
	for (let [t, n] of s.entries()) {
		let u = l + n, d = e.type === "ОК-7", f = d && (t === 0 || t === 3), p = (e.floor === 1 ? gc : _c)[Number(e.wall.id.match(/\d+$/)[0]) - 1], m = (e.axis === 0 ? -p[1] : p[0]) < 0, h = e.type === "ОК-5" && t === 1 || d && t === 2 || s.length === 1 && [
			"ОК-2",
			"ОК-3",
			"ОК-10"
		].includes(e.type) !== m;
		c.push({
			left: l,
			right: u,
			bottom: r,
			top: o,
			hinge: f ? null : e.type === "ОК-4" ? "bottom" : h ? "high" : "low",
			columns: d && !f ? 1 : 2,
			rows: d ? f ? 5 : 1 : e.type === "ОК-8" ? 5 : [
				"ОК-3",
				"ОК-5",
				"ОК-6"
			].includes(e.type) ? 4 : e.type === "ОК-4" ? 2 : 3
		}), a && c.push({
			left: l,
			right: u,
			bottom: o,
			top: i,
			hinge: null,
			columns: d ? 2 : 4,
			rows: 1
		}), l = u;
	}
	return c;
}
function ks(e, t, n = !1) {
	let { axis: r, cross: i, b: a, opening: o } = e, s = a[r], c = a[r + 3], l = a[2], u = a[5], d = o.arch ? Es(e, s, c, l, o.arch.rise_mm).map((e) => [e[r], e[2]]) : [
		[s, l],
		[s, u],
		[c, u],
		[c, l]
	];
	return t.sides.flatMap((e) => {
		let t = ([e, t], n) => r === 0 ? [
			e,
			n,
			t
		] : [
			n,
			e,
			t
		], i = (n, r) => [
			t(n, e.wall_face_mm),
			t(r, e.wall_face_mm),
			t(r, e.frame_face_mm),
			t(n, e.frame_face_mm)
		], a = d.slice(1).map((e, t) => i(d[t], e));
		return n && e.lower_m2 && a.push(i([c, l], [s, l])), a;
	});
}
function As(e) {
	let t = I.experience.opening_takeoff?.reveals?.rows ?? [];
	for (let n of [1, 2]) {
		let r = I["floor" + n], i = J === "house" || J === "floor" + n, a = X(e, "openingFrames" + n, {
			visible: i,
			explodeOrder: n === 1 ? 1 : 3
		}), o = X(e, "openingReveals" + n, {
			visible: !1,
			depthBias: 1,
			showEdges: !1,
			explodeOrder: n === 1 ? 1 : 3
		}), s = Cs;
		for (let i of r.openings) {
			if (i.id.startsWith("o-")) continue;
			let c = ws(r, i, n), [l, u, d, f, p] = c.range;
			e.openings.push(c);
			let m = (t, n, r, i) => e.box(a, ...c.axis === 0 ? [
				t,
				p - s,
				n,
				r,
				p + s,
				i
			] : [
				p - s,
				t,
				n,
				p + s,
				r,
				i
			], c.id, !1), h = [
				...i.source_fact_ids,
				c.prefix + ".block_width",
				c.prefix + ".block_height"
			];
			if (i.arch) Ds(e, a, c), h.push(c.prefix + ".block_radius", c.prefix + ".opening_radius", c.prefix + ".opening_arc_length");
			else if (m(l, d, l + 60, f), m(u - 60, d, u, f), m(l + 60, f - 60, u - 60, f), !c.door) {
				m(l + 60, d, u - 60, d + 60), c.panels = Os(c);
				for (let e of [
					"lower_height",
					"transom_height",
					"panel_width_1",
					"panel_width_2",
					"panel_width_3",
					"panel_width_4"
				]) R.has(c.prefix + "." + e) && h.push(c.prefix + "." + e);
			}
			let g = t.find((e) => e.id === c.id);
			if (g) {
				let t = "opening-reveal:" + i.id;
				for (let n of ks(c, g)) e.face(o, n, null, t);
				P(e, t, {
					title: "Внутренний откос · " + i.label,
					facts: ["opening.reveal.finish", ...g.input_fact_ids.filter((e) => e.startsWith("room."))],
					note: `Верх и боковые грани: ${U(g.upper_and_sides_m2, 6)} м² по положению рамы в модели. ${c.gate ? "Для ворот площадь отделки условна. " : ""}Подоконники и пороги требуют отдельного узла.`,
					sheets: [["house_1", 3]]
				});
			}
			let _ = i.arch ? `Проём в модели ${U(c.width)} × ${U(i.arch.rise_mm, 3)} мм по радиусу и хорде. На АР-17 подписана высота ${U(c.height)} мм.` : `Проём ${U(c.width)} × ${U(c.height)} мм.`, v = [["house_1", c.door ? n === 1 ? 6 : 7 : 18]], y = "";
			c.fitting && (h.unshift(...c.fitting.input_fact_ids.slice(0, 2)), v.push(["house_1", 3]), y = c.fitting.decision_id === "D18-BATH19" ? " По решению владельца от 26.11.2026 предусмотрена вентрешётка в нижней части полотна. Размер и свободное сечение открыты." : c.fitting.requirement === "transfer_grille" ? " По АР-2, п. 13 нужна вентрешётка в нижней части полотна. Размер и свободное сечение открыты." : " По АР-2, п. 14 требуется самозакрывание.", c.fitting.grille_finish === "match_leaf" && (y += " Решётка в цвет дверного полотна. Размер и рисунок ламелей в модели условные."), c.fitting.leaf_use === "one_daily_both_for_wide_access" && (y += " Обычно открывают одну створку, для широкого прохода — обе. Сторона повседневной створки в модели условная."), c.fitting.device_type === "concealed_closer" && (y += " Владелец выбрал скрытый доводчик. Артикул и количество по створкам уточняются при подборе блока.", v.push(["house_1", 17]))), P(e, c.id, {
				title: i.label,
				status: i.status === "owner_decision_2026_11_25" ? i.status : "source_opening_conditional_leaf",
				facts: h,
				sheets: v,
				note: `${_} ${i.block_status === "issued_size_for_display" ? "Исходный блок для сравнения" : "Блок"} ${U(c.blockWidth)} × ${U(c.blockHeight)} мм. ${i.arch ? "" : c.door ? "Марка и открывание по плану. " : "Деление блока по АР-17. "}Профили и фурнитура условны. ${i.note || ""}${y}`
			});
		}
	}
	Ms(e, !1);
}
function js(e, t, n, r, i, a, o, s = null) {
	let [c, l, u, d] = t.range, f = o === "door" || o === "entry" || o === "gate", p = i.left + (i.left === c ? 60 : 1), m = i.right - (i.right === l ? 60 : 1), h = i.bottom + (i.bottom === u ? f ? t.gate ? 0 : t.wall.id.startsWith("ext") ? 16 : 8 : 60 : 1), g = i.top - (i.top === d ? 60 : 1), _ = i.hinge === "high" ? m : p, v = t.fitting?.leaf_use === "one_daily_both_for_wide_access", y = N.open.has(t.id) && i.hinge !== null && (!v || i.hinge === "low" || N.open.has(t.id + ":secondary")), b = y ? Math.PI * .48 : 0, x = (i.hinge === "high" ? -1 : 1) * a, S = (e, n, r) => {
		if (t.gate && y) return Ts(t, e, g - r, g + n);
		if (i.hinge === "bottom" && y) {
			let i = a * Math.PI / 12;
			return Ts(t, e, n * Math.cos(i) + (r - h) * Math.sin(i), h + (r - h) * Math.cos(i) - n * Math.sin(i));
		}
		let o = e - _;
		return Ts(t, _ + o * Math.cos(b) - n * x * Math.sin(b), n * Math.cos(b) + o * x * Math.sin(b), r);
	};
	(o === "window" || v) && t.panelBarriers.push({
		a: S(p, 0, h),
		b: S(m, 0, h),
		top: g
	});
	let C = (r, i, a, o, s = -22, c = 22) => {
		let l = [
			[
				r,
				s,
				i
			],
			[
				a,
				s,
				i
			],
			[
				a,
				c,
				i
			],
			[
				r,
				c,
				i
			],
			[
				r,
				s,
				o
			],
			[
				a,
				s,
				o
			],
			[
				a,
				c,
				o
			],
			[
				r,
				c,
				o
			]
		].map((e) => S(...e));
		for (let r of [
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
		]) e.face(n, r.map((e) => l[e]), null, t.id);
	};
	if (o === "door" || o === "gate") {
		if (t.fitting?.grille_finish === "match_leaf") {
			let r = (m - p) * .21, i = p + r, a = m - r, o = h + 75, s = h + 215;
			C(p, h, m, o), C(p, s, m, g), C(p, o, i, s), C(a, o, m, s);
			for (let e of [-26, 26]) C(i - 7, o - 7, a + 7, o, e - 2, e + 2), C(i - 7, s, a + 7, s + 7, e - 2, e + 2), C(i - 7, o, i, s, e - 2, e + 2), C(a, o, a + 7, s, e - 2, e + 2);
			for (let r = o + 5; r + 12 < s; r += 21) e.face(n, [
				[
					i,
					-19,
					r
				],
				[
					a,
					-19,
					r
				],
				[
					a,
					19,
					r + 12
				],
				[
					i,
					19,
					r + 12
				]
			].map((e) => S(...e)), null, t.id);
		} else C(p, h, m, g);
		for (let e = h + 250; e < g - 200; e += 500) C(p + 70, e, m - 70, e + 15, -27, -22);
	} else {
		let n = o === "entry" ? 85 : 40, a = p + n, s = m - n, c = h + n, l = g - n;
		C(p, h, a, g), C(s, h, m, g), C(a, h, s, c), C(a, l, s, g);
		for (let e = 1; e < i.columns; e++) {
			let t = a + (s - a) * e / i.columns;
			C(t - 8, c, t + 8, l, -10, 10);
		}
		for (let e = 1; e < i.rows; e++) {
			let t = c + (l - c) * e / i.rows;
			C(a, t - 8, s, t + 8, -10, 10);
		}
		e.face(r, [
			[
				a,
				0,
				c
			],
			[
				s,
				0,
				c
			],
			[
				s,
				0,
				l
			],
			[
				a,
				0,
				l
			]
		].map((e) => S(...e)), null, t.id);
	}
	if (o === "entry" && i.hinge === "low" && C(m - 18, h, m + 6, g, -30, -22), f && !t.gate) {
		let e = i.hinge === "high" ? p + 35 : m - 95;
		C(e, h + 950, e + 60, h + 980, -42, -20);
	}
	if (s) {
		let t = h + (g - h) / 3;
		for (let n of [-22, 22]) {
			let r = [
				[
					p,
					n,
					h
				],
				[
					m,
					n,
					h
				],
				[
					m,
					n,
					t
				],
				[
					p,
					n,
					t
				]
			].map((e) => S(...e));
			e.face(s, n < 0 ? r : r.reverse());
		}
	}
}
function Ms(e, t = !0) {
	let n = e.openings.find((t) => t.id === e.doorFittingFocus && t.fitting?.requirement === "transfer_grille"), r = n ? "openingLeaves" + n.floor : null, i = n ? e.resetLayer("doorFittingGuide", [
		.92,
		.64,
		.22
	], {
		order: 23,
		opacity: .57,
		depthPriority: (e.layers.get(r)?.depthPriority || 0) + 4,
		showEdges: !1,
		explodeOrder: n.floor === 1 ? 1 : 3,
		dependsOn: r
	}) : null;
	for (let r of [1, 2]) {
		let a = J === "house" || J === "floor" + r, o = r === 1 ? 1 : 3, s = e.resetLayer("openingLeaves" + r, [
			.39,
			.27,
			.19
		], t ? {} : {
			visible: a,
			explodeOrder: o
		}), c = e.resetLayer("glass" + r, [
			.45,
			.66,
			.71
		], {
			...t ? {} : {
				visible: a,
				opacity: .35,
				explodeOrder: o
			},
			order: 22,
			showEdges: !1
		});
		for (let t of e.openings) {
			if (t.floor !== r || t.roofWindow) continue;
			if (t.archGlass) {
				e.face(c, t.archGlass, null, t.id);
				continue;
			}
			if (t.panelBarriers = [], !t.door) {
				let n = (r === 1 ? gc : _c)[Number(t.wall.id.match(/\d+$/)[0]) - 1];
				for (let r of t.panels) js(e, t, s, c, r, -n[t.cross], "window");
				continue;
			}
			let [a, o, l, u] = t.range, d = (a + o) / 2, f = {
				left: a,
				right: o,
				bottom: l,
				top: u,
				hinge: t.swing?.hinge_end || "low",
				columns: 2,
				rows: 3
			};
			if (f.hinge === "both") js(e, t, s, c, {
				...f,
				right: d,
				hinge: "low"
			}, t.swing.cross_sign, "entry"), js(e, t, s, c, {
				...f,
				left: d,
				hinge: "high"
			}, t.swing.cross_sign, "entry");
			else if (t.prefix === "door.2") {
				let n = u - (u - l) * .16;
				js(e, t, s, c, {
					...f,
					bottom: n,
					hinge: null,
					rows: 1
				}, 0, "window"), js(e, t, s, c, {
					...f,
					top: n
				}, t.swing.cross_sign, "door");
			} else js(e, t, s, c, f, t.swing?.cross_sign || 1, t.gate ? "gate" : "door", t === n ? i : null);
		}
		t && (e.commitLayer(s), e.commitLayer(c));
	}
	t && (i && e.commitLayer(i), hl(e, !0), F(e), N.selected && Gc(N.selected), e.request());
}
function Ns() {
	let e = {
		floor1: "Первый этаж",
		floor2: "Мансарда",
		roof: "Скаты"
	}, t = {
		window: "Окна",
		door: "Двери",
		gate: "Ворота"
	}, n = (e) => e.map((e) => U(e, 3)).join(" × ");
	return z(["facts", "experience"], () => {
		let { rows: r, schedule: i, summary: a, reference_sheets: o, door_fittings: s, reveals: c } = I.experience.opening_takeoff, l = new Map(I.experience.rooms.map((e) => [e.id, e])), u = r.find((e) => e.arch), d = r.find((e) => e.id === "leaf:w-west-garage-low"), f = r.filter((e) => e.kind !== "window"), p = f.filter((e) => e.clearance.head_mm === 0).length, m = f.filter((e) => e.clearance.sides_mm.every((e) => e === 0)).length, h = (e, t) => i.filter((t) => e === "window" == (t.kind === "window")).reduce((e, n) => e + n[t], 0);
		K("АР-5…7 / АР-16…17 / АР-22", "Окна, двери и ворота", `
   <p>В 3D размещены ${h("window", "model_count")} окон и ${h("door", "model_count")} дверных блоков с воротами. Общие количества совпадают с АР-16. В модели приняты марки и открывание по АР-5/6 — одна дверь 7 и восемь дверей 8. В исходной АР-16 записаны две и семь, в действующей редакции — одна и восемь. Для заказа сторону петель сверяют с косяком на плане.</p>
   <div class="table-wrap"><table id="opening-schedule"><thead><tr><th>Марка</th><th>Характеристика по АР-16</th><th>Блок, мм</th><th>Исходная АР-16, шт.</th><th>Первый этаж</th><th>Мансарда</th><th>Скаты</th><th>Разница с исходной, шт.</th></tr></thead><tbody>
   ${i.map((e) => `<tr data-opening-mark="${e.prefix}"><th>${e.kind === "window" ? e.mark : "Дверь " + e.mark}</th><td>${V(e.description)}</td><td>${n(e.block_size_mm)}</td><td>${W(e.input_fact_ids[0], U(e.project_count))}</td>
    ${[
			"floor1",
			"floor2",
			"roof"
		].map((t) => `<td>${U(e.model_by_section[t])}</td>`).join("")}
    <td>${e.difference ? `<span class="status amber">${e.difference > 0 ? "+" : ""}${U(e.difference)}</span>` : "0"}</td></tr>`).join("")}
   </tbody></table></div>
   <h4>Комплектация дверей</h4>
   <div class="table-wrap"><table id="door-fittings-takeoff"><thead><tr><th>Дверь</th><th>Смежные помещения</th><th>Требование</th><th>Блоков</th></tr></thead><tbody>
   ${s.map((e) => `<tr data-fitting-row="${V(e.id)}"><th><button class="link-button" data-opening-focus="${V(e.id)}" data-door-fitting-focus>Марка ${V(e.prefix.split(".")[1])} · 3D ↗</button></th>
    <td>${e.adjacent_room_ids.map((e) => e === null ? "Улица" : V(l.get(e).number + " · " + l.get(e).name)).join(" / ")}</td>
    <td>${e.decision_id === "D18-BATH19" ? "Вентрешётка в полотне · решение владельца" : W(e.input_fact_ids[0], e.requirement === "transfer_grille" ? "Вентрешётка в полотне" : "Самозакрывание")}${e.grille_finish === "match_leaf" ? "<br>В цвет полотна" : ""}${e.leaf_use === "one_daily_both_for_wide_access" ? "<br>Одна повседневная створка, обе для широкого прохода" : ""}${e.device_type === "concealed_closer" ? "<br>Скрытый доводчик · выбор владельца" : ""}</td><td>${U(e.blocks)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Размеры и свободное сечение решёток, артикулы доводчиков и количество механизмов на каждый блок уточняются. Для ванной № 19 решётка согласована владельцем 26.11.2026.</p>
   <details id="opening-reveals-takeoff"><summary>Внутренние откосы · штукатурка по сетке</summary>
    <p>${W("opening.reveal.finish", "АР-2, п. 15")}. Площадь от внутренней грани стены до условной рамы глубиной ${U(c.frame_depth_mm)} мм. Нижние грани окон и откос ворот приведены отдельно. Для ОК-11 геометрия откосов входит в обмер подшивки. Сетка, толщина и расход состава открыты.</p>
    <div class="table-wrap"><table><thead><tr><th>Зона</th><th>Проёмов</th><th>Сторон из помещений</th><th>Верх и бока, м²</th><th>Нижние грани, м²</th></tr></thead><tbody>
    ${c.summary.map((t) => `<tr><th>${t.scope === "gate" ? "Ворота гаража" : e[t.section]}</th><td>${U(t.openings)}</td><td>${U(t.interior_sides)}</td><td>${U(t.upper_and_sides_m2, 6)}</td><td>${U(t.lower_m2, 6)}</td></tr>`).join("")}
    </tbody></table></div>
    <label for="opening-reveal-select">Проём</label> <select id="opening-reveal-select">
    ${c.rows.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}
    </select>
    <button id="opening-reveal-scene" data-opening-focus="${V(c.rows[0].id)}" data-opening-reveal-focus>Откос в модели ↗</button>
    <div id="opening-reveal-preview"></div>
   </details>
   <h4>Зазоры по геометрии модели</h4>
   <p>По номинальным размерам у ${U(p)} дверных блоков, включая ворота, верхний зазор равен 0 мм. У ${U(m)} из них боковые зазоры тоже равны 0 мм. Рабочие монтажные швы, профили, стекло, фурнитура и крепёж остаются открыты.</p>
   <p>У нижнего окна гаража ширина проёма ${W("plan.floor_1.anchors.garage_south_window_label", "885 мм по АР-3")}. Боковые зазоры по ${U(d.clearance.sides_mm[0])} мм. При ${W("window.ОК-2.opening_width", "900 мм по АР-17")} они составят по 25 мм.</p>
   <p>У ОК-9 зазор в вершине ${U(u.clearance.head_mm, 3)} мм, наименьшее расстояние от дуги блока до дуги проёма ${U(u.clearance.arc_radial_min_mm, 3)} мм. При подписанном R1600 и хорде 3100 мм, с тем же положением низа, наименьшее расстояние ${U(u.arch.radius_block_fit.arc_radial_min_mm, 3)} мм. Рабочая форма дуги открыта.</p>
   <details><summary>Обмер по этажам</summary><div class="table-wrap"><table><thead><tr><th>Зона</th><th>Блоки</th><th>Шт.</th><th>Площадь контуров блоков, м²</th><th>Площадь проёмов, м²</th></tr></thead><tbody>
   ${a.map((n) => `<tr><th>${e[n.section]}</th><td>${t[n.kind]}</td><td>${U(n.count)}</td><td>${U(n.block_area_m2)}</td><td>${U(n.opening_area_m2)}</td></tr>`).join("")}
   </tbody></table></div><p>Площади измерены в плоскостях блоков. Для ОК-9 использована площадь круговых сегментов.</p></details>
   <details id="opening-instances"><summary>Все проёмы · ${U(r.length)}</summary><div class="table-wrap"><table><thead><tr><th>Зона</th><th>Блок в модели</th><th>Проём, мм</th><th>Блок, мм</th><th>Зазоры по бокам, мм</th><th>Снизу / сверху, мм</th></tr></thead><tbody>
   ${r.map((t) => `<tr><td>${e[t.section]}</td><th><button class="link-button" data-opening-focus="${V(t.id)}">${V(t.label)} ↗</button></th><td>${n(t.opening_size_mm)}</td>
    <td>${n(t.block_size_mm)}${t.block_status === "issued_size_for_display" ? "<br><small>Примерка по АР-17. Размер для заказа уточняется.</small>" : t.block_status === "owner_selected_frame_size" ? `<br><small>Отделка рамы изнутри — ${V(t.interior_frame_finish.toLowerCase())}. Производитель и артикул уточняются.</small>` : ""}</td><td>${t.clearance.sides_mm.map((e) => U(e, 3)).join(" / ")}</td><td>${U(t.clearance.bottom_mm, 3)} / ${U(t.clearance.head_mm, 3)}</td></tr>`).join("")}
   </tbody></table></div><p>Для арки приведён зазор в вершине. Прямоугольные вырезы под ОК-11 имеют габарит 925 × 1535 мм вдоль ската, с полным припуском 35 мм по каждой размерной оси. Для сплошного настила при уровне V инструкция FTP-V/FTU-V указывает прибавку 30–50 мм к ширине и 30–40 мм к высоте. Просвет каркаса в помещениях № 15, 17 и 19 составляет соответственно 940, 940 и 925 мм.</p></details>
   <div class="dialog-links">${o.map(([e, t]) => G("house_1", e, t)).join("")}</div>`);
		let g = B("opening-reveals-takeoff"), _ = B("opening-reveal-select"), v, y = () => hf(["floor1", "floor2"], () => {
			if (!g.isConnected || !g.open || v === _.value) return;
			let e = c.rows.find((e) => e.id === _.value), t = e.section === "floor1" ? 1 : 2, n = I[e.section], r = n.openings.find((t) => "leaf:" + t.id === e.id), i = ws(n, r, t), a = ks(i, e, !0), o = B("opening-reveal-preview");
			o.innerHTML = `<p>${V(e.sides.map((e) => {
				let t = l.get(e.room_id);
				return t.number + " · " + t.name + " (" + U(e.depth_mm) + " мм)";
			}).join(" / "))}. Верх и бока ${U(e.upper_and_sides_m2, 6)} м². Нижняя грань ${U(e.lower_m2, 6)} м².</p>
    <canvas width="520" height="288" class="fit-width"></canvas>`;
			let s = [
				i.axis,
				i.cross,
				2
			], u = s.map((e) => [
				0,
				1,
				2
			].map((t) => Number(t === e))), d = s.map((e) => [i.b[e], i.b[e + 3]]);
			Xa(o.querySelector("canvas"), a, u, [
				0,
				0,
				0
			], d, null), ht(o.querySelector("canvas"), {
				title: e.label || r.label,
				sheets: [["house_1", t === 1 ? 6 : 7]],
				source: "Откосы · геометрия модели",
				faces: a,
				axes: u,
				names: [
					"Вдоль проёма",
					"Поперёк проёма",
					"Высота"
				],
				placement: () => B("opening-reveal-scene").click()
			}), v = e.id;
		});
		g.addEventListener("toggle", y), _.addEventListener("change", () => {
			B("opening-reveal-scene").dataset.openingFocus = _.value, y();
		}), B("dialog-body").querySelectorAll("[data-opening-focus]").forEach((e) => {
			e.onclick = () => {
				let t = r.find((t) => t.id === e.dataset.openingFocus);
				B("source-dialog").close(), $(L ? t.section === "roof" ? "roof" : "masonry" : "model", t.section, () => {
					let n = q.sceneObjects.get(t.id);
					if (!n) return;
					let r = t.id, i = e.hasAttribute("data-door-fitting-focus") ? s.find((e) => e.id === t.id) : null, a = t.wall_id?.match(/^(upper-)?ext(\d+)$/);
					if (a) {
						let e = (a[1] ? _c : gc)[Number(a[2]) - 1];
						q.yaw = Math.atan2(-e[0], -e[1]), q.pitch = Math.PI / 2;
					}
					if (i?.requirement === "transfer_grille") {
						let e = q.openings.find((e) => e.id === t.id);
						q.doorFittingFocus = t.id, Ms(q);
						let n = t.id === "leaf:d-wc1" ? 0 : Math.PI;
						q.yaw = n + .22 - (e.axis === 0 ? 0 : Math.PI / 2), q.pitch = .66, B("cut").value = Math.ceil(e.range[3] / 10) * 10 + 10, B("cut").dispatchEvent(new Event("input")), Q();
					}
					if (e.hasAttribute("data-opening-reveal-focus")) {
						let e = q.openings.find((e) => e.id === t.id), { sides: n } = c.rows.find((e) => e.id === t.id);
						r = "opening-reveal:" + e.opening.id, q.layers.get("openingReveals" + e.floor).visible = !0;
						let i = n[0].wall_face_mm < n[0].frame_face_mm ? 0 : Math.PI;
						q.yaw = i + .32 + (e.axis === 0 ? 0 : Math.PI / 2), q.pitch = .66, B("cut").value = Math.ceil(e.b[5] / 10) * 10 + 10, B("cut").dispatchEvent(new Event("input")), Q();
					}
					let o = n.bounds;
					q.target = o.slice(0, 3).map((e, t) => (e + o[t + 3]) / 2), q.span = Math.max(2800, ...o.slice(3).map((e, t) => (e - o[t]) * 1.8)) * q.fitAspect(), q.pan = [0, 0], Gc(r), q.request();
				});
			};
		});
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-opening-takeoff]") && Ns();
});
function Ps(e) {
	let t = e.filter((t, n) => !n || Math.hypot(t[0] - e[n - 1][0], t[1] - e[n - 1][1]) > 1e-6);
	return t.length > 1 && Math.hypot(t[0][0] - t.at(-1)[0], t[0][1] - t.at(-1)[1]) < 1e-6 && t.pop(), t.length < 3 || M.area(t) < .001 ? [] : t.reduce((e, n, r) => {
		let i = t[(r + 1) % t.length];
		return e + n[0] * i[1] - i[0] * n[1];
	}, 0) < 0 ? t.reverse() : t;
}
function Fs(e, t, n, r) {
	return [
		[e, t],
		[n, t],
		[n, r],
		[e, r]
	];
}
function Is(e, t, n, r, i) {
	let a = e[n], o = a.axis, s = 1 - o, c = t[n][s];
	r ??= H("wall.external.xps_thickness") + H("wall.external.air_gap"), i ??= r + H("wall.external.facing_thickness");
	let l = (n, r) => {
		let i = e[n], a = 1 - i.axis, o = i.bounds_mm.map(Number), s = t[n][a];
		return (s > 0 ? o[a + 2] : o[a]) + s * r;
	}, u = (e, t) => {
		let r = [];
		return r[o] = l(e, t), r[s] = l(n, t), r;
	}, d = (n + e.length - 1) % e.length, f = (n + 1) % e.length;
	return {
		wall: a,
		axis: o,
		cross: s,
		sign: c,
		foot: Ps([
			u(d, r),
			u(f, r),
			u(f, i),
			u(d, i)
		]),
		outer: [l(d, i), l(f, i)].sort((e, t) => e - t),
		face: l(n, i),
		inner: l(n, r),
		backing: []
	};
}
function Ls(e, t, n, r) {
	let i = (t, n) => e.axis === 0 ? [
		t[0],
		n,
		t[1]
	] : [
		n,
		t[0],
		t[1]
	], a = t.map((e) => i(e, n)), o = t.map((e) => i(e, r));
	return [
		[...a].reverse(),
		o,
		...a.map((e, t) => {
			let n = (t + 1) % a.length;
			return [
				e,
				a[n],
				o[n],
				o[t]
			];
		})
	];
}
function Rs(e) {
	let t = e.flat();
	if (!t.length) return [];
	let n = [0, 1].map((e) => Math.min(...t.map((t) => t[e]))), r = [0, 1].map((e) => Math.max(...t.map((t) => t[e]))), i = [];
	for (let t of I.roof_geometry.eave_junctions.wall_caps) {
		if ([0, 1].some((e) => t.polygon_mm.every((t) => t[e] <= n[e] + 1e-7) || t.polygon_mm.every((t) => t[e] >= r[e] - 1e-7))) continue;
		let [a, o, s] = t.plane, c = ef($d(e, t.polygon_mm), [
			a,
			o,
			-1,
			s - Fd(t.plane)
		]);
		c.length && i.push(c);
	}
	return i;
}
function zs(e, t, n, r, i) {
	let a = e.foot.map((t) => t[e.axis]), o = [Fs(Math.min(...a), t, Math.max(...a), n)];
	for (let e of r) o = o.flatMap((t) => M.subtract(t, e));
	return o.flatMap((t) => {
		let n = $d(Ls(e, t, e.inner, e.face), e.foot);
		return i ? Rs(n) : n.length ? [n] : [];
	});
}
function Bs(e) {
	return e.opening.arch ? Ps((e.archPolygon ?? Es(e, e.b[e.axis], e.b[e.axis + 3], e.b[2], e.opening.arch.rise_mm)).map((t) => [t[e.axis], t[2]])) : Fs(e.b[e.axis], e.b[2], e.b[e.axis + 3], e.b[5]);
}
function Vs(e, t, n, r) {
	let i = e === 2, a = I["floor" + e].walls.filter((e) => e.id.startsWith(i ? "upper-ext" : "ext")), o = Number(I.slab2.bottom_mm), s = Number(I.slab2.top_mm);
	return a.map((c, l) => {
		let u = Is(a, i ? _c : gc, l, n, r), d = t.filter((e) => e.wall.id === c.id), f = {
			id: "facade:" + c.id,
			run: u,
			floor: e,
			openings: d,
			holes: d.map(Bs),
			z0: i ? s : Number(c.base_mm),
			z1: i ? H("level.roof.ridge.elevation") * 1e3 : Number(c.top_mm),
			roofCut: i
		}, p = {
			id: "display-junction:" + c.id,
			run: u,
			floor: e,
			openings: [],
			holes: [],
			z0: o,
			z1: s,
			roofCut: !1
		};
		return i ? [p, f] : [f];
	}).flat();
}
function Hs(e, t, n, r = n.id) {
	let { run: i } = n, a = zs(i, n.z0, n.z1, n.holes, n.roofCut);
	i.backing = Us(i, a);
	for (let n of a) for (let i of n) e.face(t, i, null, r);
}
function Us(e, t) {
	return t.flat().filter((t) => t.every((t) => Math.abs(t[e.cross] - e.face) < 1e-5)).map((t) => Ps(t.map((t) => [t[e.axis], t[2]]))).filter((e) => e.length);
}
function Ws(e, t, n) {
	return t.flatMap(([t, r, i]) => n.map(([n, a, o, s]) => {
		let c = Math.min(n, o), l = Math.max(n, o);
		return {
			polygon_mm: Fo(e === 0 ? [
				t,
				c,
				r,
				l
			] : [
				c,
				t,
				l,
				r
			]),
			bottom_plane: [
				i[0],
				i[1],
				i[2] + a
			],
			top_plane: [
				i[0],
				i[1],
				i[2] + s
			]
		};
	}));
}
function Gs(e, t, n) {
	let r = t.thickness_mm, i = e.wall_face_mm, a = n.outward_shift_mm, o = (t) => i + e.sign * (a + t);
	return Ws(e.axis, e.profile, [[
		o(0),
		0,
		o(t.shelf_width_mm),
		r
	], [
		o(0),
		r,
		o(r),
		t.web_height_mm
	]]);
}
function Ks(e, t, n, r) {
	let i = e.face, a = i + e.sign * n;
	return e.backing.flatMap((n) => {
		let o = Ps(vl(Ps(t), n));
		if (!o.length) return [];
		let s = Ls(e, o, i, a);
		return r ? Rs(s) : [s];
	});
}
function qs(e) {
	let t = (t) => H(`decor.${e}.${t}`), n = t("lower_height"), r = t("lower_depth"), i = t("profile_height") - t("top_height"), a = [[
		0,
		n,
		r
	]];
	return e === "Д-7" && a.push([
		n,
		n + t("middle_height"),
		r + t("middle_depth_increment")
	]), a.push([
		i,
		t("profile_height"),
		t("profile_depth")
	]), a;
}
function Js(e, t, n, r, i, a) {
	let o = (e + t) / 2, s = (t - e) / 2, c = (s * s + r * r) / (2 * r), l = Math.asin(s / c), u = n + r - c, d = (e, t) => {
		let n = -l + 2 * l * t / 96;
		return [o + (c + e) * Math.sin(n), u + (c + e) * Math.cos(n)];
	};
	return Array.from({ length: 96 }, (e, t) => [
		d(i, t),
		d(i, t + 1),
		d(a, t + 1),
		d(a, t)
	]);
}
function Ys(e) {
	let { run: t } = e, n = [];
	for (let r of e.openings) {
		let i = r.opening.id, { b: a, axis: o } = r, [s, c] = [a[o], a[o + 3]], l = a[2], u = a[5], d = (a, l, u, d, f) => {
			let p = `decor.${a}.`, m = [
				"quantity",
				"profile_height",
				"profile_depth",
				"lower_height",
				"lower_depth",
				"top_height"
			].concat(a === "Д-7" ? ["middle_height", "middle_depth_increment"] : [], [l]).map((e) => p + e), h = qs(a).flatMap(([n, r, i]) => d(n, r).flatMap((n) => Ks(t, n, i, e.roofCut)));
			n.push({
				id: `decor:opening:${i}${a === "Д-5" ? ":sill" : ""}`,
				opening_id: i,
				wall_id: t.wall.id,
				mark: a,
				floor: "floor" + e.floor,
				label: r.opening.label,
				axis: o,
				station_mm: (s + c) / 2,
				mode: u,
				length_mm: f,
				fact_ids: m,
				solids: h
			});
		};
		if (i === "d-gate" || i === "w-balcony") {
			let e = i === "d-gate";
			d(e ? "Д-3" : "Д-7", e ? "garage_head" : "balcony_head", "head", (e, t) => [Fs(s, u + e, c, u + t)], c - s);
		} else if (i === "upper-w9") {
			let e = r.opening.arch.rise_mm, t = ((c - s) ** 2 / 4 + e ** 2) / (2 * e);
			d("Д-6", "arc_head", "arc", (t, n) => Js(s, c, l, e, t, n), 2 * t * Math.asin((c - s) / (2 * t)));
			let n = l - H("decor.Д-5.profile_height");
			d("Д-5", "arch_sill", "sill", (e, t) => [Fs(s, n + e, c, n + t)], c - s);
		} else {
			let e = {
				"w-north-guest": "north_windows",
				"w-north-living": "north_windows",
				"w-east-north": "east_windows",
				"w-east-kitchen": "east_windows",
				"upper-w8-east": "east_windows",
				"w-west-shower": "west_windows",
				"w-west-guest": "west_windows",
				"w-west-garage-low": "west_windows",
				"w-west-garage-high": "west_windows"
			}[i];
			if (!e) continue;
			d("Д-6", e, "frame", (e, t) => [
				[
					[s - t, l],
					[s - e, l],
					[s - e, u + e],
					[s - t, u + t]
				],
				[
					[s - e, u + e],
					[c + e, u + e],
					[c + t, u + t],
					[s - t, u + t]
				],
				[
					[c + e, l],
					[c + t, l],
					[c + t, u + t],
					[c + e, u + e]
				]
			], c - s + 2 * (u - l));
		}
	}
	return n;
}
function Xs(e) {
	let t = X(e, "facadeXps", {
		visible: !1,
		showEdges: !1
	});
	for (let n of [1, 2].flatMap((t) => Vs(t, e.openings, 0, H("wall.external.xps_thickness")))) Hs(e, t, n, "facade-xps:" + n.id);
	return t;
}
function Zs(e) {
	let t = J === "house", n = X(e, "facade", {
		visible: t,
		showEdges: !1
	}), i = X(e, "mouldings", {
		visible: t,
		showEdges: !1
	}), a = H("decor.Д-6.profile_height"), o = H("decor.Д-1.width"), s = H("decor.Д-1.profile_height"), c = Number(I.slab2.bottom_mm);
	for (let t of [1, 2].flatMap((t) => Vs(t, e.openings))) {
		let { run: r, openings: l } = t, u = r.wall, d = t.floor === 2;
		if (Hs(e, n, t), !t.id.startsWith("display-junction:")) {
			if (P(e, "facade:" + u.id, {
				title: "Облицовка · " + u.label,
				facts: [
					"wall.external.facing_thickness",
					"wall.external.air_gap",
					"wall.external.xps_thickness"
				],
				sheets: [["house_1", 12]],
				note: "По цокольному узлу АР-11 лицевой кирпич толщиной 120 мм опирается на наружную часть фундамента через гидроизоляцию. За кирпичом показаны воздушный зазор 30 мм, утеплитель 50 мм и газобетон 400 мм."
			}), !d) {
				let [t, n] = r.outer, d = "decor:cornice:" + u.id, f = a + 10, p = l.map((e) => Fs(e.b[e.axis] - f, e.b[2] - f, e.b[e.axis + 3] + f, e.b[5] + f)), m = (t, n) => {
					let a = [t];
					for (let e of p) a = a.flatMap((t) => M.subtract(t, e));
					for (let t of a) for (let a of Ks(r, t, n, !1)) for (let t of a) e.face(i, t, null, d);
				}, h = Math.min(t + o, n), g = [[t, h], [Math.max(h, n - o), n]];
				for (let [e, t] of g) if (t > e) for (let n = 0; n + s <= c; n += s + 20) m(Fs(e, n, t, n + s), H("decor.Д-1.profile_depth"));
				P(e, d, {
					title: "Д-1 · угловые панели",
					facts: [
						"decor.Д-1.width",
						"decor.Д-1.profile_height",
						"decor.Д-1.profile_depth"
					],
					note: "Тыльные грани накладок совмещены с лицевым кирпичом. Раскладка по фасаду условная.",
					sheets: [["house_1", 19]]
				});
			}
			for (let n of Ys(t)) {
				for (let t of n.solids) for (let r of t) e.face(i, r, null, n.id);
				let t = R.get(n.fact_ids.at(-1)).source;
				P(e, n.id, {
					title: n.mark + " · " + n.label,
					facts: n.fact_ids,
					note: "Сечение по АР-18 на лицевой плоскости кирпича. Длины по кромке проёма. Концы, крепление и стыки открыты.",
					sheets: [["house_1", t.pdf_page], ["house_1", 19]]
				});
			}
		}
	}
	t && (Xs(e), $s(e));
	for (let t of I.roof_geometry.edges.filter((e) => e.kind === "eave")) tf(e, i, t);
	for (let t of I.roof_geometry.height_steps) if (!(t.max_height_difference_mm <= 100)) for (let [n, a, o, s] of At(t.polygon_mm)) {
		if (Math.abs(n[0] - a[0]) > .001 && Math.abs(n[1] - a[1]) > .001) continue;
		let t = n.map((e, t) => (e + a[t]) / 2), c = I.roof_geometry.cells.find((e) => [s, o].every((t) => Math.abs(M.z(e.plane, t) - t[2]) < .001) && e.polygon_mm.some((n, i) => {
			let a = e.polygon_mm[(i + 1) % e.polygon_mm.length], o = r(...t.slice(0, 2), n, a);
			return Math.hypot(n[0] + o * (a[0] - n[0]) - t[0], n[1] + o * (a[1] - n[1]) - t[1]) < .001;
		}));
		c && tf(e, i, {
			a_mm: n,
			b_mm: a
		}, c.plane);
	}
	P(e, "decor:eaves", {
		title: "Габарит отделки свесов",
		facts: ["roof.osb.thickness", "decor.Д-5.eave"],
		note: "Под настилом показан габарит примыкания. Рабочая раскладка Д-5 и крепление карниза открыты.",
		sheets: [
			["house_1", 14],
			["house_1", 19],
			["house_2", 24]
		]
	});
}
function Qs() {
	return Object.values(I.experience.facade_takeoff.contacts).flat().filter((e) => e.unmatched_m2 > 1e-8);
}
function $s(e) {
	let t = X(e, "facadeBearing", {
		visible: !1,
		showEdges: !1,
		order: 28
	});
	for (let n of Qs()) {
		let r = "facade-bearing:" + n.wall_id;
		for (let i of n.unmatched_polygons_mm) e.face(t, i.map((e) => [...e, n.z_mm - 2]), null, r);
		P(e, r, {
			title: "Облицовка · " + (n.slab_variants ? "смещение над входом" : "край проёма ворот"),
			note: `Участок без совпадения с опорной гранью в модели — ${U(n.unmatched_m2, 6)} м².`,
			sheets: [
				["house_1", 12],
				["house_1", 13],
				["house_2", n.slab_variants ? 12 : 7]
			]
		});
	}
}
function ec() {
	return z(["facts", "experience"], () => {
		let e = I.experience.facade_takeoff, t = {
			floor1: "Первый этаж",
			junction: "Полоса +3,020…+3,200",
			floor2: "Мансарда"
		}, n = {
			brick: "Лицевой кирпич",
			xps: "XPS 50 мм"
		}, r = (t) => e.summary.filter((e) => e.material === t && e.section !== "junction").reduce((e, t) => e + t.volume_m3, 0), [i, a, o, s] = e.quantities, c = (e, t) => `${U(r(t), 6)} м³ · по АР-1 ${W(e.fact_id, e.quantity + " м³")}`;
		K("АР-1 / АР-11…15", "Обмер наружных слоёв", `
   <p>Тела кирпича 120 мм и пробного слоя XPS 50 мм обмерены после вырезов под проёмы и кровельных подрезок. Полоса на уровне перекрытия показана отдельной строкой. Для ОК-9 вычтена форма арочного проёма из модели (${U(e.rows.find((e) => e.material === "brick" && e.wall_id === "upper-ext1" && e.section === "floor2").removed_face_m2, 6)} м²).</p>
   <div class="table-wrap"><table><thead><tr><th>Слой</th><th>Зона</th><th>До вырезов, м²</th><th>Проёмы, м²</th><th>Чистая грань, м²</th><th>Объём, м³</th></tr></thead><tbody>${e.summary.map((e) => `<tr><th>${n[e.material]}</th><td>${t[e.section]}</td><td>${U(e.gross_face_m2, 6)}</td><td>${U(e.removed_face_m2, 6)}</td><td>${U(e.net_face_m2, 6)}</td><td>${U(e.volume_m3, 6)}</td></tr>`).join("")}</tbody></table></div>
   <p>Два этажа без межэтажной полосы. Кирпич ${c(i, "brick")}, XPS ${c(a, "xps")}. Штукатурка ${W(o.fact_id, o.quantity + " м²")} и камень цоколя ${W(s.fact_id, s.quantity + " м²")} по АР-1. Их рабочие границы открыты.</p>
   <div class="buttons-row"><button data-facade-xps>Показать XPS в 3D</button><button data-facade-decor>Фасадные профили</button><button data-shaft-finishes>Утепление шахт и пояса Д-8/Д-9</button><button data-facing-angles>Уголки облицовки</button><button data-plinth-finish>Каменная отделка цоколя</button></div>
   <p>Гибкие связи ${U(e.ties.estimated_count[0])}–${U(e.ties.estimated_count[1])} шт. при ${e.ties.input_fact_ids.map((t, n) => W(t, String(e.ties.density_per_m2[n]))).join("–")} шт./м² и чистой площади кирпича двух этажей ${U(e.ties.field_area_m2, 6)} м². Раскладка связей, раствор, отходы и закупка открыты.</p>
   <h3>Сопоставление опорных граней</h3>
   <p>Над входом проверено прямое совпадение с нижней облицовкой и обоими контурами Пм 1. Для этого пролёта ранее примерена отдельная арочная полка.</p>
   <div class="buttons-row">${Qs().map((e) => "").join("")}</div>
   <button data-roof-detail="${V(e.entrance_support_detail_id)}">Примерка арочной полки</button>
   <button data-entrance-portal>Наружная арка в общей модели</button>
   <details><summary>Разбивка по участкам стен</summary><div class="table-wrap"><table><thead><tr><th>Стена</th><th>Зона</th><th>Лист</th><th>Лицевая грань, м²</th><th>Кирпич, м³</th><th>XPS, м³</th></tr></thead><tbody>
   ${e.rows.filter((e) => e.material === "brick").map((n) => {
			let r = e.rows.find((e) => e.id === n.id && e.material === "xps");
			return `<tr><th>${V(n.label)}</th><td>${t[n.section]}</td><td>${n.facade_sheet}</td><td>${U(n.net_face_m2, 6)}</td><td>${U(n.volume_m3, 6)}</td><td>${U(r.volume_m3, 6)}</td></tr>`;
		}).join("")}
   </tbody></table></div></details>
   ${e.reference_sheets.map(([e, t, n]) => G(e, t, n)).join("")}`);
	});
}
function tc() {
	return z(["facts", "experience"], () => {
		let e = I.experience.facade_takeoff.decor.rows, t = Array.from({ length: 9 }, (e, t) => "Д-" + (t + 1)), n = (t) => e.some((e) => e.id !== t.id && e.mark === t.mark && e.label === t.label) ? `${t.label} · ${t.axis === 0 ? "X" : "Y"} = ${U(t.station_mm, 1)} мм` : t.label;
		K("АР-12…15 / АР-18", "Фасадные профили", `
   <div class="table-wrap"><table><thead><tr><th>Марка</th><th>По АР-18</th><th>Длина у проёмов в модели</th></tr></thead><tbody>${t.map((t) => {
			let n = "decor." + t + ".quantity", r = R.get(n), i = e.filter((e) => e.mark === t), a = i.reduce((e, t) => e + t.length_mm, 0) / 1e3, o = r.unit === "count" ? "шт." : "м";
			return `<tr><th>${t}</th><td>${W(n, U(H(n)) + " " + o)}</td><td>${i.length ? U(a, 6) + " м" : "—"}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>Длины отложены по кромкам проёмов до подрезки. У Д-5 обмерен подоконный профиль ОК-9. Раскрой, карнизы Д-5, дуга Д-4 и замки Д-2 требуют рабочих привязок.</p>
   <button data-entrance-portal>Примерка Д-4 и Д-2 у входа</button>
   <div class="table-wrap"><table id="facade-decor-profile-rows"><thead><tr><th>Участок</th><th>Длина, м</th><th>Объём в модели, м³</th><th>Лист</th></tr></thead><tbody>
   ${e.map((e) => {
			let t = R.get(e.fact_ids.at(-1)).source;
			return `<tr><th><button data-decor-focus="${V(e.id)}">${e.mark} · ${V(n(e))} · ${e.floor === "floor1" ? "1-й этаж" : "мансарда"}</button></th><td>${U(e.length_mm / 1e3, 6)}</td><td>${U(e.volume_m3, 7)}</td><td>${G(t.source_id, t.pdf_page)}</td></tr>`;
		}).join("")}
   </tbody></table></div>${G("house_1", 19, "АР-18 · сечения и количества")}`);
	});
}
function nc(e) {
	return B("source-dialog").close(), $("model", "house", () => {
		let t = q, n = I.experience.facade_takeoff.decor.rows.find((t) => t.id === e), r = I.experience.facade_takeoff.rows.find((e) => e.id === "facade:" + n.wall_id), i = t.sceneObjects.get(e).bounds;
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = [
			"facade",
			"mouldings",
			"openingFrames1",
			"openingFrames2",
			"glass1",
			"glass2"
		].includes(e.id);
		t.target = i.slice(0, 3).map((e, t) => (e + i[t + 3]) / 2), t.span = Math.max(850, (i[r.axis + 3] - i[r.axis]) * 1.5, (i[5] - i[2]) * 1.5) * t.fitAspect(), t.yaw = (r.axis === 0 ? r.sign < 0 ? 0 : Math.PI : -r.sign * Math.PI / 2) + .2, t.pitch = 1.42, t.pan = [0, 0], Gc(e), Q(), t.request();
	});
}
function rc(e, t) {
	if (!t.rows.some((t) => t.id !== e.id && t.label === e.label)) return e.label;
	let n = Math.min(...e.profile.map((e) => e[0])), r = Math.max(...e.profile.map((e) => e[1]));
	return `${e.label} · ${e.axis === 0 ? "X" : "Y"} = ${U((n + r) / 2, 1)} мм`;
}
function ic() {
	return z(["facts", "experience"], () => {
		let e = I.experience.facing_angles, t = I.experience.facade_takeoff;
		K("КЖ-11…14 / АР-11", "Уголки облицовки над проёмами", `
   <div class="table-wrap"><table id="facing-angle-marks"><thead><tr><th>Марка</th><th>Участки, шт.</th><th>По полной длине, м</th><th>КЖ-14, м</th></tr></thead><tbody>${[
			"ПР-1",
			"ПР-3",
			"ПР-4",
			"ПР-5"
		].map((t) => {
			let n = e.rows.filter((e) => e.mark === t), r = n.reduce((e, t) => e + t.developed_m, 0), i = "lintel." + t + ".angle_125x8_length";
			return `<tr><th>${t}</th><td>${n.length}</td><td>${U(r, 6)}</td><td>${W(i, U(H(i)))}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>Для арок в метраж вошли дуга нижней грани и прямые концы. В сечении уголок показан с прямыми кромками. Длину профиля для закупки определяют после уточнения опирания и монтажной схемы.</p>
   <div class="row-controls">
    <label>Проём<select id="facing-angle-run">${e.rows.map((t) => `<option value="${V(t.id)}">${V(rc(t, e))}</option>`).join("")}</select></label>
    <label>Грань отсчёта<select id="facing-angle-placement">${e.variants.map((e) => `<option value="${e.id}">${V(e.label)}</option>`).join("")}</select></label>
   </div>
   <p id="facing-angle-fit"></p><button id="facing-angle-focus">Примерка уголка в 3D</button>
   <h3>Замкнутая опора ПР-4</h3>
   <p>Длина полки ${U(e.closed_entrance.developed_m, 6)} м по проверочной сборке. Две опоры по ${U(e.closed_entrance.bearing_mm2[0])} мм². В базовой сцене сталь входит в облицовку на ${U(t.closed_angle_review.brick_overlap_m3, 8)} м³.</p>

   <button data-entrance-portal>Наружная арка с выемками в общей модели</button>
   <div class="dialog-links">${G("house_1", 12, "АР-11 · цоколь и стена")}${G("house_2", 16, "КЖ-11 · сечения")}${G("house_2", 17, "КЖ-12 · мансарда")}${G("house_2", 18, "КЖ-13 · арки")}${G("house_2", 19, "КЖ-14 · спецификация")}</div>`);
		let n = B("facing-angle-run"), r = B("facing-angle-placement"), i = () => [e.rows.find((e) => e.id === n.value), e.variants.find((e) => e.id === r.value)], a = () => {
			let [e, n] = i(), r = t.angle_review.find((t) => t.id === e.id).placements.find((e) => e.id === n.id);
			B("facing-angle-fit").textContent = ac(e, n, r);
		};
		n.onchange = r.onchange = a, B("facing-angle-focus").onclick = () => oc(...i()), a();
	});
}
function ac(e, t, n) {
	return `Длина ${U(e.developed_m, 6)} м. В типовом сечении полка перекрывает ${U(t.projected_brick_bearing_width_mm)} из ${U(H("wall.external.facing_thickness"))} мм по глубине. Свес кирпича ${U(t.brick_overhang_mm)} мм. Пересечение с текущей облицовкой ${U(n.brick_overlap_m3, 8)} м³, с XPS ${U(n.xps_overlap_m3, 8)} м³.`;
}
function oc(e, t) {
	return B("source-dialog").close(), $(L ? "masonry" : "model", e.floor, () => {
		let n = q, r = I.experience.facing_angles, i = I.experience.facade_takeoff.angle_review.find((t) => t.id === e.id).placements.find((e) => e.id === t.id), a = "facing-angle:" + e.id, o = [
			"facade",
			"facadeXps",
			e.floor === "floor1" ? "floor1Lintels" : "upperLintels"
		];
		n.layers.has("facadeXps") || n.commitLayer(Xs(n));
		let s = X(n, "facingAngleTrial", {
			visible: !1,
			order: 27,
			showEdges: !1
		});
		N.savedVisibility = new Map([...n.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of n.layers.values()) e.visible = o.includes(e.id) || e === s;
		let c = o.map((e) => n.layers.get(e)), l = c.map((e) => e.opacity);
		for (let e of c) e.opacity = .22;
		for (let i of Gs(e, r, t)) M.prism(n, s, i, a);
		n.commitLayer(s), P(n, a, {
			title: "Уголок · " + rc(e, r),
			status: "facing_angle_trial",
			facts: e.fact_ids,
			note: ac(e, t, i),
			sheets: [
				["house_2", e.floor === "floor1" ? 16 : 17],
				["house_2", 19],
				["house_1", 12]
			]
		}), F(n);
		let u = n.sceneObjects.get(a).bounds;
		n.target = u.slice(0, 3).map((e, t) => (e + u[t + 3]) / 2), n.span = Math.max(1e3, (u[e.axis + 3] - u[e.axis]) * 1.38) * n.fitAspect(), n.yaw = (e.axis === 0 ? e.sign < 0 ? 0 : Math.PI : -e.sign * Math.PI / 2) + .25, n.pitch = 1.4, n.pan = [0, 0], Gc(a), n.layers.get("selection").visible = !1, B("selected-show-all").addEventListener("click", () => {
			c.forEach((e, t) => {
				e.opacity = l[t];
			}), Q(), n.request();
		}, { once: !0 }), Q(), n.request();
	});
}
function sc(e) {
	return B("source-dialog").close(), $("model", "house", () => {
		let t = q, n = Qs().find((t) => t.wall_id === e), r = n.unmatched_polygons_mm.flat();
		t.target = [...[0, 1].map((e) => r.map((t) => t[e])).map((e) => (Math.min(...e) + Math.max(...e)) / 2), n.z_mm], t.span = (n.slab_variants ? 4300 : 1300) * t.fitAspect(), t.pan = [0, 0];
		for (let e of t.layers.values()) e.visible = [
			"facade",
			"facadeBearing",
			"beams",
			"slab2",
			"slab"
		].includes(e.id);
		t.layers.get("facade").opacity = .34, t.labels = [], Q(), t.request();
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-facade-takeoff]") && ec(), e.target.closest("[data-facade-decor]") && tc();
	let t = e.target.closest("[data-decor-focus]");
	t && nc(t.dataset.decorFocus), e.target.closest("[data-facing-angles]") && ic(), e.target.closest("[data-facade-xps]") && (B("source-dialog").close(), $("model", "house", () => {
		for (let e of q.layers.values()) e.visible = [
			"facadeXps",
			"slab",
			"beams"
		].includes(e.id);
		Q(), q.request();
	}));
	let n = e.target.closest("[data-facade-bearing]");
	n && sc(n.dataset.facadeBearing);
});
function cc(e, t, n) {
	return Lo(e, t, Fo([
		n[0],
		n[1],
		n[3],
		n[4]
	]), [
		0,
		0,
		n[2]
	], [
		0,
		0,
		n[5]
	]);
}
function lc(e, t) {
	return [
		0,
		1,
		2
	].every((n) => Math.min(e.bounds[n + 3], t.bounds[n + 3]) - Math.max(e.bounds[n], t.bounds[n]) > .01);
}
function uc(e, t) {
	if (!lc(e, t)) return [e];
	let n = [], r = e.faces;
	for (let { plane: i } of t.sides) {
		let t = ef(r, i.map((e) => -e));
		if (t.length && n.push(Io(e.id, e.family, t)), r = ef(r, i), !r.length) break;
	}
	return n;
}
function dc(e, t, n) {
	let [r, i, a, o, s, c] = e.replacement_bounds_mm, [l, u] = e.clear_x_mm, d = e.bearing_z_mm, f = d - e.bed_thickness_mm, p = (e, t, n) => cc("entry-portal:" + e, t, n), m = [[
		"west",
		r,
		l
	], [
		"east",
		u,
		o
	]].flatMap(([e, t, n]) => [p(e, "brick", [
		t,
		i,
		a,
		n,
		s,
		f
	]), p("bed-" + e, "bed", [
		t,
		i,
		f,
		n,
		s,
		d
	])]), h = (e) => Ws(0, t.profile, e), g = (e, t, n) => Lo("entry-portal:" + e, t, n.polygon_mm, n.bottom_plane, n.top_plane), _ = h([[
		i,
		e.spring_mm - d,
		s,
		0
	]]).map((e) => g("head", "brick", {
		...e,
		top_plane: [
			0,
			0,
			c
		]
	})), v = Object.entries(t.pieces).flatMap(([e, t]) => h([t.rect_mm]).map((t) => g(e, "steel", t))), y = e.spring_mm - d, [b, x] = e.xps_offsets_mm, [S, C] = e.xps_y_mm, w = n.filter((e) => e.family === "xps"), T = h([[
		S,
		y + b,
		C,
		y + x
	]]).map((e) => g("xps", "xps", e)).flatMap((e) => w.reduce((e, t) => e.flatMap((e) => uc(e, t)), [e])), E = p("cut", "brick", e.replacement_bounds_mm), D = n.flatMap((e) => e.family === "brick" ? uc(e, E) : [e]), O = [p("cheek-recess", "brick", e.cheek_recess_mm), ...T], ee = D.flatMap((e) => e.family === "brick" ? O.reduce((e, t) => e.flatMap((e) => uc(e, t)), [e]) : [e]), te = e.centre_x_mm, ne = e.centre_z_mm + e.radius_mm, [re, ie, ae, oe] = [
		"bottom_width",
		"top_width",
		"profile_height",
		"profile_depth"
	].map((e) => H("decor.Д-2." + e)), se = [
		[te - re / 2, ne],
		[te + re / 2, ne],
		[te + ie / 2, ne + ae],
		[te - ie / 2, ne + ae]
	], ce = { axis: 0 }, le = (e, t, n) => Io("entry-portal:" + e, "decor", Ls(ce, t, i, i - n)), ue = qs("Д-4").flatMap(([t, n, r]) => Js(l, u, e.spring_mm, ne - e.spring_mm, t, n).flatMap((e) => M.subtract(Ps(e), se)).map((e) => le("arch-trim", e, r)));
	return {
		substituted: D,
		retained: ee,
		added: [
			...m,
			..._,
			...v,
			...T,
			...ue,
			le("key", se, oe)
		]
	};
}
function fc() {
	return z(["facts", "experience"], () => {
		let e = I.experience.entrance_portal, t = I.experience.facade_takeoff.entry_portal;
		K("АР-10 / АР-12 / КЖ-11 / КЖ-13", "Наружная арка входа", `
   <p>В примерке облицовка арки находится на ${U(e.offset_from_door_facing_mm)} мм впереди облицовки у двери. Чистый размер ${W("entrance.facing.plan_width", U(e.clear_x_mm[1] - e.clear_x_mm[0]) + " мм")}, минимальный просвет до стали ${U(t.toe_clear_height_mm, 2)} мм.</p>
   <div class="buttons-row"><button data-entry-portal-focus="facade">Арка и декор в 3D</button><button data-entry-portal-focus="section">Полка, постели и XPS в 3D</button></div>
   <div class="table-wrap"><table><thead><tr><th>Контакт</th><th>Слева, мм²</th><th>Справа, мм²</th></tr></thead><tbody>
   ${[
			["Полка с постелью", "shelf_on_bed_mm2"],
			["Постель с простенком", "bed_on_brick_mm2"],
			["Простенок с ростверком", "brick_on_plinth_mm2"]
		].map(([e, n]) => `<tr><th>${e}</th>${t.support.map((e) => `<td>${U(e[n], 1)}</td>`).join("")}</tr>`).join("")}
   </tbody></table></div>
   <p>Добавка к площади контакта межэтажной облицовки ${U(t.upper_contact_gain_mm2 / 1e6, 6)} м². Для щёк показана выемка под полку и местный XPS. Чистая добавка лицевой кладки ${U(t.brick_delta_m3, 6)} м³.</p>
   <p>Примерка совмещает облицовку, замкнутую полку и декор Д-4/Д-2. Размеры выемок, закрепление, водоотвод и фасадные швы требуют рабочей деталировки.</p>

   <div class="dialog-links">${G("house_1", 11)}${G("house_1", 13)}${G("house_1", 19)}${G("house_2", 16)}${G("house_2", 18)}</div>`);
	});
}
function pc(e, t) {
	let n = I.experience.entrance_portal, r = I.experience.facing_angles.closed_entrance, { retained: i, added: a } = dc(n, r, [["brick", []], ["xps", [0, H("wall.external.xps_thickness")]]].flatMap(([t, n]) => [1, 2].flatMap((r) => Vs(r, e.openings, ...n).flatMap(({ id: e, run: n, z0: r, z1: i, holes: a, roofCut: o }) => zs(n, r, i, a, o).map((n, r) => Io(e + ":" + r, t, n)))))), o = t === "section", s = {
		brick: "entryPortalBrick",
		steel: "entryPortalSteel",
		bed: "entryPortalBed",
		xps: "entryPortalXps",
		decor: "entryPortalDecor"
	}, c = X(e, "entryPortalContext", {
		visible: !1,
		showEdges: !1
	}), l = {};
	for (let [t, n] of Object.entries(s)) l[t] = X(e, n, {
		visible: !1,
		showEdges: !1,
		opacity: o && t === "brick" ? .14 : 1
	});
	if (!o) for (let t of i.filter((e) => e.family === "brick")) for (let n of t.faces) e.face(c, n);
	for (let t of a) for (let n of t.faces) e.face(l[t.family], n, null, t.id);
	for (let t of [c, ...Object.values(l)]) e.commitLayer(t);
	for (let [t, r] of Object.entries({
		head: "Кладка над аркой",
		west: "Западный простенок",
		east: "Восточный простенок",
		"bed-west": "Западная постель",
		"bed-east": "Восточная постель",
		shelf: "Полка L125 × 8",
		web: "Стенка L125 × 8",
		rear: "Замыкающая стенка",
		cap: "Верхняя полоса",
		heel: "Нижняя полоса",
		xps: "Местный XPS",
		"arch-trim": "Д-4 · арочный профиль",
		key: "Д-2 · замковая накладка"
	})) P(e, "entry-portal:" + t, {
		title: r,
		status: "entry_portal_trial",
		facts: [...n.input_fact_ids, ...n.decor_fact_ids[t] ?? []],
		sheets: [
			["house_1", 13],
			["house_1", 19],
			["house_2", 16],
			["house_2", 18]
		],
		note: "Примерка наружной плоскости входа в общей модели."
	});
	let u = [s.brick, s.steel];
	if (!o) return [
		...u,
		c.id,
		s.decor
	];
	let d = X(e, "entryPortalConcrete", {
		visible: !1,
		showEdges: !1,
		opacity: .28
	}), f = X(e, "entryPortalPlinth", {
		visible: !1,
		showEdges: !1
	});
	for (let t of I.floor1.entrance_arch.parts.filter((e) => e.material === "concrete")) M.prism(e, d, t, "entry-portal:concrete");
	let [p, m, , h, g] = n.replacement_bounds_mm, _ = I.foundation.plinth;
	for (let t of _.disjoint_rectangles_mm) {
		let [n, r, i, a] = t.map(Number), o = Math.max(n, p), s = Math.max(r, m), c = Math.min(i, h), l = Math.min(a, g + 100);
		o < c && s < l && e.box(f, o, s, +_.z_bottom_mm, c, l, +_.z_top_mm, "entry-portal:plinth", !1);
	}
	return e.commitLayer(d), e.commitLayer(f), P(e, "entry-portal:concrete", {
		title: "Бетонная арка ПР-4",
		facts: ["lintel.ПР-4.bottom_clear_width"],
		sheets: [["house_2", 18]]
	}), P(e, "entry-portal:plinth", {
		title: "Ростверк Фм 1 под простенками",
		sheets: [["house_2", 7]]
	}), [
		...u,
		d.id,
		f.id,
		s.bed,
		s.xps
	];
}
function mc(e) {
	return B("source-dialog").close(), $("model", "house", () => {
		let t = q, n = I.experience.entrance_portal, r = pc(t, e), i = e === "section", a = i ? [] : [
			"openingFrames1",
			"openingLeaves1",
			"glass1"
		];
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = r.includes(e.id) || a.includes(e.id);
		F(t), t.target = i ? [
			n.centre_x_mm,
			n.origin_face_mm,
			n.spring_mm - 230
		] : [
			n.centre_x_mm,
			n.origin_face_mm,
			1550
		], t.span = (i ? 3650 : 4550) * t.fitAspect(), t.yaw = i ? .49 : .12, t.pitch = i ? 1.27 : 1.5, t.pan = [0, 0], Gc("entry-portal:" + (i ? "shelf" : "head")), t.layers.get("selection").visible = !1, Q(), t.request();
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-entrance-portal]") && fc();
	let t = e.target.closest("[data-entry-portal-focus]");
	t && mc(t.dataset.entryPortalFocus);
});
var N = {
	objectMode: !1,
	dimensions: !1,
	roomLabels: !0,
	selectedServices: !0,
	waterCorner: !0,
	waterFit: !0,
	showPipes: !0,
	selected: null,
	open: /* @__PURE__ */ new Set(),
	scope: "both",
	courseDisplay: "all",
	row: 1,
	courseCache: null,
	section: 8,
	tourRoom: "entry",
	sewerDepth: null,
	sewerSlope: 2,
	sewerPlacement: "coordinated",
	sewerDepths: {}
}, hc = [
	"house",
	"floor1",
	"floor2",
	"foundation",
	"services3d",
	"foundation-stack",
	"masonry3d"
], gc = [
	[0, -1],
	[1, 0],
	[0, -1],
	[1, 0],
	[0, -1],
	[-1, 0],
	[0, -1],
	[1, 0],
	[0, -1],
	[1, 0],
	[0, 1],
	[1, 0],
	[0, 1],
	[-1, 0],
	[0, 1],
	[-1, 0]
], _c = [
	[0, -1],
	[1, 0],
	[0, -1],
	[1, 0],
	[0, -1],
	[1, 0],
	[0, 1],
	[1, 0],
	[0, 1],
	[-1, 0],
	[0, 1],
	[-1, 0]
];
function vc() {
	Object.assign(Y, {
		roofWindowFrames: ["Мансардные окна · рамы", [
			.26,
			.22,
			.19
		]],
		roofWindowLeaves: ["Мансардные окна · створки", [
			.32,
			.27,
			.22
		]],
		roofWindowGlass: ["Мансардные окна · стекло", [
			.41,
			.62,
			.69
		]],
		groundTextile: ["1 · Геотекстиль 300 г/м²", [
			.38,
			.41,
			.36
		]],
		polyethylene: ["4 · Армированный полиэтилен", [
			.39,
			.47,
			.48
		]],
		roomFloors: ["Полы и назначения комнат", [
			.79,
			.74,
			.62
		]],
		porchTiles: ["Керамогранит Крм 1", [
			.48,
			.49,
			.49
		]],
		openingFrames1: ["Рамы · первый этаж", [
			.28,
			.23,
			.19
		]],
		openingFrames2: ["Рамы · мансарда", [
			.28,
			.23,
			.19
		]],
		openingLeaves1: ["Двери и створки · первый этаж", [
			.39,
			.27,
			.19
		]],
		openingLeaves2: ["Двери и створки · мансарда", [
			.39,
			.27,
			.19
		]],
		glass1: ["Стекло · первый этаж", [
			.45,
			.66,
			.71
		]],
		glass2: ["Стекло · мансарда", [
			.45,
			.66,
			.71
		]],
		openingReveals1: ["Внутренние откосы · первый этаж", [
			.77,
			.57,
			.29
		]],
		openingReveals2: ["Внутренние откосы · мансардный уровень", [
			.77,
			.57,
			.29
		]],
		facade: ["Кирпичная облицовка · визуальный вариант", [
			.47,
			.36,
			.28
		]],
		facadeXps: ["XPS наружных стен · 50 мм", [
			.72,
			.47,
			.21
		]],
		facadeBearing: ["Расхождения опорных граней облицовки", [
			.87,
			.17,
			.09
		]],
		mouldings: ["Молдинги и русты · схема АР-18", [
			.91,
			.88,
			.78
		]],
		vents: ["Вентиляционные шахты ВК-1…3", [
			.5,
			.35,
			.25
		]],
		ventInsulation: ["Утепление шахт · НГ 50 мм", [
			.68,
			.64,
			.52
		]],
		ventCaps: ["Пояса шахт Д-8 и Д-9 · примерка", [
			.88,
			.84,
			.73
		]],
		fixtureDrains: ["Канализация · приборы и стояки", [
			.57,
			.4,
			.29
		]],
		coldDistribution: ["Холодная вода · к приборам", [
			.18,
			.5,
			.73
		]],
		hotDistribution: ["Горячая вода · к смесителям", [
			.79,
			.26,
			.2
		]],
		gasDistribution: ["Газ · трубопровод", [
			.91,
			.65,
			.13
		]],
		appliances: ["Оборудование кухни и котельной", [
			.83,
			.83,
			.77
		]],
		applianceTrim: ["Детали оборудования", [
			.27,
			.29,
			.28
		]],
		saunaWood: ["Сауна · обшивка", [
			.64,
			.42,
			.25
		]],
		saunaBenches: ["Сауна · полки", [
			.86,
			.66,
			.43
		]],
		saunaStove: ["Сауна · электрокаменка", [
			.32,
			.33,
			.33
		]],
		saunaStones: ["Сауна · камни и решётка", [
			.2,
			.22,
			.23
		]],
		rainwater: ["Дождевая вода · гараж", [
			.16,
			.49,
			.48
		]],
		sewer3d: ["К1 · канализационный отвод Ø110", [
			.71,
			.31,
			.16
		]],
		water3d: ["В1 · ввод воды Ø32", [
			.15,
			.48,
			.74
		]],
		sleeves3d: ["Гильзы · длина условная", [
			.45,
			.51,
			.5
		]],
		septic3d: ["Септик · место по пожеланию", [
			.57,
			.64,
			.49
		]],
		dimensions: ["Размеры · derived", [
			.75,
			.39,
			.12
		]],
		courseFull: ["Кладка · целые части", [
			.67,
			.74,
			.51
		]],
		courseCuts: ["Кладка · подрезки", [
			.76,
			.55,
			.3
		]],
		courseFrame: ["Каркасные перегородки", [
			.44,
			.59,
			.54
		]]
	});
}
function P(e, t, n) {
	e.objectInfo ??= /* @__PURE__ */ new Map(), e.objectInfo.set(t, {
		status: "derived_display_geometry",
		...n
	});
}
function yc(e) {
	for (let t of e.frameWindowScenario || []) P(e, t.id, {
		title: "Обрамление мансардного окна · условный вариант",
		status: t.status,
		facts: ["timber.1.width", "timber.1.height"],
		note: "Схемные перемычки и боковые доски 50×200 вокруг проходки. Расчёт усиления, крепёж и рабочие запилы не назначены."
	});
}
var bc = {
	user_design_scenario: "Вариант инженерной сети",
	inlet_mesh_trial: "Примерка сетки",
	lintel_rebar_trial: "Примерка арматуры",
	facing_angle_trial: "Примерка опоры облицовки",
	entry_portal_trial: "Примерка наружной арки",
	plinth_finish_trial: "Обмер каменной отделки",
	apron_profile_trial: "Примерка профиля отмостки",
	waterproofing_trial: "Примерка обмазочной гидроизоляции",
	garage_drain_trial: "Примерка водоотвода по АР-5",
	threshold_section_trial: "Сечение АР-10 в пределах проёма",
	owner_selected_closed_leaf_centre: "Стык под серединой закрытого полотна · выбор владельца",
	interior_layout_scenario_not_source_dimensions: "Вариант интерьера",
	display_threshold_not_construction_detail: "Вариант отделки",
	display_junction_not_structural_design: "Вариант примыкания",
	conditional_window_framing_not_engineered_header: "Вариант обрамления окна",
	source_opening_conditional_leaf: "Размер проёма по проекту",
	source_block_conditional_roof_location: "Размер блока по проекту",
	source_name_area_display_zone: "Название и площадь по проекту",
	derived_exposed_slab_to_plinth_faces: "Площадь открытой плиты по модели"
};
function xc(e, t, n, r, i) {
	for (let a of d.triangulate(n)) e.face(t, a.map((e) => [...n[e], r]), [
		0,
		0,
		1
	], i);
}
function Sc(e) {
	vc();
	for (let e of [1, 2]) for (let [t, n, r] of [
		[
			"fixtures",
			"Сантехника",
			[
				.92,
				.93,
				.89
			]
		],
		[
			"fixtureMetal",
			"Сантехника · металл",
			[
				.5,
				.57,
				.59
			]
		],
		[
			"fixtureWater",
			"Сантехника · вода и стекло",
			[
				.28,
				.6,
				.68
			]
		],
		[
			"fixtureCabinet",
			"Тумбы под раковины",
			[
				.56,
				.43,
				.29
			]
		]
	]) Y[t + e] = [n + " · " + e + " этаж", r];
	e.objectInfo = /* @__PURE__ */ new Map(), e.roomZoneOutlines = [], yc(e), e.openings = [], e.layers.has("roof") && (e.layers.get("roof").depthBias = 4);
	let t = [
		"house",
		"floor1",
		"floor2"
	].includes(J), n = [
		"foundation",
		"foundation-stack",
		"services3d"
	].includes(J);
	e.layers.has("stairPartitions") && P(e, "stair:wc-apron", {
		title: "Заполнение над проходом в санузел № 9",
		status: "display_junction_not_structural_design",
		note: "В модели заполнение между низом верхнего марша и перекрытием закрывает вид с лестницы в санузел. Проход из холла следует плану. Способ заполнения и примыкания требуют уточнения.",
		sheets: [
			["house_1", 4],
			["house_1", 6],
			["house_1", 10],
			["house_2", 20]
		]
	});
	let r = X(e, "groundTextile", {
		visible: n,
		explodeOrder: -5
	}), i = X(e, "polyethylene", {
		visible: n,
		explodeOrder: -2.5
	});
	if (xc(e, r, pf, -1250, "groundTextile"), e.foundationPassageMesh) {
		Rl(e, i, -850);
		for (let { row: t } of e.foundationPassageMesh.holes) P(e, "foundation-bore:" + t.id, {
			title: t.label + " · примерка проходки",
			status: "user_design_scenario",
			facts: t.fact_ids,
			sheets: [["embeds", 1], ["house_2", 7]],
			note: "Вертикальный вырез по наружному диаметру гильзы. Показаны Фм 1, подготовка и два полотнища. Монтажные отметки открыты."
		});
	} else xc(e, i, pf, -850, "polyethylene");
	if (P(e, "groundTextile", {
		title: "Геотекстиль под щебнем",
		note: "300 г/м² — поверхностная плотность, не толщина. В 3D показана плоскость −1.250.",
		facts: ["foundation.Фм1.geotextile_density"],
		sheets: [["house_2", 8]]
	}), P(e, "polyethylene", {
		title: "Армированный полиэтилен",
		note: "Между щебнем5–10 и В10. Толщина в источнике не назначена; показана плоскость.",
		sheets: [["house_2", 8]]
	}), t && (Zd(e), Ac(e), As(e), Yd(e), hl(e), Zs(e), Mc(e), Go(e)), ["house", "floor1"].includes(J) && ve(e), t && qe(e), J === "services3d" && Go(e), e.interiorObstacles = [], J === "house" && I.roof_frame && e.interiorObstacles.push(...ua().filter((e) => e.family === "posts").map((e) => Hd(e.id)).filter(Boolean)), Yo(e), ["house", "floor1"].includes(J) && Xo(e), Uc(e, n || t && N.showPipes), J === "services3d" && mr(e), J === "house" && (e.labels = []), ["roof", "frame"].includes(J) && hl(e), J === "frame" && Mc(e), J === "foundation-stack") {
		N.section = 8, e.labels = [];
		for (let t of e.layers.values()) t.visible = jl.some(([e]) => e === t.id);
		jl.forEach(([t], n) => {
			e.layers.get(t).explodeOrder = n - 6;
		}), e.explode = 1100;
	}
	if (J === "services3d") {
		e.pipeCircuit = "all", e.pipeFocus = "";
		for (let t of e.layers.values()) t.visible = [
			"slab",
			"beams",
			"services",
			"guides",
			"appliances",
			"applianceTrim",
			...Zo
		].includes(t.id) || t.id.startsWith("fixture");
		for (let t of e.layers.values()) /^(fixtures|fixtureCabinet|fixtureWater|fixtureMetal)[12]$/.test(t.id) && (t.opacity = .32);
		e.layers.get("slab").opacity = .1, e.layers.get("beams").opacity = .14;
	}
	J === "masonry3d" && Jc(e), t && Qd(e), F(e), Kc(e);
}
function Cc(e, t, n, r) {
	let i = X(e, "boilerTiles", { showEdges: !1 }), a = X(e, "boilerPlaster", { showEdges: !1 }), [o, s] = n.polygon_mm[0], [c, l] = n.polygon_mm[2], u = n.elevation_mm, d = I.experience.floor_finishes.waterproofing.rows.find((e) => e.id === n.id).geometry.find((e) => e.id === k.stairVariant);
	for (let [n, i, a, o] of d.floor_rectangles_mm) xc(e, t, [
		[n, i],
		[a, i],
		[a, o],
		[n, o]
	], u - 2, r);
	for (let t = o; t < c; t += 300) for (let n = s; n < l; n += 300) for (let [a, o, s, f] of d.floor_rectangles_mm) {
		let d = Math.max(a, t + 1.5), p = Math.min(s, Math.min(t + 300, c) - 1.5), m = Math.max(o, n + 1.5), h = Math.min(f, Math.min(n + 300, l) - 1.5);
		d < p && m < h && e.face(i, [
			[
				d,
				m,
				u
			],
			[
				p,
				m,
				u
			],
			[
				p,
				h,
				u
			],
			[
				d,
				h,
				u
			]
		], [
			0,
			0,
			1
		], r);
	}
	let p = Number(I.foundation.plinth.z_top_mm);
	for (let t of d.sides) {
		if (t.axis === 1 && t.outward === 1 && t.at_mm === c) continue;
		let n = t.axis, r = 1 - n, i = n === 0 ? [
			0,
			-t.outward,
			0
		] : [
			-t.outward,
			0,
			0
		];
		for (let o of t.backed_faces_mm) {
			let s = o.map((e) => [e[n], e[2]]), c = M.clip(M.clip(s, [
				0,
				1,
				-u
			]), [
				0,
				-1,
				p
			]);
			M.area(c) < 1e-5 || e.face(a, c.map(([e, a]) => n === 0 ? [
				e,
				t.at_mm + 2 * i[r],
				a
			] : [
				t.at_mm + 2 * i[r],
				e,
				a
			]), i, "wall:boiler-plinth");
		}
	}
	let m = [
		[
			"ext16",
			0,
			o,
			1
		],
		[
			"boiler",
			0,
			c,
			-1
		],
		[
			"bearingГ",
			1,
			s,
			1
		],
		[
			"bearingЕ",
			1,
			l,
			-1
		]
	];
	P(e, "finish:boiler-east", {
		title: "Отделка восточной стены котельной",
		facts: ["wall.boiler.base_support", "level.boiler_floor.elevation"],
		sheets: [["house_1", 10], ["house_1", 17]]
	});
	for (let t of f.solids(I.floor1)) {
		let n = m.find(([e]) => e === t.wall_id);
		if (!n) continue;
		let [r, i, d, f] = n, p = t.bounds, h = 1 - i;
		if (!(Math.abs(p[i + (f > 0 ? 3 : 0)] - d) > .01)) for (let t of yl(p, r)) {
			let n = t.polygon_mm.filter((e) => Math.abs(e[i] - d) < .01).map((e) => e[h]), p = Math.max(Math.min(...n), h ? s : o), m = Math.min(Math.max(...n), h ? l : c);
			if (m <= p) continue;
			let g = [p, m].map((e) => i ? [e, d] : [d, e]), _ = (e, t) => [
				e[0] + (i ? 0 : 2 * f),
				e[1] + (i ? 2 * f : 0),
				t
			], v = (e) => Math.max(u, M.z(t.bottom_plane, e));
			e.face(a, [
				_(g[0], v(g[0])),
				_(g[1], v(g[1])),
				...g.reverse().map((e) => _(e, M.z(t.top_plane, e)))
			], i ? [
				0,
				f,
				0
			] : [
				f,
				0,
				0
			], r === "boiler" ? "finish:boiler-east" : "wall:" + r);
		}
	}
}
function wc(e, t, n, r) {
	let i = A().disjoint_rectangles_mm.map((e) => e.map(Number)), a = n.id === "14" && Nr();
	a && i.push(a);
	let o = i.map(Fo), s = [];
	if (J === "house" && I.roof_frame) for (let e of ua().filter((e) => e.family === "beds" || e.post_base_plate)) {
		let [t, r, i, a, o, c] = Hd(e.id);
		i < n.elevation_mm && n.elevation_mm <= c && s.push(Fo([
			t,
			r,
			a,
			o
		]));
	}
	for (let i of d.triangulate(n.polygon_mm)) {
		let a = i.map((e) => n.polygon_mm[e]), c = o.map((e) => M.intersect(a, e)).filter((e) => M.area(e) > 1e-5), l = s.reduce((e, t) => e.flatMap((e) => M.subtract(e, t)), c);
		for (let i of l) e.face(t, i.map((e) => [...e, n.elevation_mm]), [
			0,
			0,
			1
		], r);
	}
}
function Tc(e, t, n, r) {
	let { polygon_mm: i, finish_plane: a } = n;
	for (let n of d.triangulate(i)) {
		let o = n.map((e) => [...i[e], M.z(a, i[e])]);
		e.face(t, o, null, r);
	}
}
function Ec(e, t, n, r) {
	let i = n.map((e) => e[0]), a = n.map((e) => e[1]), o = Math.min(...i), s = Math.max(...i), c = Math.min(...a), l = Math.max(...a), u = n[0][2], d = l - c, f = (n, i, a, o) => e.face(t, [
		[
			n,
			i,
			u
		],
		[
			a,
			i,
			u
		],
		[
			a,
			o,
			u
		],
		[
			n,
			o,
			u
		]
	], [
		0,
		0,
		1
	], r);
	if (I.foundation.garage_drain.grate.pattern !== "elongated_slots") {
		f(o, c, s, l);
		return;
	}
	let p = c + d / 8, m = l - d / 8;
	f(o, c, s, p), f(o, m, s, l);
	let h = Math.max(1, Math.round((s - o) / (d / 3))), g = (s - o) / h, _ = g / 4;
	for (let e = 0; e <= h; e++) {
		let t = o + e * g;
		f(Math.max(o, t - _), p, Math.min(s, t + _), m);
	}
}
function Dc(e, t) {
	let n = I.foundation.access_finishes, r = n.entry.cover_profile_mm, i = I.floor1.openings.find((e) => e.id === "d-entry"), a = (Number(i.bounds_mm[0]) + Number(i.bounds_mm[3])) / 2;
	if (Math.abs(e - a) <= H("door.1.block_width") / 2 && t >= r[0][0] && t <= r[2][0]) return t >= r[1][0] ? r[1][1] : r[0][1] + (t - r[0][0]) * (r[1][1] - r[0][1]) / (r[1][0] - r[0][0]);
	for (let r of [
		n.boiler,
		n.garage,
		n.entry
	]) for (let n of r.surfaces) if (d.inside([e, t], n.polygon_mm)) return M.z(n.finish_plane, [e, t]);
	for (let n of I.foundation.apron_profile.pieces) if (n.boiler_zone && d.inside([e, t], n.polygon_mm)) return M.z(n.top_plane, [e, t]);
	let o = I.foundation.slab, s = e >= +o.front_x_start_mm && t < +o.front_y_mm, c = e > +o.front_extension_start_mm && t < +o.east_return_y_mm;
	return s || c ? n.entry.ground_level_mm : null;
}
function Oc(e, t) {
	if (J === "floor2") return;
	let n = I.foundation.access_finishes;
	for (let r of n.garage.surfaces) {
		let n = r.role === "floor" ? "room:11" : "garage:" + r.role;
		r.role === "grate" ? (kc(t), Ec(e, t, r.polygon_mm.map((e) => [...e, M.z(r.finish_plane, e)]), n), kc(t, Y.garageDrainGrate[1])) : Tc(e, t, r, n);
	}
	for (let r of n.entry.surfaces.filter((e) => e.role === "inside")) Tc(e, t, r, "entry:inside");
	let r = X(e, "porchTiles", {
		order: 10,
		depthPriority: 1,
		alignEdgesToFaces: !0,
		stoneGrain: !0,
		edgeAlpha: .52,
		dependsOn: "roomFloors"
	});
	for (let t of n.entry.tile_layout.pieces) {
		let n = "entry:" + t.role;
		e.face(r, t.points_mm, null, n), e.polyline(r, t.points_mm, !0);
	}
	kc(t);
	for (let n of I.foundation.apron_profile.pieces) n.boiler_zone && Tc(e, t, {
		polygon_mm: n.polygon_mm,
		finish_plane: n.top_plane
	}, "apron:boiler");
	kc(t, Y.apronProfileWall[1]);
	let i = I.foundation.plinth_finish;
	for (let n of i.panels.filter((e) => e.bottom_mm)) Sd(e, t, n, n.bottom_mm, i.levels_mm.top, "plinth:boiler");
	kc(t, Y.plinthFinishBacked[1]), P(e, "plinth:boiler", {
		title: "Отделка цоколя у выхода котельной",
		status: "user_design_scenario",
		note: `Камень продолжен до площадки и боковых уклонов отмостки. Добавка в ведомости искусственного камня — ${U(i.totals.boiler_extra_m2, 3)} м². Проём двери исключён. Крепление и примыкающий шов предстоит уточнить.`,
		sheets: [
			["house_1", 4],
			["house_1", 6],
			["house_1", 12],
			["house_1", 16]
		],
		facts: ["material.plinth_stone.quantity"]
	});
	for (let r of n.boiler.surfaces) Tc(e, t, r, "threshold:d-boiler-out");
	e.face(t, n.boiler.riser_mm, [
		-1,
		0,
		0
	], "threshold:d-boiler-out"), P(e, "threshold:d-boiler-out", {
		title: "Площадка-порог котельной",
		status: "user_design_scenario",
		note: "У коробки перепад 50 мм от пола −0,400 м до −0,450 м. Площадка 900 × 1260 мм понижается от фасада и плавно переходит в отмостку. Конечные отметки уточняются при привязке к участку.",
		sheets: [["house_1", 4], ["house_1", 6]],
		facts: ["level.boiler_floor.elevation"]
	}), P(e, "apron:boiler", {
		title: "Пониженная отмостка у котельной",
		status: "user_design_scenario",
		note: "Вариант А. Отмостка продолжает уклон площадки от двери. Участки по сторонам плавно сопряжены с типовым профилем АР-11. Размеры перехода и уклон уточняются при привязке.",
		sheets: [
			["house_1", 4],
			["house_1", 6],
			["house_1", 12]
		]
	}), P(e, "garage:drive", {
		title: "Выезд к водоприёмной решётке",
		status: "user_design_scenario",
		note: "Сплошной уклон по ширине ворот. Монтажные отметки направляющих, уплотнение и выпуск требуют деталировки.",
		sheets: [["house_1", 6]]
	}), P(e, "garage:grate", {
		title: "Водоприёмная решётка с продолговатыми прорезями",
		note: "Рисунок выбран владельцем. Размер и шаг прорезей уточняются по изделию.",
		sheets: [["house_1", 6]],
		facts: ["garage.drain.grate_width"]
	});
	for (let [t, r] of [
		["porch", "Крыльцо № 12"],
		["tread", "Ступени Крм 1"],
		["inside", "Примыкание к полу тамбура"]
	]) P(e, "entry:" + t, {
		title: r,
		status: "user_design_scenario",
		note: t === "inside" ? "Примыкание площадки у входа в тамбур." : `Крм 1 по КЖ-5. Предварительно принят матовый фактурный средне-серый керамогранит под гранит 300 × 600 мм. По трём уровням ${U(n.entry.tile_layout.finished_edge_m, 3)} м закруглённой заводской кромки вровень.`,
		sheets: [
			["house_1", 4],
			["house_2", 10],
			["house_1", 11]
		]
	});
}
function kc(e, t = e.color) {
	for (let n = e.faceTints.length / 3; n < e.vertices.length / 6; n++) e.faceTints.push(...t);
}
function Ac(e) {
	let t = X(e, "roomFloors", {
		order: 9,
		showEdges: !1,
		useTint: !0,
		faceTints: []
	});
	Oc(e, t), kc(t);
	let n = I.foundation.access_finishes.entry.surfaces.find((e) => e.role === "porch");
	for (let r of I.experience.rooms) {
		if (J === "floor1" && r.floor !== 1 || J === "floor2" && r.floor !== 2) continue;
		let i = "room:" + r.id, a = (e) => r.id === "12" ? M.z(n.finish_plane, e) : r.elevation_mm;
		if (r.polygons_mm) for (let n of r.polygons_mm) e.roomZoneOutlines.push({
			points: n.map((e) => [...e, a(e)]),
			id: i,
			layer: t.id
		});
		else r.id === "10" ? Cc(e, t, r, i) : r.floor === 2 ? wc(e, t, r, i) : r.id !== "11" && xc(e, t, r.polygon_mm, r.elevation_mm, i);
		let o = r.floor === 1 && I.floor1.bearing_review.threshold.finishes.find((e) => e.room === r.id);
		kc(t, o ? Y["tambourThreshold-" + o.layers.at(-1).id][1] : t.color);
		let { garage_parking: s, laundry: c, kitchen_storage: l } = I.experience, u = r.note;
		if (r.id === s?.room_id && (u += ` Владелец сохраняет гараж по проекту. Автомобиль для проверки парковки — ${s.vehicle_model}. Для проверки проходов и открывания дверей нужны габариты конкретной версии.`, s.winter_use === "primarily_parking" && (u += " Зимой гараж используется преимущественно для парковки.")), r.id === l?.room_id && l.storage === "kitchen_cabinets" && !l.separate_pantry && (u += " Для продуктов и запасов предусмотрены кухонные шкафы. Отдельная кладовая не требуется."), r.id === c?.wet_zone_reference_room && (u += ` На ${c.floor}-м этаже рядом с мокрыми помещениями предусмотрены стиральная машина (${c.appliances.washer} шт.) и отдельная сушильная машина (${c.appliances.dryer} шт.). Душевая служит ориентиром. Место установки и точки подключения предстоит определить.`), P(e, i, {
			title: `${r.number}. ${r.name}`,
			status: r.polygons_mm ? "derived_exposed_slab_to_plinth_faces" : "source_name_area_display_zone",
			facts: r.source_fact_ids,
			note: u
		}), N.roomLabels && J !== "house") {
			let n = r.name.replace("Санузел", "С/у").replace("Теплогенераторная", "Котельная").replace(" · под лестницей", ""), o = r.polygon_mm.map((e) => e[0]);
			e.labels.push({
				text: `${r.number} · ${n}\n${U(r.area_m2, 2)} м²`,
				p: [...r.point_mm, a(r.point_mm) + 40],
				id: i,
				layer: t.id,
				kind: "room",
				width_mm: Math.max(...o) - Math.min(...o)
			});
		}
	}
}
function jc(e) {
	let t = q.openings?.find((t) => t.id === e);
	t?.openable && (N.open.has(e) ? (N.open.delete(e), N.open.delete(e + ":secondary")) : N.open.add(e), t.roofWindow ? (hl(q, !0), F(q), q.request(), N.selected && Gc(N.selected)) : Ms(q), Yc());
}
function Mc(e) {
	let t = X(e, "vents", {
		visible: J === "house",
		order: 19
	}), n = X(e, "ventInsulation", {
		visible: J === "house",
		order: 20,
		showEdges: !1
	}), r = X(e, "ventCaps", {
		visible: J === "house",
		order: 20
	}), i = [
		"house",
		"floor1",
		"floor2"
	].includes(J) ? X(e, "ventInletMesh", {
		visible: !1,
		order: 21,
		showEdges: !1
	}) : null, a = I.floor1.shaft_masonry.floor1_mouth_review.rows;
	for (let o of I.roof_geometry.shaft_finishes.rows) {
		let s = I.floor1.shaft_masonry.rows.find((e) => e.id === o.id), c = "vent:" + o.id.slice(4), l = "vent-insulation:" + o.id, u = "vent-head:" + o.id, d = [s.source_sheet.source_id, s.source_sheet.pdf_page];
		ne(e, t, s, Number(I.slab2.bottom_mm), o.top_mm, c);
		for (let t of o.insulation.prisms) M.prism(e, n, t, l);
		for (let t of o.bands) for (let n of t.prisms) M.prism(e, r, n, u);
		if (i) for (let t of s.inlets) {
			if (J !== "house" && J !== t.floor) continue;
			let n = "vent-mesh:" + t.id, r = t.mesh, c = a.find((e) => e.id === t.id && e.contacts.length);
			for (let [t, a] of r.axes_mm) e.tube(i, t.map(Number), a.map(Number), Number(r.wire_diameter_mm) / 2, 12, n);
			P(e, n, {
				title: o.label + " · сетка на +" + U(t.bounds_mm[2] / 1e3, 3) + " м",
				status: "inlet_mesh_trial",
				facts: [...s.mesh_fact_ids, t.level_fact_id],
				sheets: c ? [d, ["house_1", 4]] : [d],
				note: `Вр-I Ø${U(r.wire_diameter_mm)}, шаг осей ${U(r.axis_pitch_mm)} мм в примерке. ${r.axes_mm.length} прутков в просвете, ${U(r.wire_length_m, 3)} м. Размеры заготовки и крепление открыты.` + (c ? ` Смежная кладка перекрывает ${U(c.covered_m2, 6)} м² проёма. Рабочее примыкание открыто.` : "")
			});
		}
		P(e, c, {
			title: "Вентиляционная шахта " + o.label,
			facts: s.input_fact_ids,
			sheets: [d],
			note: `Кирпичное тело доведено до отметки ${U(o.top_mm / 1e3)} м. Открытых устьев ${o.top_channels.length}. Рабочее исполнение оголовка открыто.`
		}), P(e, l, {
			title: o.label + " · негорючее утепление",
			facts: o.insulation.input_fact_ids,
			sheets: [d],
			note: `Толщина ${U(o.insulation.thickness_mm)} мм по разрезам. Чистый объём по скатам ${U(o.insulation.volume_m3, 6)} м³. Рабочее примыкание и марка материала открыты.`
		});
		let f = o.bands.find((e) => e.id === "Д-9");
		P(e, u, {
			title: o.label + " · пояса Д-8 и Д-9",
			facts: [...new Set(o.bands.flatMap((e) => e.input_fact_ids))],
			sheets: [
				["house_1", 13],
				["house_1", 16],
				["house_1", 19],
				d
			],
			note: `Низ Д-9 +${U(f.bottom_mm / 1e3)} м ${f.placement === "source_bottom" ? "по АР-12 и АР-15" : "в примерке по перепаду ВК-1"}. Крепление и мерные длины открыты.`
		});
	}
}
function Nc() {
	let e = I.foundation.sewer_route_study;
	if (N.selectedServices && N.sewerPlacement === "coordinated" && e.selected) return e.selected;
	let t = e.variants;
	return t.find((e) => e.id === N.sewerPlacement) || t[0];
}
function Pc(e) {
	N.selectedServices = e, Lc(e ? "coordinated-E" : "corner-E"), N.sewerPlacement = e ? "coordinated" : "source", N.sewerDepth = e ? Nc().profile_depth_mm : I.foundation.sewer_route_study.reference_depth_mm, N.sewerSlope = 2, N.sewerDepths = {}, Nl = null;
}
function Fc(e) {
	let t = I.foundation.sewer_route_study, n = t.variants.find((t) => t.id === e);
	n && e !== N.sewerPlacement && (N.sewerDepths[N.sewerPlacement] = N.sewerDepth, N.sewerPlacement = e, N.sewerDepth = N.sewerDepths[e] ?? (e === "coordinated" ? n.profile_depth_mm : t.reference_depth_mm));
}
function Ic() {
	return N.waterFit ? "coordinated-E" : N.waterCorner ? "corner-E" : "source";
}
function Lc(e) {
	N.waterFit = e === "coordinated-E", N.waterCorner = e !== "source";
}
function Rc() {
	return N.waterFit ? I.foundation.water_route_study : null;
}
function zc(e) {
	let t = Gl(e, N.waterCorner), n = e.id === "electric" ? J === "foundation" && Fl() || N.selectedServices && I.foundation.electric_fit?.choices.nearest : null;
	if (n) {
		let [e, r] = n.centre_mm;
		return {
			...t,
			x_mm: e,
			y_mm: r,
			coordinated: !0
		};
	}
	let r = Rc();
	if (e.id === "В1-1" && r) {
		let [e, n] = r.centre_mm;
		return {
			...t,
			x_mm: e,
			y_mm: n,
			provisionalFit: !0,
			plinthClearance: { minimum_mm: r.mount_gaps_mm.plinth }
		};
	}
	if (N.sewerPlacement !== "coordinated") return t;
	let i = Nc().branches.find((t) => t.id === e.id);
	return i ? {
		...t,
		x_mm: i.upstream_mm[0],
		y_mm: i.upstream_mm[1],
		coordinated: !0
	} : t;
}
function Bc() {
	return I.foundation.sewer_route_study.variants.length < 2 ? "" : `<label class="full-row">Гильзы К1<select id="sewer-placement"><option value="source" ${N.sewerPlacement === "source" ? "selected" : ""}>Ориентиры ВК-1</option><option value="coordinated" ${N.sewerPlacement === "coordinated" ? "selected" : ""}>С учётом арматуры Фм 1</option></select></label>`;
}
function Vc(e) {
	if (N.sewerPlacement !== "coordinated") return "При этом уклоне отводы проходят под гильзами при глубине выпуска от " + U(e.minimumSewerDepth) + " мм.";
	let t = I.foundation.sewer_route_study, n = Nc(), r = t.base_bottom_mm + N.sewerDepth - t.pipe_diameter_mm / 2 - n.limiting_chainage_mm * N.sewerSlope / 100;
	return r < 0 ? `Верх прямого участка заходит в основание до ${U(-r, 2)} мм.` : `Просвет от прямых участков до низа основания от ${U(r, 2)} мм.`;
}
function Hc() {
	B("sewer-depth") && (B("sewer-depth").value = N.sewerDepth), B("sewer-depth-note") && (B("sewer-depth-note").textContent = Vc(q));
}
function Uc(e, t, n = {}) {
	let r = I.experience.service_scenario, i = e.resetLayer("sewer3d", [
		.71,
		.31,
		.16
	], {
		visible: t,
		order: 25,
		showEdges: !1
	}), a = e.resetLayer("water3d", [
		.15,
		.48,
		.74
	], {
		visible: t,
		order: 25,
		showEdges: !1
	}), o = e.resetLayer("sleeves3d", [
		.45,
		.51,
		.5
	], {
		visible: t,
		order: 24,
		opacity: .35,
		showEdges: !1
	}), s = e.resetLayer("septic3d", [
		.57,
		.64,
		.49
	], {
		visible: t,
		order: 26,
		opacity: .65
	});
	e.servicePaths = [];
	let c = I.foundation.sewer_route_study, l = Nc(), u = N.sewerSlope / 100, d = (t, n, r, i, a, o, s, c = {}) => {
		N.selectedServices && (r = Ss(n, r, i * 2, c)), r = r.filter((e, t) => !t || Math.hypot(...e.map((e, n) => e - r[t - 1][n])) > .001), as(e, t, r, i, n), e.servicePaths.push({
			id: n,
			label: a,
			points_mm: r,
			diameter_mm: i * 2,
			input_fact_ids: o,
			status: "illustrative_route_not_engineering_design",
			...c
		}), P(e, n, {
			title: a,
			facts: o,
			note: s,
			status: "user_design_scenario"
		});
	}, f = new Map(l.branches.map((e) => {
		let t = I.services.find((t) => t.id === e.id);
		return [e.id, {
			...t,
			xy: e.upstream_mm
		}];
	})), p = l.branches.map((e) => e.upstream_chainage_mm * u - r.sleeve_display_bottom_mm + c.pipe_diameter_mm);
	e.minimumSewerDepth = Math.max(900, Math.ceil(Math.max(...p))), N.sewerDepth = Math.max(N.sewerDepth ?? l.profile_depth_mm, e.minimumSewerDepth);
	let m = [...l.collector.downstream_mm, -N.sewerDepth], h = (e) => m[2] + e * u;
	for (let t of l.branches) {
		let n = f.get(t.id), [a, s] = t.upstream_mm, c = 0;
		N.selectedServices && t.id === "К1-2" && (c = r.indoor.wc1_riser.root_axis_z_mm), N.selectedServices && t.id === "К1-4" && (c = H("level.boiler_floor.elevation") * 1e3 - 8);
		let u = [[
			a,
			s,
			c
		], [
			a,
			s,
			h(t.upstream_chainage_mm)
		]];
		t.plan_length_mm > 0 && u.push([...t.downstream_mm, h(t.downstream_chainage_mm)]);
		let p = l.id === "source" ? "Ориентир по ВК-1. " : "Центр из примерки увязки гильз. ";
		d(i, "pipe:" + n.id, u, Number(n.diameter) / 2, n.id + " · канализационный отвод", n.input_fact_ids, p + "Ø110 по ВК-1. Углы коротких ответвлений, уклон и глубина заданы для просмотра.", {
			network: "waste",
			section: "foundation"
		});
		let m = Number(n.sleeve) / 2;
		e.tube(o, [
			a,
			s,
			r.sleeve_display_bottom_mm
		], [
			a,
			s,
			r.sleeve_display_top_mm
		], m, 12, "sleeve:" + n.id), P(e, "sleeve:" + n.id, {
			title: "Гильза " + n.id,
			facts: n.input_fact_ids,
			note: "Диаметр из листа ВК-1. Длина400 мм и Z−850…−450 — условное изображение, не размер заготовки."
		});
	}
	if (N.selectedServices) {
		let [t, n] = f.get("К1-4").xy, r = H("level.boiler_floor.elevation") * 1e3;
		e.tube(o, [
			t,
			n,
			r - 8
		], [
			t,
			n,
			r
		], 61, 24, "pipe:cleanout-К1-4");
		let i = Array.from({ length: 24 }, (e, i) => [
			t + 61 * Math.cos(i * Math.PI / 12),
			n + 61 * Math.sin(i * Math.PI / 12),
			r
		]);
		e.face(o, i, [
			0,
			0,
			1
		], "pipe:cleanout-К1-4"), P(e, "pipe:cleanout-К1-4", {
			title: "К1-4 · ревизия в котельной",
			facts: f.get("К1-4").input_fact_ids,
			note: "Съёмная крышка заподлицо с чистым полом котельной на −0,400 м. Подход сверху."
		});
	}
	let g = l.collector;
	d(i, "pipe:collector", [[...g.upstream_mm, h(g.upstream_chainage_mm)], m], c.pipe_diameter_mm / 2, "К1 · общий выпуск", ["service.outlet.pipe_diameter", "service.legacy_outlet.slope"], `Вариант трассы под фундаментом. Уклон ${N.sewerSlope}% — параметр; ось выпуска −${N.sewerDepth} мм. Колена и ветви показаны по топологии ВК-1.`, {
		network: "waste",
		section: "foundation"
	});
	let _ = r.septic_point_mm, v = _[0] - m[0], y = _[1] - m[1], b = 1 - Math.min(1300 / Math.abs(v), 900 / Math.abs(y)), x = [
		m[0] + v * b,
		m[1] + y * b,
		m[2] - Math.hypot(v, y) * b * u
	], S = x[2] + 450;
	if (d(i, "pipe:septic", [m, x], 55, "К1 · к септику спереди справа", [], "Выпуск доходит до ближней стенки септика. Место и глубина установки показаны условно.", {
		network: "waste",
		section: "outside"
	}), e.box(s, _[0] - 1300, _[1] - 900, S - 2e3, _[0] + 1300, _[1] + 900, S, "septic", !1), e.ring(s, _[0], _[1], S + 10, 350), P(e, "septic", {
		title: "Септик · спереди справа",
		note: "По пожеланию владельца. Габарит 2600×1800×2000 мм и положение ввода в стенке — параметры просмотра.",
		status: "user_design_scenario"
	}), N.selectedServices) {
		let t = r.septic_access_level_mm;
		e.tube(s, [
			_[0],
			_[1],
			S
		], [
			_[0],
			_[1],
			t
		], 350, 24, "septic:access"), e.tube(s, [
			_[0],
			_[1],
			t
		], [
			_[0],
			_[1],
			t + 20
		], 380, 24, "septic:access"), P(e, "septic:access", {
			title: "Люк обслуживания септика",
			facts: ["level.ground.elevation"],
			note: "Горловина доведена до условной поверхности участка по исходной отметке земли у дома. Высота люка уточняется по рельефу."
		});
	}
	let C = I.services.find((e) => e.id === "В1-1"), w = Rc(), T = w?.centre_mm ?? (N.waterCorner ? I.experience.water_proposal.point_mm : [+C.x_mm, +C.y_mm]), E = r.water_source_point_mm, D = w?.points_mm ?? [
		E,
		[
			E[0],
			T[1],
			E[2]
		],
		[...T, E[2]],
		[...T, 0]
	], O = w ? "В1 · увязка у оси Е" : N.waterCorner ? "В1 · ориентир у оси Е" : "В1 · исходная точка", ee = r.cold_water_source === "street_water_main" ? "ХВС от уличного водопровода по решению владельца. Привязка наружной трассы к участку отложена. " : "", te = w ? `Подъём через примерку Ø100. Ось нижней дуги R${w.bend.radius_mm} подходит к вертикали в ${w.bedding_to_tangent_mm} мм под подошвой основания. Рабочая отметка ввода и радиус открыты.` : `Ø32 из ВК-1. ${N.waterCorner ? "Ориентир из редакции ВК-1: X(1)+250; Y(Е)−250." : "XY по исходному листу."} На схеме подвод показан слева сверху. Z−1700 и наружная трасса условны.`;
	d(a, "pipe:water", D, w ? w.pipe_diameter_mm / 2 : 16, w ? O : "В1 · ввод воды" + (N.waterCorner ? " · угол Е" : " · исходная точка"), w?.source_fact_ids ?? C.input_fact_ids, ee + te, {
		network: "cold",
		section: "intake",
		...w ? { circular_bend: w.bend } : {}
	});
	let [ne, re] = w?.sleeve_span_mm ?? [r.sleeve_display_bottom_mm, r.sleeve_display_top_mm];
	if (e.tube(o, [...T, ne], [...T, re], w ? w.sleeve_outer_mm / 2 : 50, 12, "sleeve:water"), P(e, "sleeve:water", {
		title: "Гильза В1 · Ø100",
		facts: C.input_fact_ids,
		note: "Показан участок в подготовке и плите с выступом 50 мм. Полная длина заготовки и отметка низа открыты."
	}), N.selectedServices) {
		let t = I.services.find((e) => e.id === "electric"), n = (J === "foundation" && Fl() || I.foundation.electric_fit.choices.nearest).centre_mm;
		e.tube(o, [...n, r.sleeve_display_bottom_mm], [...n, r.sleeve_display_top_mm], 25, 12, "sleeve:electric"), P(e, "sleeve:electric", {
			title: "Резерв кабельного ввода · Ø50",
			facts: t.input_fact_ids,
			note: "Ось принята по свободному промежутку в гараже. Показан габарит гильзы. Кабель и длина заготовки открыты."
		});
	}
	if (ss(e, t), os(e, t, T, f, d, n), N.selectedServices && [
		"house",
		"services3d",
		"floor1",
		"floor2"
	].includes(J)) for (let t of I.experience.service_takeoff?.selected?.slab_crossings ?? []) {
		let n = "sleeve:pm1:" + t.route_id;
		e.tube(o, [...t.xy_mm, t.bottom_mm], [...t.xy_mm, t.top_mm], t.sleeve.outer_diameter_mm / 2, 32, n), P(e, n, {
			title: t.label + " · габарит гильзы Ø" + t.sleeve.outer_diameter_mm + " мм",
			sheets: [["house_2", 12], ["house_2", 13]],
			note: "Модельная наружная оболочка в Пм 1. Узел уплотнения и стенка требуют подбора."
		});
	}
	if (e.labels = e.labels.filter((e) => e.kind !== "service-route"), t && [
		"foundation",
		"foundation-stack",
		"services3d"
	].includes(J)) for (let [t, n, r, i] of [
		[
			"К1 → септик · спереди справа",
			[..._.slice(0, 2), S + 100],
			"septic",
			"septic3d"
		],
		[
			"В1 ← вода слева сверху",
			E,
			"pipe:water",
			"water3d"
		],
		[
			O,
			[...T, 100],
			"pipe:water",
			"water3d"
		]
	]) e.labels.push({
		text: t,
		p: n,
		id: r,
		layer: i,
		kind: "service-route"
	});
}
function F(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.hitTargets.concat(e.roomZoneOutlines || [])) {
		if (n.layer === "selection" || n.layer === "dimensions") continue;
		let e = t.get(n.id);
		e || (e = {
			id: n.id,
			layer: n.layer,
			bounds: [
				Infinity,
				Infinity,
				Infinity,
				-Infinity,
				-Infinity,
				-Infinity
			],
			faces: []
		}, t.set(n.id, e)), e.faces.push(n);
		for (let t of n.points) for (let n = 0; n < 3; n++) e.bounds[n] = Math.min(e.bounds[n], t[n]), e.bounds[n + 3] = Math.max(e.bounds[n + 3], t[n]);
	}
	for (let n of t.values()) {
		let t = n.id, r = e.objectInfo.get(t);
		if (!r && t.startsWith("floor-lintel:")) {
			let e = I.floor1.lintel_envelopes.find((e) => "floor-lintel:" + e.id === t);
			e && (r = {
				title: e.label,
				sheets: [["house_2", 16]]
			});
		}
		if (!r) {
			let e;
			t.startsWith("wall:") && (e = I.floor1.walls.find((e) => e.id === t.slice(5))), t.startsWith("upperwall:") && (e = I.floor2.walls.find((e) => e.id === t.slice(10))), r = e ? {
				title: e.label,
				facts: e.input_fact_ids,
				note: (["bearing3", "boiler"].includes(e.id) ? "Верх под маршами/площадкой условно обрезан по вычисленной нижней плоскости лестницы. Эта сопрягающая оболочка не меняет исходный прямоугольный объём стен/таблицу блоков. " : "") + (e.note || "Границы derived из размерного графа. Мансардный верх — сценарий оболочки.")
			} : t.startsWith("roofcell:") ? {
				title: I.roof_geometry.cells.find((e) => e.id === t.slice(9))?.label || t,
				note: "Плоскость по АР-8. Размеры рамки объекта вычислены по вершинам; это не длина стропила.",
				sheets: [["house_1", 9]]
			} : {
				title: Y[n.layer]?.[0] || t,
				note: "Габарит выбранной геометрии вычислен в локальных осях X/Y/Z; фактические размеры изделия смотреть в источнике."
			};
		}
		Object.assign(n, r), n.facts = (n.facts || []).filter((e) => R.has(e));
	}
	e.sceneObjects = t;
}
function Wc(e) {
	let t = I.experience?.laundry;
	return t?.arrangement !== "dryer_above_washer" || e !== "room:" + t.wet_zone_reference_room ? "" : "<svg role=\"img\" aria-label=\"Колонна: сушильная машина над стиральной\" viewBox=\"0 0 260 120\" width=\"260\" class=\"responsive-figure\">\n  <g stroke=\"currentColor\" stroke-width=\"2\" fill=\"none\"><rect x=\"8\" y=\"4\" width=\"58\" height=\"54\" rx=\"3\"/><circle cx=\"37\" cy=\"34\" r=\"14\"/>\n   <rect x=\"8\" y=\"60\" width=\"58\" height=\"54\" rx=\"3\"/><circle cx=\"37\" cy=\"90\" r=\"14\"/></g>\n  <g fill=\"currentColor\" font-size=\"14\"><text x=\"79\" y=\"35\">Сушильная машина</text><text x=\"79\" y=\"91\">Стиральная машина</text></g>\n </svg>";
}
function Gc(e) {
	let t = q, n = t.sceneObjects.get(e);
	if (!n) return;
	N.selected = e;
	let r = t.resetLayer("selection", [
		.95,
		.52,
		.12
	], {
		showEdges: !0,
		order: 80,
		dependsOn: n.layer
	});
	for (let e of n.faces) t.polyline(r, e.points, !0);
	r.explodeOrder = t.layers.get(n.layer)?.explodeOrder || 0, r.offset = [...t.layers.get(n.layer)?.offset || [
		0,
		0,
		0
	]], t.commitLayer(r), Kc(t, !0);
	let i = t.openings?.find((t) => t.id === e), a = i?.fitting?.leaf_use === "one_daily_both_for_wide_access", o = n.bounds, s = o.slice(3).map((e, t) => e - o[t]);
	if (B("inspector").innerHTML = `<div class="eyebrow">ОБЪЕКТ В 3D</div><h3>${V(n.title)}</h3><span class="status amber">${bc[n.status] || "Геометрия модели"}</span><div class="formula">${L ? "Габариты в модели" : "Габарит в модели · X × Y × Z"}<br>${s.map((e) => U(e, 2)).join(" × ")} мм</div>${L && n.faces.length && s.every((e) => e > 0) ? "<canvas id=\"object-preview\" width=\"480\" height=\"264\"></canvas>" : ""}<p>${V(n.note?.includes("X/Y/Z") && L ? "" : (n.note || "") + (t.doorFittingFocus === e ? " Нижняя часть полотна выделена на срезе. Кнопка «Вернуть вид» снимает срез." : ""))}</p>${Wc(e)}<div class="buttons-row">${i?.openable ? `<button id="selected-open">${N.open.has(e) ? "Закрыть" : a ? "Открыть одну створку" : "Открыть"}</button>` : ""}${a ? `<button id="selected-entry-wide">${N.open.has(e + ":secondary") ? "Закрыть вторую створку" : "Открыть обе створки"}</button>` : ""}<button id="selected-isolate">Только этот объект</button><button id="selected-show-all">Вернуть вид</button><button id="selected-focus">Приблизить</button>${n.roofDetail ? `<button data-roof-detail="${V(n.roofDetail)}">Рама над проходом</button>` : e === "frame-member:post-1" ? "<button data-roof-detail=\"post12-shoe\">Стальная опора в 3D</button>" : ""}</div>${n.facts.slice(0, 15).map((e) => W(e, R.get(e)?.label)).join("<br>")}${(n.sheets || []).map(([e, t]) => G(e, t)).join("")}`, wp === "foundation" && e.startsWith("sleeve:") && !e.startsWith("sleeve:pm1:")) {
		xu = e === "sleeve:water" ? "В1-1" : e.slice(7);
		let t = document.createElement("button");
		t.textContent = "Привязки, ВК-1 и материалы", t.onclick = Ap, B("inspector").querySelector("h3").after(t);
	}
	if (e.startsWith("floor-lintel:") || e.startsWith("wall:") || e.startsWith("upperwall:")) {
		let t = document.createElement("button");
		t.textContent = "Карточка конструкции", t.onclick = () => {
			let t = e.slice(e.indexOf(":") + 1);
			e.startsWith("wall:") ? Qe(t) : e.startsWith("upperwall:") ? xn(t) : t === "lintel-entrance-arch" ? Ct("south-fronton-pr4") : Ze(t);
		}, B("inspector").querySelector(".buttons-row").append(t);
	}
	B("stage-object") && (B("stage-object").value = e), Iu[wp] && Hu(e), Mp();
	let c = B("object-preview");
	c && Xa(c, n.faces.map((e) => e.points), [
		[
			1,
			0,
			0
		],
		[
			0,
			1,
			0
		],
		[
			0,
			0,
			1
		]
	], o.slice(0, 3), s.map((e) => [0, e]), null), n.faces.length && ht(c || B("inspector").querySelector("h3"), {
		title: n.title,
		sheets: n.sheets,
		source: bc[n.status] || "Геометрия модели",
		faces: n.faces.map((e) => e.points),
		color: t.layers.get(n.layer)?.color,
		placement: () => {
			N.savedVisibility && B("selected-show-all").click(), B("selected-focus").click(), _t();
		}
	}), B("selected-entry-wide")?.addEventListener("click", () => {
		N.open.add(e), N.open.has(e + ":secondary") ? N.open.delete(e + ":secondary") : N.open.add(e + ":secondary"), Ms(t), Yc();
	}), B("selected-open")?.addEventListener("click", () => jc(e)), B("selected-isolate").onclick = () => {
		N.savedVisibility ??= new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = ["selection", "dimensions"].includes(e.id);
		let r = t.resetLayer("object-isolated", t.layers.get(n.layer).color, {
			visible: !0,
			order: 70
		});
		for (let i of n.faces) t.face(r, i.points, null, e);
		t.layers.get("selection").dependsOn = null, t.commitLayer(r), t.request();
	}, B("selected-show-all").onclick = () => {
		if ((t.doorFittingFocus === e || e.startsWith("opening-reveal:")) && (B("cut").value = 11e3, B("cut").dispatchEvent(new Event("input"))), N.savedVisibility) {
			for (let [e, n] of N.savedVisibility) t.layers.has(e) && (t.layers.get(e).visible = n);
			N.savedVisibility = null;
		}
		t.layers.has("object-isolated") && (t.layers.get("object-isolated").visible = !1), t.request(), Q();
	}, B("selected-focus").onclick = () => {
		t.walk || (t.target = o.slice(0, 3).map((e, t) => (e + o[t + 3]) / 2), t.span = Math.max(2e3, Math.max(...s) * 2), t.pan = [0, 0], t.request());
	}, B("scene-object-list") && (B("scene-object-list").value = e), t.request();
}
function Kc(e, t = !1) {
	e.labels = e.labels.filter((e) => e.kind !== "dimension");
	let n = e.resetLayer("dimensions", [
		.75,
		.39,
		.12
	], {
		visible: N.dimensions,
		order: 70,
		showEdges: !0
	});
	if (N.dimensions) {
		let t = e.sceneObjects?.get(N.selected), r = [...pf.map((e) => [...e, -1250]), ...I.roof_geometry.cells.flatMap((e) => e.polygon_mm)], i = t?.bounds || [
			0,
			1,
			2
		].map((e) => Math.min(...r.map((t) => t[e]))).concat([
			0,
			1,
			2
		].map((e) => Math.max(...r.map((t) => t[e])))), a = [
			[
				[
					i[0],
					i[1] - 350,
					i[2]
				],
				[
					i[3],
					i[1] - 350,
					i[2]
				],
				"X"
			],
			[
				[
					i[0] - 350,
					i[1],
					i[2]
				],
				[
					i[0] - 350,
					i[4],
					i[2]
				],
				"Y"
			],
			[
				[
					i[3] + 350,
					i[1],
					i[2]
				],
				[
					i[3] + 350,
					i[1],
					i[5]
				],
				"Z"
			]
		];
		n.explodeOrder = t && e.layers.get(t.layer)?.explodeOrder || 0;
		for (let [t, r, i] of a) {
			e.line(n, t, r);
			let a = Math.hypot(...r.map((e, n) => e - t[n]));
			for (let a of [t, r]) {
				let t = [...a], r = [...a], o = +(i === "X");
				t[o] -= 100, r[o] += 100, e.line(n, t, r);
			}
			e.labels.push({
				text: `${i}: ${U(a, 2)} мм · derived`,
				p: t.map((e, t) => (e + r[t]) / 2),
				layer: "dimensions",
				kind: "dimension"
			});
		}
	}
	t && e.commitLayer(n), e.request();
}
function qc() {
	return N.courseCache ||= {
		lower: f.courses(I.floor1),
		upper: M.upperCourses(I.floor2)
	}, N.courseCache;
}
function Jc(e) {
	let t = qc();
	for (let t of e.layers.values()) t.visible = !1;
	let n = X(e, "courseFull"), r = X(e, "courseCuts"), i = X(e, "courseFrame", { opacity: .35 }), a = e.layers.get("guides");
	a && (a.visible = !0), e.labels = [];
	let o = N.scope === "both" ? ["lower", "upper"] : [N.scope], s = 0;
	for (let a of ["lower", "upper"]) {
		let c = I[a === "lower" ? "floor1" : "floor2"];
		for (let i of t[a].rows) if (s++, !(!o.includes(a) || N.courseDisplay === "one" && s !== N.row || N.courseDisplay === "upto" && s > N.row)) for (let t of i.pieces) {
			let o = "course:" + a + ":" + t.id, s = t.cut ? r : n;
			a === "lower" ? xl(e, s, t.bounds_mm, o, !0) : M.prism(e, s, t, o), P(e, o, {
				title: `${a === "lower" ? "1-й этаж" : "Мансарда"} · ряд ${i.index} · ${t.wall_id}`,
				note: "Расчётный сценарий. Подрезки, углы, пояса и перемычки требуют проверки. Не закупочное количество.",
				facts: c.walls.find((e) => e.id === t.wall_id)?.input_fact_ids || []
			});
		}
		if (o.includes(a)) {
			if (a === "lower") {
				for (let t of f.solids(I.floor1).filter((e) => e.material === "frame")) e.box(i, ...t.bounds, "wall:" + t.wall_id, !1);
				N.courseDisplay !== "one" && (Y.lowerMasonry = ["Кладка ниже первого ряда", [
					.54,
					.56,
					.49
				]], Sl(e, X(e, "lowerMasonry"), c, t.lower.parameters.base));
			} else {
				for (let t of I.floor2.course_prisms.filter((e) => e.material === "frame")) M.prism(e, i, t, "upperwall:" + t.wall_id);
				if (N.courseDisplay === "all") for (let t of [
					"upperLintels",
					"upperLintelXps",
					"roofBelt"
				]) e.layers.get(t).visible = !0;
			}
		}
	}
}
function Yc() {
	let e = B("experience-tools");
	if (!e || !q || (lf(), Qc(), e.hidden = !hc.includes(J), e.hidden)) return;
	let t = !!q.walk, n = [...q.sceneObjects?.values() || []].filter((e) => q.layers.get(e.layer)?.visible);
	e.innerHTML = `<div class="experience-actions"><button id="start-tour" class="${t && !q.walk.flight ? "active" : ""}">${t && !q.walk.flight ? "Выйти из румтура" : "Румтур · войти в дом"}</button><button id="start-flight" class="${q.walk?.flight ? "active" : ""}">${q.walk?.flight ? "Выйти из полёта" : "Свободный полёт"}</button><button id="object-mode" class="${N.objectMode ? "active" : ""}">Выбор объекта ${N.objectMode ? "включён" : ""}</button><label><input type="checkbox" id="show-3d-dimensions" ${N.dimensions ? "checked" : ""}> Размеры в 3D</label><label><input type="checkbox" id="room-labels" ${N.roomLabels && J !== "house" ? "checked" : ""}> Названия комнат</label></div>
 ${t && !q.walk.flight ? `<div class="tour-navigation"><button id="tour-previous">←</button><label>Помещение<select id="tour-room">${tl()}</select></label><button id="tour-next">→</button><button id="tour-interact">Открыть / закрыть рядом · E</button><p>Удерживайте стрелки на сцене — идти, тяните по сцене — смотреть. С клавиатуры: WASD / стрелки, Shift — быстрее, Esc — выйти. Двери открываются нажатием. Высота глаз1.65 м; лестничная отделка20 мм — сценарий.</p></div>` : ""}
 ${N.objectMode ? `<label>Найти элемент<select id="scene-object-list"><option value="">Выберите или нажмите на модель</option>${n.slice(0, 900).map((e) => `<option value="${V(e.id)}" ${e.id === N.selected ? "selected" : ""}>${V(e.title)}</option>`).join("")}</select></label>` : ""}
 ${[
		"house",
		"floor1",
		"floor2"
	].includes(J) ? "<div class=\"buttons-row\"><button id=\"open-all\">Открыть все створки</button><button id=\"close-all\">Закрыть все створки</button><button id=\"toggle-house-pipes\">Трубы</button></div>" : ""}
 ${J === "house" ? "<button data-facade-takeoff>Обмер наружных слоёв</button>" : ""}
 ${[
		"house",
		"floor1",
		"floor2"
	].includes(J) ? "<button data-floor-finishes>Ведомость полов</button>" : ""}
 ${J === "floor1" ? "<button data-wall-bearing>Опирание стен и перегородок</button>" : ""}
 ${[
		"house",
		"floor1",
		"floor2"
	].includes(J) ? "<button data-opening-takeoff>Окна, двери и ворота</button>" : ""}
 ${J === "services3d" ? ts() : ""}
 ${[
		"foundation",
		"foundation-stack",
		"services3d"
	].includes(J) ? Vl() : ""}
 ${[
		"foundation",
		"foundation-stack",
		"services3d",
		"house"
	].includes(J) ? `<div class="service-scenario-controls"><label>Компоновка сетей<select id="service-layout"><option value="selected" ${N.selectedServices ? "selected" : ""}>Принятая для модели</option><option value="comparison" ${N.selectedServices ? "" : "selected"}>Прежняя разводка</option></select></label><label>Ввод В1<select id="water-placement"><option value="corner-E" ${Ic() === "corner-E" ? "selected" : ""}>${bu["corner-E"]}</option><option value="source" ${Ic() === "source" ? "selected" : ""}>${bu.source}</option>${I.foundation.water_route_study ? `<option value="coordinated-E" ${N.waterFit ? "selected" : ""}>${bu["coordinated-E"]}</option>` : ""}</select></label>
 ${J === "services3d" ? "" : Bc()}
 <label>Глубина оси выпуска, мм · сценарий<input id="sewer-depth" type="number" min="900" max="4000" step="1" value="${N.sewerDepth}"></label><label>Уклон К1, % · сценарий<input id="sewer-slope" type="number" min="0" max="10" step="0.1" value="${N.sewerSlope}"></label><p class="tiny muted">Синим показана холодная вода, красным — горячая. Магистрали ХВС и ГВС идут вдоль стен, подводки поднимаются за приборами. Коричневым показаны сливы, жёлтым — ${N.selectedServices ? "ввод газа к котлу в теплогенераторной" : "прежняя ветвь газа по фасаду к кухне"}. На ВК-1 обозначены проходы через фундамент. Разводка внутри дома и водонагреватель показаны как вариант. <span id="sewer-depth-note">${Vc(q)}</span> <button data-sheet="embeds:1">Схема ВК-1 ↗</button></p></div>` : ""}
 ${J === "house" && I.experience.garage_parking && I.experience.laundry ? `<div class="experience-actions"><button data-room-inspect="${V(I.experience.garage_parking.room_id)}">Парковка · гараж № 11</button><button data-room-inspect="${V(I.experience.laundry.wet_zone_reference_room)}">Стирка и сушка · первый этаж</button>${I.experience.kitchen_storage ? `<button data-room-inspect="${V(I.experience.kitchen_storage.room_id)}">Хранение · кухня № 2</button>` : ""}</div>` : ""}
 ${["floor1", "floor2"].includes(J) ? `<div class="room-key">${I.experience.rooms.filter((e) => e.floor === (J === "floor1" ? 1 : 2)).map((e) => `<button data-room-inspect="${e.id}"><b>${e.number} · ${V(e.name)}</b><span>${e.source_area_m2 ? lp("room." + e.id + ".area") : U(e.area_m2, 2) + " м²"}</span></button>`).join("")}</div>` : ""}`, ns(q), e.querySelectorAll("[data-room-inspect]").forEach((e) => e.onclick = () => Gc("room:" + e.dataset.roomInspect)), B("start-tour").onclick = () => t && !q.walk.flight ? ol() : al(), B("start-flight").onclick = () => q.walk?.flight ? ol() : il(), B("object-mode").onclick = () => {
		N.objectMode = !N.objectMode, Yc();
	}, B("show-3d-dimensions").onchange = (e) => {
		N.dimensions = e.target.checked, e.target.checked && (rf = !0, sf()), Kc(q, !0);
	}, B("room-labels").onchange = (e) => {
		N.roomLabels = e.target.checked, e.target.checked && (rf = !0, sf()), J === "house" && e.target.checked ? Z("floor1") : $c();
	}, B("scene-object-list")?.addEventListener("change", (e) => {
		e.target.value && Gc(e.target.value);
	});
	for (let [e, t] of [["open-all", !0], ["close-all", !1]]) B(e)?.addEventListener("click", () => {
		for (let e of q.openings || []) e.openable && (t ? N.open.add(e.id) : N.open.delete(e.id), e.fitting?.leaf_use === "one_daily_both_for_wide_access" && (t ? N.open.add(e.id + ":secondary") : N.open.delete(e.id + ":secondary")));
		Ms(q);
	});
	let r = B("toggle-house-pipes");
	r && (Xc(), r.onclick = () => {
		N.showPipes = !Zo.some((e) => q.layers.get(e)?.visible);
		for (let e of Zo) q.layers.get(e).visible = N.showPipes;
		q.request(), Q(), Xc();
	}), B("service-layout")?.addEventListener("change", (e) => {
		Pc(e.target.value === "selected"), $c();
	}), B("water-placement")?.addEventListener("change", (e) => {
		let t = N.selectedServices && e.target.value !== "coordinated-E";
		t && Pc(!1), Lc(e.target.value), t || q.foundationPassageMesh ? $c() : Zc();
	}), B("sewer-placement")?.addEventListener("change", (e) => {
		N.selectedServices && e.target.value !== "coordinated" ? (Pc(!1), Fc(e.target.value), $c()) : (Fc(e.target.value), q.foundationPassageMesh && Nl ? (Nl.sewerShift = N.sewerPlacement === "coordinated" ? "bypass" : null, $c()) : Zc(), Hc());
	});
	for (let e of ["sewer-depth", "sewer-slope"]) B(e)?.addEventListener("change", (t) => {
		t.target.validity.valid && t.target.value && (N[e === "sewer-depth" ? "sewerDepth" : "sewerSlope"] = +t.target.value, Zc(), Hc());
	});
	e.querySelectorAll("[data-stack-step]").forEach((e) => e.onclick = () => {
		N.section = +e.dataset.stackStep, Hl();
	}), B("stack-show-all")?.addEventListener("click", () => {
		N.section = 8, Hl();
	}), B("stack-only")?.addEventListener("click", () => Hl(!0)), B("tour-room")?.addEventListener("change", (e) => rl(e.target.value));
	for (let [e, t] of [["tour-previous", -1], ["tour-next", 1]]) B(e)?.addEventListener("click", () => {
		let e = el();
		rl(e[(e.findIndex((e) => e.id === N.tourRoom) + t + e.length) % e.length].id);
	});
	B("tour-interact")?.addEventListener("click", ll);
}
function Xc() {
	let e = B("toggle-house-pipes");
	e && (e.textContent = Zo.some((e) => q.layers.get(e)?.visible) ? "Скрыть трубы" : "Показать трубы");
}
function Zc() {
	let e = q, t = e.layers.get("services");
	t && (Yf(e, t.visible), e.commitLayer(e.layers.get("services")));
	let n = new Map(Zo.map((t) => [t, e.layers.get(t).visible]));
	Uc(e, n.get("sewer3d"));
	for (let [t, r] of n) {
		let n = e.layers.get(t);
		n.visible = r, e.commitLayer(n);
	}
	J === "services3d" && (mr(e), e.commitLayer(e.layers.get("serviceSlabClashes"))), F(e), N.selected?.startsWith("pipe:") && e.sceneObjects.has(N.selected) && Gc(N.selected), e.request(), Q();
}
function Qc() {
	let e = B("combined-courses");
	if (e.hidden = J !== "masonry3d", e.hidden) return;
	let { lower: t, upper: n } = qc(), r = t.rows.length + n.rows.length;
	if (!e.firstElementChild) {
		e.innerHTML = `
   <label>Этажи<select id="combined-floor"><option value="both">Оба этажа</option><option value="lower">Первый этаж</option><option value="upper">Мансарда</option></select></label>
   <label>Ряды<select id="combined-display"><option value="all">Все сразу</option><option value="upto">До выбранного</option><option value="one">Один ряд</option></select></label>
   <label><span>Сквозной номер ряда · <output id="combined-row-current" for="combined-row"></output></span><input type="range" id="combined-row" min="1" max="${r}"></label>
   <p>1-й этаж: ${t.rows.length} рядов · ${t.stock_positions} позиций. Мансарда: ${n.rows.length} рядов · ${n.stock_positions} условных позиций (${n.fragment_count} фрагментов по скатам). Синим — каркас, охрой — подрезки.</p>
   <p class="tiny muted">625×250 / шов2 / постель20 мм — сценарий. Верх мансарды следует оболочке крыши. Верхние перемычки/пояса и пространственная перевязка ещё требуют привязки; раскладка не является рабочей ведомостью.</p>`;
		for (let [e, t, n] of [
			[
				"combined-floor",
				"scope",
				"change"
			],
			[
				"combined-display",
				"courseDisplay",
				"change"
			],
			[
				"combined-row",
				"row",
				"input"
			]
		]) B(e).addEventListener(n, (e) => {
			N[t] = t === "row" ? e.target.valueAsNumber : e.target.value, $c();
		});
	}
	B("combined-floor").value = N.scope, B("combined-display").value = N.courseDisplay, B("combined-row").value = N.row, B("combined-row-current").value = `${N.row} / ${r}`;
}
function $c() {
	let e = q, t = {
		yaw: e.yaw,
		pitch: e.pitch,
		span: e.span,
		target: [...e.target],
		pan: [...e.pan],
		walk: e.walk ? {
			...e.walk,
			position: [...e.walk.position]
		} : null,
		explode: e.explode,
		clipZ: e.clipZ
	};
	Z(J), Object.assign(e, t), e.walk && (cl(), nl(e)), e.request(), Yc();
}
function el() {
	return [{
		id: "entry",
		label: "Перед входной дверью"
	}, ...I.experience.rooms.filter((e) => e.active !== !1).map((e) => ({
		id: e.id,
		label: Dl(e)
	}))];
}
function tl() {
	return el().map((e) => `<option value="${e.id}" ${e.id === N.tourRoom ? "selected" : ""}>${V(e.label)}</option>`).join("");
}
function nl(e) {
	if (J === "house") {
		for (let t of [
			"rafters",
			"diagonals",
			"purlins",
			"ties",
			"tie-shims",
			"ridge-plates",
			"mauerlat",
			"roof-cleats",
			"window-headers"
		]) {
			let n = "frame-" + t;
			e.layers.get(n).visible = !0, e.roofCoverVisibility?.set(n, !0);
		}
		return Q(), ro(e);
	}
}
function rl(e = "entry", t = q.walk?.flight || !1, n) {
	if (J !== "house" && !(t && J === "frame")) return Z("house", () => rl(e, t));
	let r = q.walk, { yaw: i, pitch: a, span: o, pan: s, viewFit: c } = q;
	if (n ??= r?.overview || {
		yaw: i,
		pitch: a,
		span: o / c,
		target: [...q.target],
		pan: [...s]
	}, J === "house" && q.framePending) {
		let r = rp;
		return hf(["roof-frame"], () => {
			if (r === rp) return ip("house"), rl(e, t, n);
		});
	}
	let l = !q.walk, u = I.experience.rooms.find((t) => t.id === e && t.active !== !1), d = I.experience.tour_entry;
	N.tourRoom = u?.id || "entry";
	let f = u ? [...u.point_mm, u.elevation_mm + 1650] : [...d.point_mm], p = u ? u.tour_target_mm : d.target_mm;
	if (!u || u.floor === 1) {
		let e = Dc(f[0], f[1]);
		e !== null && (f[2] = e + 1650);
	}
	q.enterWalk(f, p ? Math.atan2(p[0] - f[0], p[1] - f[1]) : u.number === 11 ? 0 : Math.PI / 2), q.walk.flight = t, q.walk.overview = n, t && (q.walk.speed = r?.speed ?? 1, q.walk.beforeFlight = r?.beforeFlight), q.walk.location = N.tourRoom, p && (q.walk.tilt = Math.atan2(p[2] - f[2], Math.hypot(p[0] - f[0], p[1] - f[1]))), cl(), q.layers.get("guides").visible = !1;
	for (let e of [
		"bottom",
		"top",
		"chair",
		"beamsteel",
		"edgesteel",
		"services"
	]) q.layers.has(e) && (q.layers.get(e).visible = !1);
	if (q.visibleLabels = !1, B("scene-title").textContent = u ? `${u.name} · ${U(u.area_m2, 2) + " м²"}` : "Перед входной дверью", Yc(), J === "frame" && co(), q.canvas.focus({ preventScroll: !0 }), q.request(), l) return nl(q);
}
function il() {
	if (!q.walk) return rl("entry", !0);
	let e = q.walk;
	e.flight || (e.beforeFlight = {
		position: [...e.position],
		heading: e.heading,
		tilt: e.tilt,
		fov: e.fov,
		location: e.location,
		room: N.tourRoom,
		title: B("scene-title").textContent
	}, e.flight = !0, e.speed = 1, q.resetInput(), Yc(), q.canvas.focus({ preventScroll: !0 }), q.request());
}
function al() {
	if (J === "frame") return $("stage/model", "house", () => rl("entry", !1));
	let e = q.walk, t = e?.beforeFlight;
	if (!t) return rl(e ? N.tourRoom : "entry", !1);
	q.enterWalk(t.position, t.heading), Object.assign(q.walk, {
		tilt: t.tilt,
		fov: t.fov,
		location: t.location,
		flight: !1,
		overview: e.overview
	}), N.tourRoom = t.room, B("scene-title").textContent = t.title, Yc(), q.canvas.focus({ preventScroll: !0 });
}
function ol() {
	let e = q.walk;
	return q.walk = null, q.resetInput(), q.visibleLabels = !0, Z(J, () => {
		if (e?.overview) {
			let { span: t, ...n } = e.overview;
			Object.assign(q, n, { span: t * q.fitAspect() }), q.request();
		}
		let t = B(e?.flight ? "home-flight" : "home-tour");
		(t.offsetWidth ? t : q.canvas).focus({ preventScroll: !0 });
	});
}
function sl(e, t, n) {
	if (n < 1e3) {
		let n = Dc(e, t);
		if (n !== null) return n;
	}
	let r = Mr(), i = jr();
	if (n > 2500) {
		let n = r.horizontal_finish.upper_hall_transition, [i, a] = n.y_bounds_mm.map(Number), o = Number(n.edge_x_mm), s = Nr();
		if (t >= i && t <= a && e >= o && e <= (s ? s[2] : o)) return Number(n.elevation_mm);
	}
	if (n > 1e3 && r.landing.disjoint_boxes_mm.some(([n, r, , i, a]) => e >= +n && e <= +i && t >= +r && t <= +a)) return +r.landing.bounds_mm[5] + i;
	for (let a of r.flights) if (!(a.id === "upper" && n < 1e3)) for (let n of a.steps) {
		let r = n.bounds_mm.map(Number);
		if (e >= r[0] && e <= r[3] && t >= r[1] && t <= r[4]) return r[2] + i;
	}
	return n > 2500 ? A().disjoint_rectangles_mm.some(([n, r, i, a]) => e >= +n && e <= +i && t >= +r && t <= +a) ? 3300 : 0 : e < 6335 && t < 6250 || e < 4215 && t > 6650 && t < 9070 ? -400 : 0;
}
function cl() {
	let e = q;
	e.onWalkMove = El, e.onExitWalk = ol, e.onInteract = ll;
	let t = f.solids(I.floor1), n = gl();
	e.walkCollider = (r, i) => {
		if (r[0] < -4e3 || r[0] > 19e3 || r[1] < -6e3 || r[1] > 18500) return !1;
		let a = i[2] - 1650, o = sl(r[0], r[1], a);
		if (Math.abs(o - a) > 430) return !1;
		r[2] = o + 1650;
		for (let e of n) if (d.inside(r, e.foot)) {
			let t = M.z(e.plane, r);
			if (o < t && r[2] > t - 40) return !1;
		}
		let s = o + 950;
		if (o < 3020) for (let e of t) {
			let t = e.bounds, n = bl(e.wall_id, Math.max(t[0] + .001, Math.min(t[3] - .001, r[0])), Math.max(t[1] + .001, Math.min(t[4] - .001, r[1])), t[5]);
			if (r[0] > t[0] - 105 && r[0] < t[3] + 105 && r[1] > t[1] - 105 && r[1] < t[4] + 105 && o + 150 > t[2] && o + 150 < n) return !1;
		}
		else {
			let e = (e) => d.inside(r, e.polygon_mm) && s > M.z(e.bottom_plane, r) && s < M.z(e.top_plane, r);
			if (I.floor2.mesh_prisms.some(e) || I.floor2.lintels.runs.some((t) => t.parts.some(e))) return !1;
			let t = I.floor2.attic_lining.panels.find((e) => d.inside(r, e.polygon_mm));
			if (t && r[2] > M.z(t.plane, r)) return !1;
		}
		for (let t of [
			...(e.fixtureBounds || []).map((e) => e.bounds_mm),
			...e.interiorObstacles,
			...e.stairBarriers
		]) if (r[0] > t[0] - 105 && r[0] < t[3] + 105 && r[1] > t[1] - 105 && r[1] < t[4] + 105 && o + 150 > t[2] && o + 150 < t[5]) return !1;
		if (e.stairWcReturn && d.inside(r, e.stairWcReturn.foot) && o + 150 < M.z(e.stairWcReturn.top, r)) return !1;
		let c = e.stairWcApron;
		if (c && o < c.top_plane[2] && d.inside(r, c.polygon_mm) && r[2] > M.z(c.bottom_plane, r) - 40) return !1;
		for (let { a: t, b: n, height_mm: i } of e.guardRuns) {
			let e = n[0] - t[0], a = n[1] - t[1], s = Math.max(0, Math.min(1, ((r[0] - t[0]) * e + (r[1] - t[1]) * a) / (e * e + a * a))), c = t[2] + (n[2] - t[2]) * s;
			if (o + 150 < c + i && r[2] > c && Math.hypot(r[0] - t[0] - e * s, r[1] - t[1] - a * s) < 115) return !1;
		}
		for (let t of e.openings) {
			for (let { a: e, b: n, top: i } of t.panelBarriers || []) {
				if (r[2] <= e[2] || o + 150 >= i) continue;
				let t = n[0] - e[0], a = n[1] - e[1], s = Math.max(0, Math.min(1, ((r[0] - e[0]) * t + (r[1] - e[1]) * a) / (t * t + a * a)));
				if (Math.hypot(r[0] - e[0] - s * t, r[1] - e[1] - s * a) < 127) return !1;
			}
			if (!t.door || N.open.has(t.id)) continue;
			let e = t.b, n = bl(t.wall.id, Math.max(e[0] + .001, Math.min(e[3] - .001, r[0])), Math.max(e[1] + .001, Math.min(e[4] - .001, r[1])), e[5]);
			if (r[0] > e[0] - 105 && r[0] < e[3] + 105 && r[1] > e[1] - 105 && r[1] < e[4] + 105 && o + 150 > e[2] && o + 150 < n) return !1;
		}
		return !0;
	};
}
function ll() {
	if (!q.walk) return;
	let e = q.walk.position, t = (q.openings || []).filter((e) => e.openable).map((t) => ({
		s: t,
		d: Math.hypot((t.b[0] + t.b[3]) / 2 - e[0], (t.b[1] + t.b[4]) / 2 - e[1], (t.b[2] + t.b[5]) / 2 - e[2])
	})).sort((e, t) => e.d - t.d)[0];
	t?.d < 2200 ? jc(t.s.id) : wf("Рядом нет створки. Подойдите к двери или окну.");
}
function ul(e) {
	return e.startsWith("fixture:") || e.startsWith("sauna:") || e.startsWith("appliance:") || e.startsWith("frame-window:") ? (Gc(e), !0) : e.startsWith("leaf:") && !N.objectMode ? (jc(e), !0) : N.objectMode || e.startsWith("room:") || e.startsWith("pipe:") || e.startsWith("sleeve:") || e.startsWith("vent:") || e.startsWith("decor:") || e.startsWith("facade:") || e.startsWith("course:") || [
		"groundTextile",
		"polyethylene",
		"septic"
	].includes(e) ? (Gc(e), !0) : !1;
}
var dl = null;
function fl() {
	return dl || (dl = (I.experience.roof_windows || []).map((e, t) => {
		let [n, r] = e.centre_xy_mm, i = I.roof_geometry.cells.find((e) => d.inside([n, r], e.polygon_mm));
		if (!i) return null;
		let [a, o, s] = i.plane, c = Math.hypot(a, o), l = c > 1e-6 ? [
			-o / c,
			a / c,
			0
		] : [
			1,
			0,
			0
		], u = c > 1e-6 ? [
			-a / c,
			-o / c,
			-c
		] : [
			0,
			1,
			0
		], f = Math.hypot(...u);
		for (let e = 0; e < 3; e++) u[e] /= f;
		let p = [
			n,
			r,
			a * n + o * r + s
		], m = H("window.ОК-11.block_width"), h = H("window.ОК-11.block_height"), g = (e, t) => p.map((n, r) => n + l[r] * e + u[r] * t), _ = [
			g(-m / 2 - 17.5, -h / 2 - 17.5),
			g(m / 2 + 17.5, -h / 2 - 17.5),
			g(m / 2 + 17.5, h / 2 + 17.5),
			g(-m / 2 - 17.5, h / 2 + 17.5)
		];
		return {
			id: "leaf:roof-" + (t + 1),
			location: e,
			floor: 2,
			wall: { id: "roof-window" },
			roofWindow: !0,
			openable: !0,
			door: !1,
			cell: i,
			centre: p,
			u: l,
			v: u,
			width: m,
			height: h,
			point: g,
			polygon: _,
			b: [
				0,
				1,
				2
			].map((e) => Math.min(..._.map((t) => t[e]))).concat([
				0,
				1,
				2
			].map((e) => Math.max(..._.map((t) => t[e])))),
			opening: { label: "Мансардное окно ОК-11 · " + (t + 1) }
		};
	}).filter(Boolean), dl);
}
function pl() {
	return [...Pt(), ...fl().map((e) => e.polygon.map((e) => e.slice(0, 2)))];
}
function ml(e, t = pl()) {
	let n = [e.polygon_mm.map((e) => e.slice(0, 2))];
	for (let r of [...t, ...(e.rafter_cuts || []).map((e) => e.polygon_mm)]) n = n.flatMap((e) => M.subtract(e, r));
	return n.map((t) => t.map((t) => [...t, M.z(e.plane, t)]));
}
function hl(e, t = !1) {
	let n = [
		"house",
		"roof",
		"frame"
	].includes(J), r = t ? {} : {
		visible: n,
		explodeOrder: 4
	}, i = e.resetLayer("roofWindowFrames", [
		.26,
		.22,
		.19
	], {
		...r,
		dependsOn: "roof",
		useTint: !0,
		faceTints: []
	}), a = e.resetLayer("roofWindowLeaves", [
		.32,
		.27,
		.22
	], {
		...r,
		dependsOn: "roof",
		useTint: !0,
		faceTints: []
	}), o = e.resetLayer("roofWindowGlass", [
		.41,
		.62,
		.69
	], {
		...r,
		...t ? {} : { opacity: .4 },
		order: 22,
		showEdges: !1,
		dependsOn: "roof"
	});
	for (let t of fl()) {
		e.openings.some((e) => e.id === t.id) || e.openings.push(t);
		let n = [
			-t.cell.plane[0],
			-t.cell.plane[1],
			1
		], r = n.map((e) => e / Math.hypot(...n)), s = (e, n, i) => t.centre.map((a, o) => a + t.u[o] * e + t.v[o] * n + r[o] * i), c = N.open.has(t.id) ? Math.PI / 4 : 0, l = (e, t, n) => s(e, t * Math.cos(c) - n * Math.sin(c), 20 + t * Math.sin(c) + n * Math.cos(c)), u = (e, t, n, r) => [
			[-e, -t],
			[e, -t],
			[e, t],
			[-e, t]
		].map(([e, t]) => n(e / 2, t / 2, r)), d = t.location.interior_frame_finish === "Белая" ? [
			.96,
			.96,
			.96
		] : null, f = (n, r, i, a = n.color) => {
			let o = n.vertices.length;
			for (let a = 0; a < 4; a++) {
				let o = (a + 1) % 4;
				e.face(n, [
					r[a],
					r[o],
					i[o],
					i[a]
				], null, t.id);
			}
			for (let e = o; e < n.vertices.length; e += 6) n.faceTints.push(...a);
		}, p = (e, t, n, r, i, a, o) => {
			let s = u(t, n, i, o), c = u(t - 2 * r, n - 2 * r, i, o), l = u(t, n, i, a), p = u(t - 2 * r, n - 2 * r, i, a), m = (a + o) / 2, h = u(t, n, i, m), g = u(t - 2 * r, n - 2 * r, i, m);
			f(e, s, c), f(e, l, p, d || e.color), f(e, s, h), f(e, c, g), f(e, h, l, d || e.color), f(e, g, p, d || e.color);
		};
		f(i, t.polygon, u(t.width, t.height, s, 0)), p(i, t.width, t.height, 55, s, -30, 30);
		let m = t.width - 110, h = t.height - 110;
		p(a, m, h, 45, l, -20, 20), e.face(o, u(m - 90, h - 90, l, 0), null, t.id), P(e, t.id, {
			title: t.opening.label,
			status: "source_block_conditional_roof_location",
			facts: [...t.location.input_fact_ids, "roof.fakro.part10.description"],
			note: t.location.note + " На АР-22 указаны FTP-V U3 и FTU-V U3 с окладом ESV. Для подбора изделия владелец выбрал наружный размер рамы по АР-17 — " + U(t.width) + " × " + U(t.height) + " мм." + (t.location.interior_frame_finish ? " Отделка рамы со стороны комнаты — " + t.location.interior_frame_finish.toLowerCase() + "." : "") + " В таблице указанных серий FAKRO такого размера нет. Изделие, оклад и подкровельный желоб подбирают вместе.",
			sheets: [
				["house_1", 7],
				["house_1", 9],
				["house_2", 22],
				["house_1", 14],
				["house_1", 18],
				["house_1", 23]
			]
		});
	}
	if (t) for (let t of [
		i,
		a,
		o
	]) e.commitLayer(t);
}
function gl() {
	return f.stairEnvelopes(Mr(), H("stairs.Лм1.section.riser"), H("stairs.Лм1.section.tread"));
}
function _l(e) {
	return f.stairCuts(gl(), e);
}
function vl(e, t) {
	let n = e;
	for (let e = 0; e < t.length; e++) {
		let r = t[e], i = t[(e + 1) % t.length], a = i[0] - r[0], o = i[1] - r[1];
		n = M.clip(n, [
			-o,
			a,
			o * r[0] - a * r[1]
		]);
	}
	return n;
}
function yl(e, t) {
	return f.stairPatches(e, t, gl());
}
function bl(e, t, n, r) {
	if (e === "wc2-frame") return Math.min(r, M.z(gl()[1].plane, [t, n]));
	if (!["bearing3", "boiler"].includes(e)) return r;
	for (let i of _l(e)) d.inside([t, n], i.foot) && (r = Math.min(r, M.z(i.plane, [t, n])));
	return r;
}
function xl(e, t, n, r, i = !1) {
	let a = r?.startsWith("wall:") ? r.slice(5) : r?.startsWith("course:lower:") ? r.split(":")[3] : null;
	if (![
		"bearing3",
		"boiler",
		"wc2-frame"
	].includes(a)) e.box(t, ...n, r, i);
	else for (let i of yl(n, a)) M.prism(e, t, i, r);
}
function Sl(e, t, n, r) {
	for (let i of f.masonryBelowCourses(n, r)) xl(e, t, i.bounds, "wall:" + i.wall_id);
}
function Cl(e) {
	if (![
		"roomFloors",
		"openingFrames1",
		"openingFrames2",
		"openingLeaves1",
		"openingLeaves2",
		"glass1",
		"glass2",
		"roofWindowFrames",
		"roofWindowLeaves",
		"roofWindowGlass",
		"facade",
		"mouldings",
		"vents",
		"ventCaps",
		"saunaWood",
		"saunaBenches",
		"saunaStove",
		"saunaStones",
		"appliances",
		"applianceTrim",
		...Zo,
		"courseFull",
		"courseCuts",
		"courseFrame"
	].includes(e) && !/^fixture/.test(e)) return !1;
	let t = [...q.sceneObjects?.values() || []].find((t) => t.layer === e || t.faces.some((t) => t.layer === e));
	return t ? Gc(t.id) : B("inspector").innerHTML = `<h3>${V(Y[e]?.[0] || e)}</h3><p>Слой пуст в этом режиме. Выберите соответствующий этаж или общий вид дома.</p>`, !0;
}
function wl(e) {
	return e.polygons_mm || [e.polygon_mm];
}
function Tl(e) {
	let t = Math.round(e.position[2] / 10) / 100, n = "Z " + (t > 0 ? "+" : "") + U(t, 2) + " м", r = B("flight-altitude");
	r.textContent !== n && (r.textContent = n);
}
function El(e) {
	if (e.flight) return Tl(e);
	let t = e.position[2] - 1650, n = ([t, n, , r, i]) => e.position[0] >= t && e.position[0] <= r && e.position[1] >= n && e.position[1] <= i, r = Mr(), i = t > 0 && t < 3300 && (n(r.landing.bounds_mm) || r.flights.some((e) => e.steps.some((e) => n(e.bounds_mm)))), a = t >= 3300 ? 2 : 1, o = !i && I.experience.rooms.find((t) => t.active !== !1 && t.floor === a && wl(t).some((t) => d.inside(e.position, t))), s = o?.id || (i ? "stairs" : t < 0 ? "outside" : "passage");
	if (s === e.location) return;
	e.location = s, o && (N.tourRoom = o.id);
	let c = o ? Dl(o) : {
		stairs: "Лестница на мансарду",
		outside: "Снаружи дома",
		passage: "Проход между помещениями"
	}[s];
	B("scene-title").textContent = c, Ol();
}
function Dl(e) {
	return `№ ${e.number} · ${e.name} · ${e.floor === 1 ? "Первый этаж" : "Мансарда"}`;
}
function Ol() {
	let e = q.walk, t = B("viewport-room"), n = t.querySelector("option[disabled]");
	n && n.remove();
	let r = e?.flight ? "" : e?.location || N.tourRoom;
	if (![...t.options].some((e) => e.value === r)) {
		let n = new Option(e?.flight ? "К помещению…" : B("scene-title").textContent, r);
		n.disabled = !0, t.prepend(n);
	}
	t.value = r;
	let i = B("tour-room");
	i && (i.value = N.tourRoom);
}
function kl(e) {
	let t = I.experience.rooms.filter((t) => t.active !== !1 && t.floor === e), n = q.walk.location, r = I.experience.rooms.filter((e) => e.active !== !1).flatMap((e) => wl(e).flat()), i = r.map((e) => e[0]), a = r.map((e) => -e[1]), o = [
		Math.min(...i) - 300,
		Math.min(...a) - 300,
		Math.max(...i) - Math.min(...i) + 600,
		Math.max(...a) - Math.min(...a) + 600
	], s = B("tour-map");
	s.setAttribute("viewBox", o.join(" ")), s.setAttribute("aria-label", e === 1 ? "План первого этажа" : "План мансарды"), B("tour-plan").querySelector(".tour-plan-body").scrollTop = 0, s.innerHTML = t.map((e) => {
		let [t, r] = e.point_mm, i = wl(e).map((e) => `<polygon points="${e.map(([e, t]) => e + "," + -t).join(" ")}"/>`).join("");
		return `<g role="button" tabindex="0" data-tour-room="${e.id}" aria-label="${V(Dl(e))}" aria-current="${e.id === n ? "location" : "false"}">${i}<text x="${t}" y="${-r}">${e.number}</text></g>`;
	}).join(""), B("tour-room-list").innerHTML = t.map((e) => `<button data-tour-room="${e.id}" aria-current="${e.id === n ? "location" : "false"}"><b>${e.number}</b><span>${V(e.name)}</span></button>`).join("");
	for (let t of B("tour-plan").querySelectorAll("[data-tour-floor]")) t.setAttribute("aria-pressed", String(Number(t.dataset.tourFloor) === e));
}
function Al() {
	let e = B("tour-plan");
	B("tour-plan-open").onclick = () => {
		q.resetInput(), kl(q.walk.position[2] - 1650 >= 3300 ? 2 : 1), e.showModal();
	}, B("tour-plan-close").onclick = () => e.close(), e.addEventListener("close", () => {
		q.walk && q.canvas.focus({ preventScroll: !0 });
	});
	let t = (t) => {
		e.close(), rl(t);
	};
	B("tour-entry").onclick = () => t("entry"), e.addEventListener("click", (e) => {
		let n = e.target.closest("[data-tour-floor]");
		n && kl(Number(n.dataset.tourFloor));
		let r = e.target.closest("[data-tour-room]");
		r && t(r.dataset.tourRoom);
	}), B("tour-map").addEventListener("keydown", (e) => {
		let n = e.target.closest("[data-tour-room]");
		n && ["Enter", " "].includes(e.key) && (e.preventDefault(), t(n.dataset.tourRoom));
	});
}
var jl = [
	[
		"groundTextile",
		"Геотекстиль",
		"300 г/м²",
		"На уплотнённом основании",
		"−1,250 м",
		-1250
	],
	[
		"gravel20",
		"Щебень 20–40",
		"200 мм",
		"Крупная фракция основания",
		"−1,250…−1,050 м",
		-1150
	],
	[
		"gravel5",
		"Щебень 5–10",
		"200 мм",
		"Мелкая фракция над крупной",
		"−1,050…−0,850 м",
		-950
	],
	[
		"polyethylene",
		"Армированный полиэтилен",
		"Плёнка",
		"Между щебнем и подготовкой",
		"−0,850 м",
		-850
	],
	[
		"blinding",
		"Бетонная подготовка В10",
		"50 мм",
		"Основание под гидроизоляцию",
		"−0,850…−0,800 м",
		-825
	],
	[
		"membrane",
		"Рулонная гидроизоляция",
		"1 слой",
		"Между подготовкой и плитой",
		"−0,800 м",
		-800
	],
	[
		"slab",
		"Плита В25",
		"300 мм",
		"Внутри расположены нижняя и верхняя сетки",
		"−0,800…−0,500 м",
		-650
	],
	[
		"beams",
		"Ростверки В25",
		"370 мм",
		"Над плитой по контуру несущих стен",
		"−0,500…−0,130 м",
		-315
	]
], Ml = "Слои основания в 3D ограничены пятном плиты. КЖ-3 показывает продолжение щебня под отмосткой. Его вынос, нахлёсты и полный расход открыты.", Nl = null;
function Pl(e, t) {
	return e.variants.find((e) => e.water_id === (N.waterCorner ? "water-at-E" : "В1-1") && e.electric_reserve === t);
}
function Fl() {
	return Nl?.reserve ? I.foundation.electric_fit?.choices[Nl.electricChoice] ?? null : null;
}
function Il(e) {
	if (e.id === "electric") {
		let t = Fl();
		return t ? {
			...e,
			centre_mm: t.centre_mm,
			label: "Резерв Ø50 в гараже",
			edge_gap_mm: t.gaps_mm.slab_edge,
			minimum_plinth_plan_gap_mm: t.gaps_mm.plinth
		} : e;
	}
	let t = Rc();
	return !t || e.id !== "water-at-E" ? e : {
		...e,
		centre_mm: t.centre_mm,
		label: "В1-1 · увязка трассы",
		edge_gap_mm: t.mount_gaps_mm.slab_edge,
		minimum_plinth_plan_gap_mm: t.mount_gaps_mm.plinth
	};
}
function Ll(e) {
	if (J !== "foundation" || !Nl) return;
	let t = I.foundation.sleeve_review.passage_takeoff, n = Pl(t, Nl.reserve);
	if (!n.available) return;
	let r = Nl.sewerShift === "selected", i = r || Nl.sewerShift === "bypass", a = i ? I.foundation.passage_bypass : I.foundation.passage_coordination, o = Nl.sewerShift && a.all_five_variants.find((e) => e.water_id === n.water_id)?.available ? Object.fromEntries(i ? a.sites.map((e) => [e.id, e.centre_mm]) : a.trials.filter((e) => e.choices.compatible).map((e) => [e.id, e.choices.compatible.centre_mm])) : {};
	r && (o["К1-4"] = I.foundation.boiler_sleeve.centre_mm);
	let s = t.openings.filter((e) => n.ids.includes(e.id)).map((e) => o[e.id] ? {
		...e,
		centre_mm: o[e.id],
		coordination_trial: !0
	} : Il(e)), c = d.triangulate(pf).map((e) => e.map((e) => pf[e])), l = s.map((e) => {
		let [n, r] = e.centre_mm, i = e.diameter_mm / 2, a = Array.from({ length: t.circle_segments }, (e, a) => {
			let o = a * 2 * Math.PI / t.circle_segments;
			return [n + i * Math.cos(o), r + i * Math.sin(o)];
		});
		return c = c.flatMap((t) => [0, 1].some((n) => t.every((t) => t[n] <= e.centre_mm[n] - i) || t.every((t) => t[n] >= e.centre_mm[n] + i)) ? [t] : M.subtract(t, a)), {
			row: e,
			ring: a
		};
	});
	e.foundationPassageMesh = {
		faces: c,
		holes: l,
		variant: n
	};
}
function Rl(e, t, n) {
	for (let r of e.foundationPassageMesh.faces) e.face(t, r.map((e) => [...e, n]), [
		0,
		0,
		1
	], t.id);
}
function zl(e, t, n, r) {
	let i = e.foundationPassageMesh;
	if (!i) {
		e.prism(t, pf, n, r, t.id);
		return;
	}
	for (let a of i.faces) e.face(t, a.map((e) => [...e, r]), [
		0,
		0,
		1
	], t.id), e.face(t, [...a].reverse().map((e) => [...e, n]), [
		0,
		0,
		-1
	], t.id);
	let a = (i, a, o) => i.forEach((s, c) => {
		let l = i[(c + 1) % i.length], u = [
			[...s, n],
			[...l, n],
			[...l, r],
			[...s, r]
		];
		e.face(t, o ? u.reverse() : u, null, a);
	});
	a(pf, t.id, !1);
	for (let { row: n, ring: o } of i.holes) a(o, "foundation-bore:" + n.id, !0), e.polyline(t, o.map((e) => [...e, r]), !0);
}
function Bl() {
	let e = B("foundation-study");
	e.hidden = ![
		"foundation",
		"foundation-stack",
		"services3d",
		"rebar"
	].includes(J), e.hidden || (e.innerHTML = "<button data-study=\"foundation\">В сборе</button><button data-study=\"foundation-stack\">Слои в разрезе</button><button data-foundation-base>Обмер основания</button><button data-study=\"bottom\">Нижняя сетка</button><button data-study=\"top\">Верхняя сетка</button><button data-study=\"anchors\">Размеры закладных</button><button data-foundation-passages>Проходки через слои</button><button data-foundation-apron>Утепление цоколя и отмостки</button><button data-wall-bearing>Опирание стен</button>" + (q.foundationPassageMesh ? "<button id=\"remove-foundation-passages\">Убрать примерку вырезов</button>" : ""), e.querySelector("#remove-foundation-passages")?.addEventListener("click", () => {
		Nl = null, $c();
	}), e.querySelectorAll("[data-study]").forEach((e) => {
		let t = e.dataset.study, n = ["bottom", "top"].includes(t), r = t === "bottom" ? "1" : "2";
		e.setAttribute("aria-pressed", String(n ? J === "rebar" && Cn.family === r : J === t)), e.onclick = () => {
			t === "anchors" ? gu(N.waterCorner) : n ? (Cn.family = r, Cn.selected = null, Z("rebar")) : Z(t);
		};
	}));
}
function Vl() {
	return `<div class="foundation-stack"><b>Сборка фундамента снизу вверх</b><div class="stack-steps">${jl.map(([e, t, n, r, i], a) => {
		let o = q.layers.get(e).color.map((e) => Math.round(e * 255)).join(",");
		return `<button data-stack-step="${a + 1}" style="--layer-color:rgb(${o})" aria-pressed="${N.section === a + 1}" class="${N.section === a + 1 ? "active" : ""}"><b>${a + 1}. ${t} · ${n}</b><small>${i}</small></button>`;
	}).join("")}</div><p>${jl[N.section - 1][3]}. Отметки даны для собранного фундамента.</p><p>${Ml}</p><div class="buttons-row"><button id="stack-only">Только выбранный слой</button><button id="stack-show-all">Показать все восемь</button>${G("house_2", 8, "Сечения КЖ-3")}</div></div>`;
}
function Hl(e = !1) {
	if (J !== "foundation-stack") {
		let e = N.section;
		Z("foundation-stack"), N.section = e;
	}
	jl.forEach(([t], n) => {
		q.layers.get(t).visible = e ? n + 1 === N.section : n < N.section;
	});
	let t = jl[N.section - 1];
	op(t[0]), Yc(), Q(), q.request();
}
function Ul() {
	return z(["foundation", "facts"], () => {
		let { base_comparison: e, issued_layer_equivalents: t } = I.foundation.material_register;
		K("ФМ 1 / КЖ-3 И КЖ-4", "Подготовка и основание Фм 1", `
   <p>Действующая плита занимает ${U(e.slab_area_m2, 6)} м². Площадь по КЖ-4 больше на ${U(e.slab_area_difference_m2, 6)} м². Для трёх объёмных слоёв площадь КЖ-4 получена делением объёма на толщину по КЖ-3.</p>
   <div class="table-wrap"><table id="foundation-base-comparison"><thead><tr><th>Слой</th><th>Толщина, мм</th><th>По КЖ-4</th><th>В пятне плиты</th><th>Разница</th><th>Площадь по КЖ-4, м²</th><th>Равномерный вынос, мм</th></tr></thead><tbody>
   ${t.map((e) => {
			let t = (t) => U(t, 8) + " " + vf(e.unit), [n, r] = e.fact_ids, i = e.extension?.offset_interval_mm;
			return `<tr data-base-row="${e.id}"><th>${V(e.label)}</th><td>${e.thickness_mm ? W(r, U(e.thickness_mm)) : "—"}</td>
     <td>${W(n, t(e.issued_qty))}</td><td>${t(e.in_slab_qty)}</td><td>${t(e.difference_qty)}</td><td>${U(e.area_m2, 6)}</td>
     <td>${i ? `<button data-base-layer="${e.id}">${i.map((e) => U(e)).join("–")} · 3D</button>` : "—"}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>В 3D полоса одинаковой ширины идёт по действующему периметру. Для её построения взята верхняя граница интервала. Рабочие границы подготовки, откосы, нахлёсты и закупочные объёмы остаются открытыми.</p>
   <div class="dialog-links">${G("house_2", 8, "КЖ-3 · сечения")}${G("house_2", 9, "КЖ-4 · ведомость")}</div>`);
	});
}
function Wl(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let t = q, n = I.foundation.material_register.issued_layer_equivalents.find((t) => t.id === e), [r, i] = n.levels_mm.map(Number);
		for (let e of t.layers.values()) e.visible = !1;
		let a = X(t, "baseUnderSlab", {
			showEdges: !1,
			order: 10
		}), o = X(t, "baseExtension", {
			showEdges: !1,
			order: 11
		});
		n.thickness_mm ? t.prism(a, pf, r, i, a.id) : xc(t, a, pf, r, a.id);
		let s = n.extension.preview_rectangles_mm.map((e) => e.map(Number));
		for (let [e, a, c, l] of s) n.thickness_mm ? t.box(o, e, a, r, c, l, i, o.id, !1) : xc(t, o, [
			[e, a],
			[c, a],
			[c, l],
			[e, l]
		], r, o.id);
		for (let e of [a, o]) t.commitLayer(e);
		t.labels = [], t.yaw = -.2, t.pitch = .33, t.pan = [0, 0];
		let c = Math.min(...s.map((e) => e[0])), l = Math.min(...s.map((e) => e[1])), u = Math.max(...s.map((e) => e[2])), d = Math.max(...s.map((e) => e[3]));
		t.target = [
			(c + u) / 2,
			(l + d) / 2,
			i
		], t.span = 1.36 * Math.max(u - c, d - l) * t.fitAspect();
		let f = U(n.extension.offset_interval_mm[1]);
		B("scene-title").textContent = n.label + " · условный вынос " + f + " мм", B("scene-notice").textContent = "Сравнение площади по КЖ-4 с пятном действующей плиты.", B("foundation-study").querySelector("[data-study=\"foundation\"]").setAttribute("aria-pressed", "false"), B("experience-tools").innerHTML = "<p class=\"tiny muted\">Серо-синее · в пятне плиты. Охра · условный вынос.</p>", F(t), Q(), t.request();
	});
}
function Gl(e, t) {
	if (e.id !== "В1-1" || !t) return e;
	let n = ff.water_proposal ?? I.experience.water_proposal, [r, i] = n.point_mm;
	return {
		...e,
		x_mm: r,
		y_mm: i,
		anchor_x: n.anchor_x,
		anchor_y: n.anchor_y,
		offset_x_mm: n.offset_x_mm,
		offset_y_mm: n.offset_y_mm,
		formula: n.formula,
		proposal: !0,
		plinthClearance: n.plinth_clearance
	};
}
function Kl(e) {
	let [t, n] = e.centre_mm, r = e.diameter_mm / 2, i = Math.max(210, r * 2.5), a = I.foundation.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)).filter(([e, r, a, o]) => e < t + i && a > t - i && r < n + i && o > n - i);
	return `<svg class="plan-svg" viewBox="${t - i} ${-n - i} ${2 * i} ${2 * i}" role="img" aria-label="Гильза, ростверки и конфликтующие стержни в плане">
  <g transform="scale(1,-1)">
   ${a.map(([e, t, n, r]) => `<rect x="${e}" y="${t}" width="${n - e}" height="${r - t}" fill="var(--drawing-beam-section)"/>`).join("")}
   <circle cx="${t}" cy="${n}" r="${r}" fill="var(--drawing-sleeve-section)" stroke="var(--drawing-sleeve-outline)" stroke-width="3"/>
   ${e.conflicts.flatMap((e) => e.segments_mm.map(([[t, n], [r, i]]) => `<line x1="${t}" y1="${n}" x2="${r}" y2="${i}" stroke="var(--drawing-rod-conflict)" stroke-width="${e.diameter_mm}" stroke-linecap="round"/>`)).join("")}
  </g></svg>`;
}
function ql(e = N.waterCorner ? "water-at-E" : "В1-1") {
	return z(["foundation", "facts"], () => {
		let t = I.foundation.sleeve_review, n = t.sleeve_stock.map((e) => {
			let t = e.reference_section;
			return `<tr data-sleeve-stock="${e.outer_diameter_mm}"><td>${V(e.label)}</td><td>Ø${e.outer_diameter_mm}</td><td>${e.schedule_count} шт.${e.plan_reserve ? " · резерв" : ""}</td><td>${e.reference_wall_fact_id ? W(e.reference_wall_fact_id, U(e.reference_wall_mm) + " мм") : "Открыта"}</td>
    <td>${t ? U(t.measured_length_mm) : "—"}</td><td>${t ? U(t.mass_per_m_kg, 3) : "—"}</td><td>${t ? U(t.mass_for_plan_count_kg, 3) : "—"}</td></tr>`;
		}).join("");
		K("ФМ 1 / ВК-1 И КЖ-2…4", "Гильзы и арматура", `
   <p>Пересечения рассчитаны для показанных ориентиров по ВК-1 и базовой раскладки арматуры. Положение трубных гильз можно уточнять при увязке трасс с ростверками и арматурой. Нахлёсты, усиление у отверстий и монтажные допуски требуют рабочей схемы.</p>
   <label>Ориентир <select id="sleeve-review-site">${t.cases.map((e) => `<option value="${V(e.id)}">${V(e.label)}</option>`).join("")}</select></label>
   <div id="sleeve-review-site-result"></div>
   <p>Чистый просвет между стержнями Ø12 в регулярном поле с шагом 200 мм составляет ${U(t.bare_lower_mesh_opening_mm)} мм. Гильзе Ø200 требуется местное решение даже при сдвиге сетки.</p>
   <h3>Гильзы по ВК-1</h3>
   <p>В массу участков входит сталь в толще плиты и над ней по КЖ-2. Полная длина с нижним участком и закупочный запас открыты. У В1-1 два ориентира для одной гильзы.</p>
   <div class="table-wrap"><table><thead><tr><th>Назначение</th><th>Наружный Ø, мм</th><th>Количество</th><th>Стенка по КЖ-2</th><th>Участок, мм</th><th>Масса, кг/м</th><th>Масса участков, кг</th></tr></thead><tbody>${n}</tbody></table></div>
   <button data-foundation-passages>Проходки через слои</button> <button id="open-water-fit">Примерка сдвига ввода В1-1</button> <button data-passage-coordination>Сдвиг гильз К1</button>
   <button data-foundation-electric>Резерв Ø50</button> ${G("embeds", 1, "ВК-1", "revision")} ${G("house_2", 7, "КЖ-2")}`);
		let r = B("sleeve-review-site");
		r.value = e;
		let i = () => {
			let e = t.cases.find((e) => e.id === r.value) ?? t.cases[0], n = e.minimum_plinth_plan_gap_mm;
			B("sleeve-review-site-result").innerHTML = `<div class="section-grid"><div>${Kl(e)}<p>Синим показана гильза, серым ростверки, красным конфликтующие стержни в проекции.</p></div>
    <div><h3>Ø${e.diameter_mm} · X ${U(e.centre_mm[0])}, Y ${U(e.centre_mm[1])} мм</h3><p>Зазор до ростверка в плане · ${U(n, 2)} мм</p>
    <b>Пересечений с деталями армирования · ${e.conflicts.length}</b><ul>${e.conflicts.map((e) => `<li>${V(e.rod_id)} · поз. ${e.position}, Ø${e.diameter_mm}</li>`).join("")}</ul></div></div>`;
		};
		r.onchange = i, i(), B("open-water-fit").onclick = () => $l(r.value);
	});
}
function Jl(e) {
	let [t, n] = e.original.centre_mm, r = e.half_width_mm + 90, i = e.diameter_mm / 2, a = I.foundation.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)).filter(([e, i, a, o]) => e < t + r && a > t - r && i < n + r && o > n - r), o = ([e, t], n) => `<circle cx="${e}" cy="${t}" r="${i}" stroke="${n}" fill="none" stroke-width="4"/>`, s = new Set(e.original.conflicts.map((e) => e.rod_id));
	return `<svg class="plan-svg electric-fit-plan" id="electric-fit-plan" viewBox="${t - r} ${-n - r} ${2 * r} ${2 * r}" role="img" aria-label="Ориентир ВК-1, варианты гильзы и зазоры до ростверков и арматуры">
   <defs><clipPath id="electric-plan-bounds"><rect x="${t - r}" y="${n - r}" width="${2 * r}" height="${2 * r}"/></clipPath></defs>
   <g transform="scale(1,-1)" clip-path="url(#electric-plan-bounds)">
   ${a.map(([e, t, n, r]) => `<rect x="${e}" y="${t}" width="${n - e}" height="${r - t}" fill="var(--drawing-plinth)"/>`).join("")}
   <polygon points="${e.room_outline_mm.map((e) => e.join(",")).join(" ")}" fill="none" stroke="var(--drawing-room-outline)" stroke-width="2"/>
   ${e.local_rods.map((e) => `<polyline points="${e.points_mm.map((e) => e.slice(0, 2).join(",")).join(" ")}" fill="none"
    stroke="${s.has(e.id) ? "var(--drawing-rod-conflict)" : "var(--drawing-room-rod)"}" stroke-width="${e.diameter_mm}" opacity=".52"/>`).join("")}
   ${e.clear_centres_mm.map(([e, t]) => `<circle cx="${e}" cy="${t}" r="1.8" fill="var(--drawing-free-centre)"/>`).join("")}
   ${o(e.original.centre_mm, "var(--drawing-site-source)")}${Object.entries(e.choices).map(([e, t]) => o(t.centre_mm, e === "nearest" ? "var(--drawing-site-variant)" : "var(--drawing-bearing-slab)")).join("")}
   </g></svg>`;
}
function Yl() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.electric_fit, t = (e) => e.map((e) => U(e)).join(" / "), n = e.areas_volumes, r = {
			nearest: "Ближайшая",
			widest: "С наибольшим зазором"
		};
		K("ВК-1 / АР-3 / ФМ 1", "Резерв Ø50 в гараже", `
   <p>На ВК-1 ось смещена на 225 мм от осей 3 и Г в сторону гаража. В точке ${t(e.original.centre_mm)} мм от 1/А круг касается двух ростверков и пересекает ${e.original.conflicts.length} стержня.</p>
   <div class="section-grid"><div>${Jl(e)}
    <div class="legend"><span><i class="legend-site-source"></i>Ориентир</span><span><i class="legend-site-variant"></i>Ближайшая</span><span><i class="legend-bearing-slab"></i>С запасом</span></div>
    </div><div><p>Проверено ${U(e.tested_count)} точек в пределах ±${e.half_width_mm} мм с шагом ${e.step_mm} мм. В ${e.clear_centres_mm.length} точках выдержано от ${e.comparison_gap_mm} мм до элементов модели и границы гаража.</p>
    <div class="table-wrap"><table id="electric-fit-table"><thead><tr><th>Примерка</th><th>Центр X / Y, мм</th><th>Сдвиг, мм</th><th>До ростверка, мм</th><th>Мин. до стали, мм</th></tr></thead><tbody>
    ${Object.entries(e.choices).map(([e, n]) => `<tr><th><button data-electric-fit-view="${e}">${r[e]} · 3D</button></th>
    <td>${t(n.centre_mm)}</td><td>${U(n.shift_mm, 2)}</td><td>${U(n.gaps_mm.plinth, 2)}</td><td>${U(Math.min(n.gaps_mm.rebar, n.gaps_mm.stock_6000, n.gaps_mm.stock_12000), 2)}</td></tr>`).join("")}
    </tbody></table></div>
    <p>Включены базовые стержни и планы нахлёстов для 6 и 12 м. На один резерв приходится ${U(n.slab_volume_m3, 9)} м³ выреза В25, ${U(n.blinding_volume_m3, 9)} м³ В10 и по ${U(n.footprint_m2, 9)} м² в каждом полотнище.</p>
   </div></div>
   <p>На листе есть наружный Ø50. Кабельная трасса, стенка и полная длина гильзы, герметизация и проход через чистовой пол остаются открытыми.</p>
   <div class="buttons-row">${G("embeds", 1, "ВК-1 · гильза")}${G("house_1", 4, "АР-3 · гараж")}${G("house_2", 8, "КЖ-3 · слои")}</div>`);
	});
}
function Xl(e) {
	let t = I.foundation.electric_fit, n = t.choices[e];
	if (n) return Nl = {
		reserve: !0,
		electricChoice: e,
		sewerShift: N.sewerPlacement === "coordinated" ? "bypass" : null
	}, B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let e = q, [r, i] = n.centre_mm, [a, o] = t.original.centre_mm, [s, c] = t.slab_span_mm;
		for (let t of e.layers.values()) t.visible = [
			"slab",
			"beams",
			"blinding"
		].includes(t.id);
		for (let t of [
			"slab",
			"beams",
			"blinding"
		]) e.layers.get(t).opacity = t === "beams" ? .38 : .19;
		let l = e.addLayer("electricFitReference", [
			.72,
			.29,
			.13
		], { opacity: .6 }), u = e.addLayer("electricFitSteel", [
			.33,
			.38,
			.43
		], { showEdges: !1 }), d = e.addLayer("electricFitOpening", [
			.1,
			.54,
			.32
		], {
			showEdges: !0,
			opacity: .66
		}), f = new Set(t.original.conflicts.map((e) => e.rod_id));
		e.tube(l, [
			a,
			o,
			s
		], [
			a,
			o,
			c
		], t.diameter_mm / 2, 24), e.tube(d, [
			r,
			i,
			s
		], [
			r,
			i,
			c
		], t.diameter_mm / 2, 32), e.ring(d, r, i, c + 5, t.diameter_mm / 2);
		for (let n of t.local_rods) e.rod(f.has(n.id) ? l : u, n.points_mm, n.diameter_mm / 2);
		for (let t of [
			l,
			u,
			d
		]) e.commitLayer(t);
		Y.electricFitReference = ["Ориентир ВК-1 и затронутая сталь", l.color], Y.electricFitSteel = ["Стержни базовой раскладки у резерва", u.color], Y.electricFitOpening = ["Габарит пробного выреза Ø50", d.color];
		let p = Math.min(n.gaps_mm.rebar, n.gaps_mm.stock_6000, n.gaps_mm.stock_12000);
		P(e, "foundation-bore:electric", {
			title: "Вырез Ø50 · гараж № 11",
			facts: t.original.location_fact_ids,
			note: `Зелёный габарит выреза с центром ${U(r)} / ${U(i)} мм от 1/А. До проверенной стали от ${U(p, 2)} мм. Длина и отметки стальной гильзы открыты.`,
			sheets: [
				["embeds", 1],
				["house_1", 4],
				["house_2", 8]
			],
			status: "user_design_scenario"
		}), F(e), Gc("foundation-bore:electric"), e.target = [
			(r + a) / 2,
			(i + o) / 2,
			(s + c) / 2
		], e.span = 1300 * e.fitAspect(), e.yaw = -.4, e.pitch = .65, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "Гараж · резерв Ø50", B("scene-status").textContent = "Примерка выреза", B("scene-notice").textContent = `Зазор до проверенной стали от ${U(p, 2)} мм. Оранжевым показан ориентир ВК-1 и затронутая им сталь.`, B("foundation-study").insertAdjacentHTML("beforeend", "<button data-foundation-electric>Сравнить положения Ø50</button>"), Q(), e.request();
	});
}
var Zl = {
	nearest: "Ближайшая свободная точка",
	widest: "Наибольший зазор на проверенной сетке"
};
function Ql(e, t) {
	let [n, r] = t.reference_mm, i = e.half_width_mm, a = i + 100, o = e.diameter_mm / 2, s = I.foundation.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)).filter(([e, t, i, o]) => e < n + a && i > n - a && t < r + a && o > r - a), c = ([e, t], n, r) => `<circle cx="${e}" cy="${t}" r="${n}" fill="${r}"/>`, l = Object.entries(t.choices);
	return `<svg class="plan-svg" viewBox="${n - a} ${-r - a} ${2 * a} ${2 * a}" role="img" aria-label="Проверенные положения гильзы В1-1 в плане">
   <g transform="scale(1,-1)">
   ${s.map(([e, t, n, r]) => `<rect x="${e}" y="${t}" width="${n - e}" height="${r - t}" fill="var(--drawing-plinth)"/>`).join("")}
   <rect x="${n - i}" y="${r - i}" width="${2 * i}" height="${2 * i}" fill="none" stroke="var(--drawing-site-window)" stroke-dasharray="12 8" stroke-width="2"/>
   <polygon points="${e.boiler_outline_mm.map((e) => e.join(",")).join(" ")}" fill="none" stroke="var(--drawing-room-outline)" stroke-width="2"/>
   ${t.local_rods.map((e) => `<polyline points="${e.points_mm.map((e) => e.slice(0, 2).join(",")).join(" ")}" fill="none" stroke="var(--drawing-site-rod)" stroke-width="${e.diameter_mm}" opacity=".5"/>`).join("")}
   ${t.clear_centres_mm.map((e) => c(e, 1.9, "var(--drawing-free-centre)")).join("")}
   <circle cx="${n}" cy="${r}" r="${o}" stroke="var(--drawing-site-source)" fill="none" stroke-width="4"/>
   ${l.map(([e, { centre_mm: [t, n] }]) => `<circle cx="${t}" cy="${n}" r="${o}" stroke="${e === "nearest" ? "var(--drawing-bearing-slab)" : "var(--drawing-site-variant)"}" fill="none" stroke-width="5"/>`).join("")}
   </g></svg>`;
}
function $l(e) {
	return z(["foundation", "facts"], () => {
		let t = I.foundation.sleeve_review.water_fit;
		K("ВК-1 / КЖ-2 · ФМ 1", "Примерка сдвига ввода В1-1", `
   <p>Гильза Ø${U(t.diameter_mm)} проверена поперёк плиты на базовой раскладке арматуры. Вокруг каждого ориентира проверено ±${U(t.half_width_mm)} мм по X и Y с шагом ${U(t.step_mm)} мм. Круг остаётся в пределах котельной и плиты, с зазором до арматуры, ростверков, шахт и соседних гильз.</p>
   <label>Исходная точка <select id="water-fit-reference">${t.scenarios.map((e) => `<option value="${V(e.reference_id)}">${e.reference_id === "water-at-E" ? "У оси Е · действующий ВК-1" : "У оси Г · исходный ВК-1"}</option>`).join("")}</select></label>
   <div class="section-grid"><div><div id="water-fit-plan"></div>
   <div class="legend"><span><i class="legend-site-source"></i>Ориентир</span><span><i class="legend-bearing-slab"></i>Ближайшая точка</span><span><i class="legend-site-variant"></i>Точка с наибольшим зазором</span></div></div><div id="water-fit-results"></div></div>
   <p>Зазоры относятся к показанной фазе арматуры. Монтажные допуски, нахлёсты, рабочая привязка трассы и узел герметизации остаются открытыми.</p>
   <div class="dialog-links">${I.foundation.water_route_study ? "<button data-foundation-water>Подвод В1 под плитой</button>" : ""}${G("embeds", 1, "Действующий ВК-1", "revision")} ${G("house_2", 7, "КЖ-2")}</div>`);
		let n = B("water-fit-reference");
		n.value = t.scenarios.some((t) => t.reference_id === e) ? e : N.waterCorner ? "water-at-E" : "В1-1";
		let r = () => {
			let e = t.scenarios.find((e) => e.reference_id === n.value);
			B("water-fit-plan").innerHTML = Ql(t, e);
			let r = Object.entries(e.choices).map(([e, t]) => `<tr><th><button data-water-choice="${e}">${Zl[e]} · 3D</button></th><td>${t.centre_mm.map((e) => U(e)).join(" / ")}</td><td>${U(t.shift_mm, 2)}</td><td>${U(t.gaps_mm.rebar, 2)}</td><td>${U(t.gaps_mm.plinth, 2)}</td><td>${U(t.minimum_gap_mm, 2)}</td></tr>`).join("");
			B("water-fit-results").innerHTML = `<p>${U(e.clear_count)} из ${U(e.tested_centres)} проверенных точек имеют положительный зазор. Зелёные точки показывают проверенные центры.</p>` + (r ? `<div class="table-wrap"><table id="water-fit-table"><thead><tr><th>Примерка</th><th>X / Y от 1/А, мм</th><th>Сдвиг, мм</th><th>До стали, мм</th><th>До ростверка, мм</th><th>Наименьший зазор, мм</th></tr></thead><tbody>${r}</tbody></table></div>` : ""), B("water-fit-results").querySelectorAll("[data-water-choice]").forEach((n) => n.onclick = () => ru(t, e, e.choices[n.dataset.waterChoice]));
		};
		n.onchange = r, r();
	});
}
function eu(e) {
	let [t] = e.centre_mm, n = e.slab_entry_mm[0], r = t + 350, i = n - 250, [a, o] = e.sleeve_span_mm, s = e.sleeve_outer_mm / 2, c = e.bed_bottom_mm, l = e.points_mm[0][2], u = r - n, d = (e, t, n, r, i, a = 1) => `<rect x="${e}" y="${-r}" width="${t - e}" height="${r - n}" fill="${i}" opacity="${a}"/>`, [f, p] = e.slab_span_mm, m = e.gravel_boundary_mm, h = [
		[
			c,
			m,
			"var(--drawing-bed-base)"
		],
		[
			m,
			a,
			"var(--drawing-bed-sand)"
		],
		[
			a,
			f,
			"var(--drawing-bed-fill)"
		],
		[
			f,
			p,
			"var(--drawing-bed-slab)"
		]
	];
	return `<svg class="plan-svg water-route-section" id="water-route-section" viewBox="${i} -180 ${u + 275} ${-l + 270}" role="img" aria-label="Разрез подвода воды у оси Е от западной грани Фм 1 до вертикали">
   ${h.map(([e, i, a], o) => o < 2 ? d(n, r, e, i, a, .72) : d(n, t - s, e, i, a) + d(t + s, r, e, i, a)).join("")}
   ${d(t - s, t + s, a, o, "var(--drawing-bed-cut)", .48)}
   <polyline points="${[[
		i,
		e.centre_mm[1],
		l
	], ...e.points_mm.slice(e.bend.first_index)].map((e) => [e[0], -e[2]].join(",")).join(" ")}"
     fill="none" stroke="var(--drawing-pipe-section)" stroke-width="${e.pipe_diameter_mm}" stroke-linejoin="round"/>
   <line x1="${n}" x2="${r}" y1="${-c}" y2="${-c}" stroke="var(--drawing-bed-soil)" stroke-width="3"/>
   <line x1="${t}" x2="${t}" y1="${-c}" y2="${-c + e.bedding_to_tangent_mm}" stroke="var(--drawing-pipe-offset)" stroke-width="5"/>
   <text x="${n + 22}" y="${-c - 34}" fill="var(--drawing-bed-note)" font-size="57">Низ основания ${U(c / 1e3, 3)} м</text>
   <text x="${i + 18}" y="${-l - 54}" fill="var(--drawing-pipe-note)" font-size="57">Ось ${U(l / 1e3, 3)} м</text>
   <text x="${t + 36}" y="${-c + 72}" fill="var(--drawing-pipe-offset)" font-size="57">${U(e.bedding_to_tangent_mm)} мм</text>
   <text x="${t + 45}" y="105" fill="var(--drawing-pipe-note)" font-size="57">Ø${e.pipe_diameter_mm}</text>
  </svg>`;
}
function tu() {
	return z([
		"foundation",
		"experience",
		"facts"
	], () => {
		let e = I.foundation.water_route_study, t = I.experience.service_takeoff.linked_water_intake;
		if (!e || !t) return;
		let n = (e) => e.map((e) => U(e)).join(" / "), r = e.length_mm, i = t.cold_connectivity.fixture_count - t.cold_connectivity.disconnected_fixture_ids.length;
		K("ВК-1 / КЖ-2 / КЖ-3", "Подвод В1 под плитой", `
   <p>Центр гильзы смещён с ${n(e.reference_mm)} на ${n(e.centre_mm)} мм от 1/А. До проверенной арматуры ${U(e.mount_gaps_mm.rebar, 2)} мм, до ростверка ${U(e.mount_gaps_mm.plinth)} мм.</p>
   <div class="section-grid"><div>${eu(e)}</div><div>
   <p>В примерке ось трубы проходит на отметке ${U(e.points_mm[0][2] / 1e3, 3)} м и поднимается через дугу R${e.bend.radius_mm}. Переход на вертикаль на ${U(e.bedding_to_tangent_mm)} мм ниже основания.</p>
   <div class="table-wrap"><table id="water-route-diameters"><thead><tr><th>Размер из чертежа, мм</th><th>Радиальный зазор в гильзе, мм</th><th>Просвет над прямой трубой, мм</th></tr></thead><tbody>
   ${e.diameters.map((e) => `<tr><th>${W(e.fact_id, (e.diameter_mm === 65 ? "Размер " : "Ø") + e.diameter_mm)}</th><td>${U(e.radial_gap_mm, 2)}</td><td>${U(e.horizontal_bed_gap_mm, 2)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Ø32 в текущей примерке · ${U(r.exterior / 1e3, 3)} м снаружи, ${U(r.under_slab / 1e3, 3)} м под плитой и ${U(r.vertical / 1e3, 3)} м по вертикали. Ø25 до тройника · ${U(t.indoor_length_mm / 1e3, 3)} м. ХВС связана с ${i} приборами${t.cold_connectivity.heater_connected ? " и водонагревателем" : ""}.</p></div></div>
   <p>Положение источника, глубина, радиус и диаметры для рабочей схемы остаются открытыми.</p>
   <div class="buttons-row"><button data-water-route-view="section">У гильзы · 3D</button><button data-water-route-view="network">Вся сеть</button>
   ${G("embeds", 1, "ВК-1", "revision")}${G("house_2", 7, "КЖ-2 · узел")}${G("house_2", 8, "КЖ-3 · слои")}</div>`);
	});
}
function nu(e) {
	B("source-dialog").close(), N.selectedServices && Pc(!1), Lc("coordinated-E");
	let t = e === "section";
	return Nl = t ? {
		reserve: !1,
		sewerShift: N.sewerPlacement === "coordinated" ? "bypass" : null
	} : null, $(L ? "foundation" : "model", t ? "foundation" : "services3d", () => {
		if (!t) return;
		let e = q, n = I.foundation.water_route_study, [r, i] = n.centre_mm;
		for (let t of e.layers.values()) t.visible = [
			"slab",
			"beams",
			"gravel20",
			"gravel5",
			"blinding",
			"water3d",
			"sleeves3d"
		].includes(t.id);
		for (let t of [
			"slab",
			"beams",
			"blinding"
		]) e.layers.get(t).opacity = .18;
		for (let t of ["gravel20", "gravel5"]) e.layers.get(t).opacity = .1;
		e.target = [
			r - 300,
			i,
			-900
		], e.span = 2750 * e.fitAspect(), e.yaw = -.22, e.pitch = .42, e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "В1-1 · подвод под Фм 1", B("scene-status").textContent = "Пробная трасса В1", B("scene-notice").textContent = `Ø${n.pipe_diameter_mm} в гильзе Ø${n.sleeve_outer_mm}, пробная дуга R${n.bend.radius_mm}.`, B("foundation-study").insertAdjacentHTML("beforeend", "<button data-foundation-water>Подвод В1 под плитой</button>"), Q(), e.request();
	});
}
function ru(e, t, n) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let r = q, [i, a] = n.centre_mm, [o, s] = t.reference_mm, [c, l] = e.slab_elevations_mm, u = e.diameter_mm / 2;
		for (let e of r.layers.values()) e.visible = ["slab", "beams"].includes(e.id);
		r.layers.get("slab").opacity = .24, r.layers.get("beams").opacity = .48;
		let d = r.addLayer("waterFitOrigin", [
			.68,
			.33,
			.16
		], { showEdges: !0 }), f = r.addLayer("waterFit", [
			.11,
			.46,
			.34
		], { showEdges: !0 }), p = r.addLayer("waterFitSteel", [
			.38,
			.4,
			.43
		], { showEdges: !1 });
		Y.waterFitOrigin = ["Ориентир ВК-1", d.color], Y.waterFit = ["Примерка В1-1", f.color], Y.waterFitSteel = ["Арматура у ввода", p.color], r.tube(f, [
			i,
			a,
			c
		], [
			i,
			a,
			l
		], u, 24, "water-fit"), r.ring(f, i, a, l, u), r.ring(d, o, s, l, u);
		for (let e of t.local_rods) r.rod(p, e.points_mm, e.diameter_mm / 2);
		P(r, "water-fit", {
			title: "В1-1 · геометрическая примерка",
			note: `Наименьший зазор ${U(n.minimum_gap_mm, 2)} мм. Координаты от 1/А (${U(i)}, ${U(a)}) мм.`,
			facts: e.source_fact_ids,
			sheets: [["embeds", 1], ["house_2", 7]]
		});
		for (let e of [
			d,
			f,
			p
		]) r.commitLayer(e);
		F(r), Gc("water-fit"), r.target = [
			(i + o) / 2,
			(a + s) / 2,
			(c + l) / 2
		], r.span = 1500 * r.fitAspect(), r.yaw = -.36, r.pitch = .6, r.pan = [0, 0], Q(), r.request();
	});
}
var iu = {
	nearest: "Ближайший сдвиг",
	compatible: "С учётом нахлёстов"
};
function au() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.passage_coordination, t = e.trials.filter((e) => e.choices.compatible);
		K("ФМ 1 / ВК-1", "Примерка положений канализационных гильз", `
   <p>Проверены сдвиги до ${e.half_width_mm} мм в каждом направлении с шагом ${e.step_mm} мм. Отступ ${e.comparison_margin_mm} мм принят для сравнения с границами помещений, стенами, ростверками и неполевой арматурой. Гильза Ø200 шире чистого просвета ${e.mesh_opening_mm} мм между рядами Ø12.</p>
   <div class="table-wrap"><table id="passage-coordination"><thead><tr><th>Гильза и помещение</th><th>ВК-1 · X / Y, мм</th><th>Примерка · X / Y, мм</th><th>Сдвиг, мм</th><th>Пересечения с арматурой</th><th>До нахлёстов 6 / 12 м, мм</th><th>Вид</th></tr></thead><tbody>
   ${e.trials.map((e) => {
			let t = e.choices.compatible;
			return `<tr data-coordinated-sleeve="${V(e.id)}"><th>${V(e.id)}<small class="block-note">${V(e.room_name)}</small></th><td>${e.original_mm.map((e) => U(e)).join(" / ")}</td><td>${t ? t.centre_mm.map((e) => U(e)).join(" / ") : "Уточняется"}</td><td>${t ? U(t.shift_mm, 2) : "—"}</td><td>${t ? `${e.original_conflicts} → ${t.field_rod_ids.length}` : e.original_conflicts}</td><td>${t ? t.cuts.map((e) => U(e.nearest_lap_gap_mm, 2)).join(" / ") : "—"}</td><td>${t ? `<button data-coordinated-site="${V(e.id)}" data-coordinated-choice="compatible">Открыть</button>` : ""}</td></tr>`;
		}).join("")}</tbody></table></div>
   <p>В сборке пяти гильз число пересечений меняется с ${e.baseline_conflicts} до ${t.reduce((e, t) => e + t.choices.compatible.field_rod_ids.length, 0)}. Дополнительные пересечения с неполевыми стержнями устранены в пределах пробы. Проходки, схемы армирования у отверстий и уклоны подводок требуют увязки.</p>
   <div class="buttons-row"><button data-passage-bypass>Обход стержней</button><button data-coordinated-bores>Все сдвиги · вырезы через слои</button>${G("embeds", 1, "ВК-1", "revision")}${G("house_2", 7, "КЖ-2")}</div>`);
	});
}
function ou(e, t) {
	return B("source-dialog").close(), Nl = null, $(L ? "foundation" : "model", "foundation", () => {
		let n = q, r = I.foundation.passage_coordination, i = r.trials.find((t) => t.id === e), a = i.choices[t];
		for (let e of n.layers.values()) e.visible = ["slab", "beams"].includes(e.id);
		n.layers.get("slab").opacity = .14, n.layers.get("beams").opacity = .2;
		let o = X(n, "passageTrialOrigin"), s = X(n, "passageTrialSleeve"), c = X(n, "passageTrialField"), l = X(n, "passageTrialClash"), u = X(n, "passageTrialLap"), [d, f] = a.centre_mm, [p, m] = i.original_mm, h = i.diameter_mm / 2, g = r.slab_z_mm[1];
		n.ring(o, p, m, g, h), n.ring(s, d, f, g, h), n.line(s, [
			p,
			m,
			g
		], [
			d,
			f,
			g
		]);
		for (let e of i.local_segments) {
			let t = a.field_rod_ids.includes(e.id) ? l : c;
			n.polyline(t, e.segment_mm.map((e) => [...e, g + 2]), !1);
		}
		for (let e of a.cuts) e.nearest_lap && e.nearest_lap_gap_mm < 180 && n.polyline(u, e.nearest_lap.segment_mm.map((e) => [...e, g + 8]), !1);
		for (let e of [
			o,
			s,
			c,
			l,
			u
		]) n.commitLayer(e);
		n.labels = [], n.homeView = {
			target: [
				(p + d) / 2,
				(m + f) / 2,
				-525
			],
			yaw: 0,
			pitch: .04,
			span: 1240
		}, n.home(), B("scene-title").textContent = e + " · " + i.room_name, B("scene-status").textContent = iu[t], B("scene-notice").textContent = "Арматура показана в проекции. Красным выделены четыре полевых стержня в габарите гильзы.", B("experience-tools").innerHTML = "", B("foundation-study").insertAdjacentHTML("beforeend", `<p id="passage-local-gap" class="full-row">До нахлёстов 6 и 12 м ${a.cuts.map((e) => U(e.nearest_lap_gap_mm, 2)).join(" / ")} мм.</p>

   <button data-passage-bypass-site="${V(e)}" data-passage-bypass-position="1">Обход стержней</button>
   <button data-coordinated-site="${V(e)}" data-coordinated-choice="${t === "compatible" ? "nearest" : "compatible"}">${iu[t === "compatible" ? "nearest" : "compatible"]}</button>`), B("inspector").innerHTML = `<h3>${V(e)} · ${iu[t]}</h3><p>X = ${U(d)} мм, Y = ${U(f)} мм. Сдвиг ${U(a.shift_mm, 2)} мм. Зелёный круг — текущая проба, коричневый — ориентир ВК-1.</p>
   <p>До ближайших нахлёстов 6 и 12 м ${a.cuts.map((e) => U(e.nearest_lap_gap_mm, 2)).join(" / ")} мм.</p>${G("embeds", 1, "ВК-1", "revision")}`, F(n), Q(), n.request();
	});
}
function su(e) {
	if (!e) return "—";
	if (e.preserves_existing_lap_and_limit) return "Помещается";
	let t = [];
	return e.excess_over_limit_mm > 0 && t.push(`длиннее на ${U(e.excess_over_limit_mm, 2)} мм`), e.lap_overlap_if_bent_mm?.length && t.push("загиб в нахлёсте"), e.adjacent_steel_overlap && t.push("пересечение со сталью"), e.adjacent_steel_near_contact && t.push("возможное касание стали"), t.length ? t.join(", ") : "Обход выходит за конец детали";
}
function cu() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.passage_bypass, t = e.sites.filter((e) => e.adjustment_mm > 0), n = e.all_five_variants.some((e) => e.water_id === (N.waterCorner ? "water-at-E" : "В1-1") && e.available);
		K("ФМ 1 / К1", "Обход стержней вокруг гильз К1", `
   <p>Сравнительная схема до переноса прочистки К1-4. Для ${e.routed_bars} из ${e.expected_bars} осей Ø12 построен обход с просветом ${e.trial_clearance_mm} мм до гильзы. Для загибов принят осевой радиус ${e.radius_mm} мм.</p>
   ${t.length ? `<div class="table-wrap"><table id="passage-bypass-shifts"><thead><tr><th>Гильза</th><th>До увязки · X / Y, мм</th><th>С обходом · X / Y, мм</th><th>Сдвиг, мм</th><th>До нахлёстов 6 / 12 м, мм</th></tr></thead><tbody>
    ${t.map((e) => `<tr data-bypass-shift="${V(e.id)}"><th>${V(e.id)}</th><td>${e.prior.centre_mm.map((e) => U(e)).join(" / ")}</td><td>${e.centre_mm.map((e) => U(e)).join(" / ")}</td>
    <td>${U(e.adjustment_mm, 2)}</td><td>${e.placement.cuts.map((e) => U(e.nearest_lap_gap_mm, 2)).join(" / ")}</td></tr>`).join("")}</tbody></table></div>
    <p>Для перенесённых позиций контрольный зазор до соседних деталей ${e.local_rebar_gap_mm} мм. Высоты перекрёстных рядов сетки сохранены.</p>` : ""}
   <div class="table-wrap"><table id="passage-bypass"><thead><tr><th>Гильза</th><th>Стержень</th><th>Добавка, мм</th><th>Деталь до 6 м</th><th>Деталь до 12 м</th><th>Сетка</th></tr></thead><tbody>
   ${e.sites.map((e) => e.bars.map((t) => `<tr data-bypass-bar="${V(t.id)}"><th>${V(e.id)}</th><td>Поз. ${t.position} · ${t.axis}<small class="block-note">${V(t.id)}</small></td>
    <td>${t.trial ? U(t.trial.length_addition_mm, 2) : t.best_rejected ? `Мешает поз. ${t.best_rejected.obstacle.position} · ${V(t.best_rejected.obstacle_id)}` : "Требуется обход"}</td>
    ${[0, 1].map((e) => `<td>${su(t.cut_checks?.[e])}</td>`).join("")}
    <td><button data-passage-bypass-site="${V(e.id)}" data-passage-bypass-position="${t.position}">${t.position === 1 ? "Нижняя" : "Верхняя"}</button></td></tr>`).join("")).join("")}</tbody></table></div>
   <p>Добавка к непрерывным осям ${U(e.length_delta_m[1] + e.length_delta_m[2], 3)} м, или ${U(e.mass_delta_kg, 3)} кг. При сохранении существующего положения стыков подходят ${e.compatible_piece_counts[6e3] || 0} деталей до 6 м и ${e.compatible_piece_counts[12e3] || 0} до 12 м. Рабочий узел и раскрой требуют согласования.</p>
   <div class="buttons-row"><button data-foundation-sewer>Трасса К1 под плитой</button><button data-passage-splice-refit>Перенос нахлёстов у К1</button><button data-passage-coordination>Положения до увязки</button>
   ${n ? "<button data-coordinated-bores=\"bypass\">Вырезы с учётом обходов</button>" : ""}
   ${G("embeds", 1, "ВК-1", "revision")}${G("house_2", 7, "КЖ-2")}</div>`);
	});
}
function lu(e, t = !1) {
	return z(["foundation", "facts"], () => {
		let n = I.foundation.passage_splice_refit, r = I.foundation.splice_study.preferred_stock_length_mm;
		e ??= r;
		let i = t ? n.previous : n, a = i.scenarios.find((t) => t.limit_mm === e), o = (e) => ({
			"water-at-E": "В1 у Е",
			electric: "Кабельный резерв"
		})[e] || e, s = (e) => e.map((e) => e.map((e) => U(e)).join("…")).join(", ") || "—";
		K("ФМ 1 / КЖ-2", "Перенос нахлёстов у гильз К1", `
   <div class="buttons-row"><button data-passage-splice-refit="${e}" aria-pressed="${!t}">Выбранные трассы</button>
   <button data-passage-splice-refit="${e}" data-refit-previous aria-pressed="${t}">До переноса К1-4</button></div>
   ${t ? "<p>В исходной примерке проверены оба ориентира единственного ввода В1.</p>" : ""}
   <p id="passage-refit-centres">${i.sleeves.map((e) => V(o(e.id)) + " · " + e.centre_mm.map((e) => U(e)).join(" / ")).join(" · ")} мм от осей 1 / А.</p>
   <p>Стыки длиной ${W("foundation.Фм1.lap_length", U(i.rules.lap_mm) + " мм")} разведены по соседним рядам на ${W("foundation.Фм1.lap_min_stagger", U(i.rules.stagger_mm) + " мм")} между торцами. В раскрое принят нулевой припуск на рез.</p>
   <div class="table-wrap"><table id="passage-refit-summary"><thead><tr><th>Предел детали</th><th>Обходы в раскрое</th><th>Новых стыков</th><th>Добавка стали, м</th><th>Заготовок на две сетки</th><th>Остаток, м</th></tr></thead><tbody>
   ${i.scenarios.map((e) => `<tr data-refit-limit="${e.limit_mm}"><th><button data-passage-splice-refit="${e.limit_mm}" ${t ? "data-refit-previous" : ""} aria-pressed="${e === a}">${e.limit_mm / 1e3} м · ${e.limit_mm === r ? "основной (предварительно)" : "альтернатива"}</button></th>
    <td>${e.fitted_bars} из ${e.expected_bars}</td><td>${e.additional_laps}</td><td>${U(e.net_addition_m, 3)}</td><td>${e.pooled_stock.count}</td><td>${U(e.pooled_stock.offcut_m, 3)}</td></tr>`).join("")}</tbody></table></div>
   <h3>Детали до ${a.limit_mm / 1e3} м</h3>
   <div class="table-wrap"><table id="passage-refit-rows"><thead><tr><th>Гильза и стержень</th><th>Нахлёсты до, мм</th><th>Нахлёсты после, мм</th><th>Длина детали с обходом, мм</th><th>Вид</th></tr></thead><tbody>
   ${a.affected_rows.map((e) => `<tr data-refit-bar="${V(e.id)}"><th>${V(e.site_id)} · поз. ${e.position} · ${e.axis}<small class="block-note">${V(e.id)}</small></th>
    <td>${s(e.baseline_laps_mm)}</td><td>${s(e.laps_mm)}</td><td>${U(e.cut_lengths_mm[e.bent_piece_index], 3)}</td>
    <td><button data-refit-view="${V(e.id)}" data-refit-stock="${a.limit_mm}" ${t ? "data-refit-previous" : ""}>Открыть</button></td></tr>`).join("")}</tbody></table></div>
   ${a.straight_adjustments.map((e) => `<p data-refit-straight="${V(e.row_id)}">Поз. ${e.position} · ${V(e.site_ids.join(", "))} · ${V(e.row_id)}, деталь ${e.piece_index + 1}. Ось ${e.axis === "Y" ? "X" : "Y"} = ${U(e.after_mm[0])} мм (прежде ${U(e.before_mm[0])}). До гильзы ${U(e.after_clearance_mm)} мм.</p>`).join("")}
   <p>Добавка считается от раскроя с тем же пределом длины и включает загибы. Рабочие стыки, анкеровка и поставочные длины требуют согласования.</p>
   <div class="buttons-row"><button data-passage-bypass>Обходы К1</button>${G("house_2", 7, "КЖ-2 · деталь нахлёста")}</div>`);
	});
}
function uu(e, t, n = !1) {
	return B("source-dialog").close(), Nl = null, $(L ? "foundation" : "model", "foundation", () => {
		let r = q, i = I.foundation, a = n ? i.passage_splice_refit.previous : i.passage_splice_refit, o = a.scenarios.find((t) => t.limit_mm === e), s = o.affected_rows.find((e) => e.id === t), c = a.sleeves.find((e) => e.id === s.site_id), [l, u] = c.centre_mm, d = s.route.points_mm[0][2], f = (e, t, n = d) => s.axis === "X" ? [
			t,
			e,
			n
		] : [
			e,
			t,
			n
		];
		for (let e of r.layers.values()) e.visible = e.id === "slab";
		r.layers.get("slab").opacity = .1;
		let p = X(r, "passageRefitPieces"), m = X(r, "passageRefitBend"), h = X(r, "passageRefitPrior"), g = X(r, "passageRefitLap"), _ = X(r, "passageRefitSleeve"), v = i.passage_splice_refit.rules.diameter_mm / 2;
		for (let [e, [t, n, i]] of s.pieces_mm.entries()) if (e === s.bent_piece_index) {
			let e = s.route.points_mm;
			r.rod(m, [
				f(t, n),
				...e,
				f(t, i)
			], v);
		} else r.tube(p, f(t, n), f(t, i), v, 8);
		let y = i.mesh_seat_study.cases.find((e) => e.id === "steel_face").axes_mm;
		for (let e of o.straight_adjustments.filter((e) => e.position === s.position && e.site_ids.includes(c.id))) {
			let [t, n, i] = e.after_mm, a = y[(e.position === 1 ? "lower_" : "upper_") + e.axis.toLowerCase()], o = (n) => e.axis === "X" ? [
				n,
				t,
				a
			] : [
				t,
				n,
				a
			];
			r.tube(p, o(n), o(i), v, 8);
		}
		let b = s.pieces_mm[0][0];
		for (let [e, t] of s.baseline_laps_mm) r.polyline(h, [f(b - 28, e, d + 8), f(b - 28, t, d + 8)], !1);
		for (let [e, t] of s.laps_mm) r.polyline(g, [f(b + 28, e, d + 8), f(b + 28, t, d + 8)], !1);
		r.ring(_, l, u, d + 9, c.diameter_mm / 2);
		for (let e of [
			p,
			m,
			h,
			g,
			_
		]) r.commitLayer(e);
		let x = s.pieces_mm[0][1], S = s.pieces_mm.at(-1)[2], C = {
			target: [
				l,
				u,
				d + 9
			],
			span: 2560,
			yaw: 0,
			pitch: .08
		}, w = {
			...C,
			target: f(b, (x + S) / 2, d + 9),
			span: (S - x) * 1.14
		};
		r.labels = [], r.homeView = C, r.home(), B("scene-title").textContent = `${s.site_id} · стыки стержня ${s.id}`, B("scene-status").textContent = `Детали до ${e / 1e3} м · поз. ${s.position}`, B("scene-notice").textContent = "Коричневым отмечены прежние интервалы, жёлтым — нахлёсты после переноса.", B("experience-tools").innerHTML = "", B("foundation-study").insertAdjacentHTML("beforeend", `
   <p class="full-row">Длина детали с обходом ${U(s.cut_lengths_mm[s.bent_piece_index], 3)} мм. Коричневый · прежние стыки, жёлтый · новые.</p>
   <button id="refit-focus">У гильзы</button><button id="refit-full">Весь ряд</button>
   `), B("refit-focus").onclick = () => {
			r.homeView = C, r.home();
		}, B("refit-full").onclick = () => {
			r.homeView = w, r.home();
		}, F(r), Q(), r.request();
	});
}
function du(e) {
	return z(["foundation", "facts"], () => {
		let t = I.foundation.sewer_route_study, n = [t.selected, ...t.variants], r = n.find((t) => t.id === e) || (N.selectedServices ? t.selected : t.variants.at(-1)), i = {
			selected: "Принятый коллектор · пять ветвей под 45°",
			source: "Ориентиры ВК-1",
			coordinated: "Уточнённые гильзы"
		}, a = (e) => e.map((e) => U(e)).join(" / ");
		K("ВК-1 / КЖ-2 И КЖ-3", "Трасса К1 под плитой", `
   <p>Проекция осей Ø${U(t.pipe_diameter_mm)} в пятне Фм 1. Ось коллектора X = ${U(r.collector.downstream_mm[0])} мм, контрольное сечение на Y = ${U(r.collector.downstream_mm[1])} мм. ${r.id === "selected" ? `Кратчайшая ветвь ${U(r.minimum_branch_projection_mm)} мм. Между соседними присоединениями минимум ${U(r.nearest_join_spacing_mm)} мм.` : "К1-5 присоединяется у южной кромки плиты."}</p>
   <div class="table-wrap"><table id="foundation-sewer-summary"><thead><tr><th>Привязка</th><th>В пятне, м</th><th>Вне пятна, м</th><th>Просвет при глубине ${U(t.reference_depth_mm)} мм</th><th>Минимальная глубина оси под основанием, мм</th></tr></thead><tbody>
   ${n.map((e) => `<tr data-sewer-plan="${e.id}"><th><button data-foundation-sewer="${e.id}" aria-pressed="${r === e}">${i[e.id]}</button></th><td>${U(e.plan_inside_m, 3)}</td><td>${U(e.plan_outside_m, 3)}</td>
    <td>${e.reference_clearance_mm < 0 ? `Заход в основание на ${U(-e.reference_clearance_mm, 2)} мм` : `${U(e.reference_clearance_mm, 2)} мм`}</td><td>${U(e.minimum_whole_mm)}</td></tr>`).join("")}</tbody></table></div>
   <h3>${i[r.id]}</h3>
   <div class="table-wrap"><table id="foundation-sewer-runs"><thead><tr><th>Участок</th><th>Откуда · X / Y, мм</th><th>Куда · X / Y, мм</th><th>В пятне, м</th></tr></thead><tbody>
   ${[...r.branches, r.collector].map((e) => `<tr data-sewer-run="${V(e.id)}"><th>${e.id === "collector" ? "Коллектор" : V(e.id)}</th><td>${a(e.upstream_mm)}</td><td>${a(e.downstream_mm)}</td><td>${U(e.inside_footprint_mm / 1e3, 3)}</td></tr>`).join("")}</tbody></table></div>
   <p>Низ основания по КЖ-3 на ${U(t.base_bottom_mm / 1e3, 3)} м. Для проверки прямых участков применён уклон ${W("service.legacy_outlet.slope", U(t.slope * 100) + " % по узлу КЖ-2")}. Отметки лотка и низа гильз, габариты отводов и трасса до септика остаются открытыми.</p>
   <div class="buttons-row"><button data-sewer-profile="${r.id}" data-sewer-depth="${t.reference_depth_mm}">Глубина ${U(t.reference_depth_mm)} мм · 3D</button>
   <button data-sewer-profile="${r.id}" data-sewer-depth="${r.profile_depth_mm}">Просвет от ${r.target_bedding_clearance_mm ?? t.profile_clearance_mm} мм · 3D</button>
   ${r.id === "coordinated" ? "<button data-show-coordinated-services>Вся сеть с уточнёнными гильзами</button>" : ""}

   ${G("embeds", 1, "ВК-1", "revision")}${G("house_2", 7, "КЖ-2 · выпуск")}${G("house_2", 8, "КЖ-3 · слои")}</div>`);
	});
}
function fu(e, t) {
	return N.selectedServices && Pc(!1), B("source-dialog").close(), Nl = e === "selected" ? {
		reserve: !0,
		sewerShift: "selected",
		electricChoice: "nearest"
	} : {
		reserve: !1,
		sewerShift: e === "source" ? null : "bypass"
	}, e === "selected" && Lc("coordinated-E"), $(L ? "foundation" : "model", "foundation", () => {
		let n = q, r = I.foundation, i = r.sewer_route_study, a = [i.selected, ...i.variants].find((t) => t.id === e), o = [...a.branches, a.collector], s = i.pipe_diameter_mm / 2, c = r.passage_coordination.slab_z_mm[1], l = (e) => -t + i.slope * e;
		for (let e of n.layers.values()) e.visible = e.id === "slab";
		n.layers.get("slab").opacity = .14;
		let u = X(n, "sewerProfileBed", { opacity: .28 }), d = X(n, "sewerProfileAxis"), f = X(n, "sewerProfileRisers"), p = X(n, "sewerProfileGap");
		n.polyline(u, pf.map((e) => [...e, i.base_bottom_mm]), !0);
		for (let e of o) {
			let t = [...e.upstream_mm, l(e.upstream_chainage_mm)], r = [...e.downstream_mm, l(e.downstream_chainage_mm)];
			e.plan_length_mm && n.tube(d, t, r, s, 16), e.id !== "collector" && (n.tube(f, t, [...e.upstream_mm, c], s, 16), n.ring(f, ...e.upstream_mm, c, Number(I.services.find((t) => t.id === e.id).sleeve) / 2));
		}
		let [m, h] = a.limiting_point_mm, g = l(a.limiting_chainage_mm) + s;
		n.line(p, [
			m,
			h,
			i.base_bottom_mm
		], [
			m,
			h,
			g
		]);
		for (let e of [
			u,
			d,
			f,
			p
		]) n.commitLayer(e);
		n.labels = [];
		let _ = {
			target: [
				6300,
				5960,
				-800
			],
			span: 15500,
			yaw: -.14,
			pitch: .52
		}, v = {
			target: [
				m + 600,
				h - 500,
				(g + i.base_bottom_mm) / 2
			],
			span: 3e3,
			yaw: -.48,
			pitch: .82
		};
		n.homeView = _, n.home(), B("scene-title").textContent = "К1 · трасса под плитой", B("scene-status").textContent = `Ось выпуска −${U(t)} мм`;
		let y = i.base_bottom_mm - g, b = y < 0 ? `Заход верха трубы в основание до ${U(-y, 2)} мм.` : `До низа основания минимум ${U(y, 2)} мм.`;
		B("scene-notice").textContent = b, B("experience-tools").innerHTML = "", B("foundation-study").insertAdjacentHTML("beforeend", `<p class="full-row">${b} Ближайший участок · ${V(a.limiting_run_id)}.</p>
   <button id="sewer-profile-close">У ${V(a.limiting_run_id)}</button><button id="sewer-profile-full">Вся трасса</button>
   <button data-foundation-sewer="${e}">Обмер трассы</button>`), B("sewer-profile-close").onclick = () => {
			n.homeView = v, n.home();
		}, B("sewer-profile-full").onclick = () => {
			n.homeView = _, n.home();
		}, F(n), Q(), n.request();
	});
}
function pu(e, t) {
	return B("source-dialog").close(), Nl = null, $(L ? "foundation" : "model", "foundation", () => {
		let n = q, r = I.foundation.passage_bypass, i = r.sites.find((t) => t.id === e), [a, o] = i.centre_mm, s = [a, o], c = i.bars.filter((e) => e.position === t);
		for (let e of n.layers.values()) e.visible = ["slab", "beams"].includes(e.id);
		n.layers.get("slab").opacity = .13, n.layers.get("beams").opacity = .18;
		let l = X(n, "passageBypassSleeve"), u = X(n, "passageBypassRoute"), d = X(n, "passageBypassAxis"), f = X(n, "passageBypassConflict"), p = X(n, "passageBypassObstacle");
		for (let e of c) {
			let t = e.axis === "X" ? 0 : 1, [r, i] = e.original_axis_mm, a = (e.trial?.axis_span_mm || [s[t] - 290, s[t] + 290]).map((e) => {
				let n = [...r];
				return n[t] = Math.max(Math.min(r[t], i[t]), Math.min(Math.max(r[t], i[t]), e)), n;
			});
			if (e.trial) n.polyline(d, a, !1), n.rod(u, e.trial.points_mm, e.diameter_mm / 2);
			else {
				n.rod(f, a, e.diameter_mm / 2);
				let t = e.best_rejected?.obstacle;
				t && n.rod(p, t.points_mm, t.diameter_mm / 2);
			}
		}
		let m = c.map((e) => e.original_axis_mm[0][2]), h = Math.max(...m) + 13;
		if (n.ring(l, a, o, h, i.diameter_mm / 2), i.adjustment_mm) {
			let e = X(n, "passageBypassOrigin"), [t, r] = i.prior.centre_mm;
			n.ring(e, t, r, h, i.diameter_mm / 2), n.line(l, [
				t,
				r,
				h
			], [
				a,
				o,
				h
			]), n.commitLayer(e);
		}
		for (let e of [
			l,
			d,
			u,
			f,
			p
		]) n.commitLayer(e);
		let g = t === 1 ? "Нижняя сетка" : "Верхняя сетка", _ = c.filter((e) => e.trial).length;
		n.labels = [], n.homeView = {
			target: [
				a,
				o,
				h
			],
			yaw: 0,
			pitch: .12,
			span: 1370
		}, n.home(), B("scene-title").textContent = `${e} · обход стержней`, B("scene-status").textContent = g, B("scene-notice").textContent = `Обходы для ${_} из ${c.length} стержней.` + (i.adjustment_mm ? ` Центр сдвинут на ${U(i.adjustment_mm, 2)} мм.` : ""), B("experience-tools").innerHTML = "", B("foundation-study").insertAdjacentHTML("beforeend", `<p class="full-row">Обходы найдены для ${_} из ${c.length} стержней.</p>
   ${i.adjustment_mm ? `<p class="full-row">Бежевый круг · прежний центр. Сдвиг ${U(i.adjustment_mm, 2)} мм.</p>` : ""}

   <button data-passage-bypass-site="${V(e)}" data-passage-bypass-position="${t === 1 ? 2 : 1}">${t === 1 ? "Обходы верхней сетки" : "Обходы нижней сетки"}</button>`), B("inspector").innerHTML = `<h3>${V(e)} · ${g}</h3><p>Координаты центра от 1/А ${U(a)} / ${U(o)} мм. Радиус загиба ${r.radius_mm} мм.</p>
   <ul>${c.map((e) => `<li>${V(e.id)} · ${e.trial ? `+${U(e.trial.length_addition_mm, 2)} мм` : "обход требует доработки"}</li>`).join("")}</ul>`, F(n), Q(), n.request();
	});
}
function mu(e) {
	let t = e === "bypass" ? I.foundation.passage_bypass : I.foundation.passage_coordination, n = N.waterCorner ? "water-at-E" : "В1-1";
	if (t.all_five_variants.find((e) => e.water_id === n)?.available) return Nl = {
		reserve: !1,
		sewerShift: e || "compatible"
	}, B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		for (let e of q.layers.values()) e.visible = [
			"slab",
			"beams",
			"membrane",
			"polyethylene",
			"blinding"
		].includes(e.id);
		q.homeView = {
			target: [
				6600,
				7400,
				-550
			],
			yaw: 0,
			pitch: .06,
			span: 18100
		}, q.home(), B("scene-title").textContent = e === "bypass" ? "Пять гильз К1 · вырезы с учётом обходов" : "Пять гильз К1 · проверочные сдвиги", B("scene-notice").textContent = "Сдвиги показаны вырезами в плите, подготовке и полотнищах.", Q(), q.request();
	});
}
function hu() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.sleeve_review.passage_takeoff, t = [!1, !0].map((t) => Pl(e, t)), n = new Set(t[1].ids), r = e.openings.filter((e) => n.has(e.id)).map(Il), i = (e, t = 6) => e === null ? "—" : U(e, t);
		K("ВК-1 / КЖ-2 И КЖ-3", "Проходки через слои Фм 1", `
   <p>Привязки ВК-1 служат ориентирами. В примерке вертикальные габариты по наружным диаметрам проходят от низа подготовки до верха Фм 1. Ввод воды показан ${N.waterCorner ? "у оси Е" : "у оси Г по исходному ВК-1"}. Положения, высоты, длины и рабочее исполнение проходок уточняются по трассам и арматуре.</p>
   <div class="table-wrap"><table id="foundation-passage-totals"><thead><tr><th>Примерка</th><th>Вырез в каждом полотнище, м²</th><th>Остаток в пятне плиты, м²</th><th>Вырез В25, м³</th><th>Вырез В10, м³</th></tr></thead><tbody>
   ${t.map((e) => `<tr><th>${e.electric_reserve ? "Трубные гильзы и резерв Ø50" : "Трубные гильзы"}</th><td>${i(e.opening_area_m2, 9)}</td><td>${i(e.net_footprint_m2, 9)}</td><td>${i(e.slab_volume_cut_m3, 9)}</td><td>${i(e.blinding_volume_cut_m3, 9)}</td></tr>`).join("")}
   </tbody></table></div>
   <p>Полотнища в таблице — рулонная гидроизоляция и армированный полиэтилен. Основные количества Фм 1 приведены по сплошным телам. Уплотнения, нахлёсты и арматурное обрамление открыты.</p>
   <label class="control"><input id="foundation-passage-reserve" type="checkbox" ${Nl?.reserve ? "checked" : ""}> Добавить резерв предполагаемого ввода кабеля Ø50</label>
   <div class="table-wrap"><table><thead><tr><th>Ориентир ВК-1</th><th>Ø, мм</th><th>От гильзы до края плиты, мм</th><th>До ростверка в плане, мм</th></tr></thead><tbody>
   ${r.map((e) => `<tr><th><button data-passage-focus="${V(e.id)}">${V(e.label)} · 3D</button></th><td>${U(e.diameter_mm)}</td><td>${U(e.edge_gap_mm, 3)}</td><td>${U(e.minimum_plinth_plan_gap_mm, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <h4>Свободное сечение местного узла КЖ-2</h4>
   <p>Просветы рассчитаны при соосной трубе и гильзе со стенкой 4 мм. Для воды сохранены Ø32 по ВК-1, выноска Ø63 и размерная подпись 65 по КЖ-2. Глубина герметизации открыта.</p>
   <div class="table-wrap"><table data-foundation-annuli><thead><tr><th>Узел</th><th>Ø трубы, мм</th><th>Внутренний Ø гильзы, мм</th><th>Радиальный просвет, мм</th><th>Площадь кольца, мм²</th><th>Объём кольца, мл на 1 мм</th></tr></thead><tbody>
   ${e.annuli.map((e) => `<tr><th>${e.detail === "water" ? "Ввод воды" : "Выпуск К1"}</th><td>${W(e.fact_ids[2], U(e.pipe_diameter_mm))}</td><td>${U(e.sleeve_inner_diameter_mm)}</td><td>${U(e.radial_gap_mm)}</td><td>${U(e.clear_section_mm2, 3)}</td><td>${U(e.clear_volume_ml_per_mm, 3)}</td></tr>`).join("")}
   </tbody></table></div>
   <div class="dialog-links"><button data-foundation-electric>Примерка резерва Ø50</button>${G("embeds", 1, "ВК-1", "revision")} ${G("house_2", 7, "КЖ-2")} ${G("house_2", 8, "КЖ-3")}</div>`), B("dialog-body").querySelectorAll("[data-passage-focus]").forEach((t) => t.onclick = () => {
			let n = t.dataset.passageFocus, i = n === "electric" || B("foundation-passage-reserve").checked;
			Pl(e, i).available ? (Nl = {
				...Nl,
				reserve: i
			}, B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
				let [e, t] = r.find((e) => e.id === n).centre_mm;
				for (let e of q.layers.values()) e.visible = [
					"slab",
					"beams",
					"membrane",
					"polyethylene",
					"blinding"
				].includes(e.id);
				q.target = [
					e,
					t,
					-560
				], q.span = 1200 * q.fitAspect(), q.yaw = 0, q.pitch = .02, Gc("foundation-bore:" + n), Q(), q.request();
			})) : wf("Нужна подрезка или объединение кругов.");
		});
	});
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-sleeve-review]");
	t && ql(t.dataset.sleeveReview || void 0), e.target.closest("[data-foundation-electric]") && Yl();
	let n = e.target.closest("[data-electric-fit-view]");
	n && Xl(n.dataset.electricFitView), e.target.closest("[data-foundation-passages]") && hu(), e.target.closest("[data-passage-coordination]") && au(), e.target.closest("[data-passage-bypass]") && cu();
	let r = e.target.closest("[data-passage-splice-refit]");
	r && lu(+r.dataset.passageSpliceRefit || void 0, r.hasAttribute("data-refit-previous"));
	let i = e.target.closest("[data-refit-view]");
	i && uu(+i.dataset.refitStock, i.dataset.refitView, i.hasAttribute("data-refit-previous"));
	let a = e.target.closest("[data-foundation-sewer]");
	a && du(a.dataset.foundationSewer), e.target.closest("[data-foundation-water]") && tu();
	let o = e.target.closest("[data-water-route-view]");
	o && nu(o.dataset.waterRouteView);
	let s = e.target.closest("[data-sewer-profile]");
	s && fu(s.dataset.sewerProfile, +s.dataset.sewerDepth);
	let c = e.target.closest("[data-passage-bypass-site]");
	c && pu(c.dataset.passageBypassSite, +c.dataset.passageBypassPosition);
	let l = e.target.closest("[data-coordinated-site]");
	l && ou(l.dataset.coordinatedSite, l.dataset.coordinatedChoice);
	let u = e.target.closest("[data-coordinated-bores]");
	u && mu(u.dataset.coordinatedBores), e.target.closest("[data-foundation-base]") && Ul();
	let d = e.target.closest("[data-base-layer]");
	d && Wl(d.dataset.baseLayer);
});
function gu(e = !0, t = "К1-1") {
	return z([
		"foundation",
		"services",
		"facts"
	], () => _u(e, t), e ? ff.revisions["embeds:1"].image : ff.images["embeds:1"]);
}
function _u(e, t) {
	let n = I.services.map((t) => Gl(t, e)), i = n.map((e) => `<option value="${e.id}">${V(e.label)}${e.id === "В1-1" ? e.proposal ? " · перенос к Е" : " · ВК-1" : ""}</option>`).join("");
	K("Фундамент / ВК-1", "Размеры закладных", `<div class="service-measure-inputs">${["А", "Б"].map((e, t) => `<label>Точка ${e}<select data-site="${t}"><option disabled value="">На плане</option>${i}</select></label>`).join("")}</div><div class="plan-ruler-tools"></div><div class="binding-layout"><div class="sheet-canvas"></div><div class="binding-summary" id="service-distances"></div></div><p class="tiny muted">Показана ${e ? "редакция ВК-1 с ориентиром для ввода В1 у оси Е" : "исходная ВК-1 с вводом В1 у оси Г"}. Привязки до центров гильз ориентировочные. Высотные отметки труб неизвестны. Для осей X использована сумма частей 13 870 мм, на листе также указан общий размер 13 865 мм.</p><button data-sheet="embeds:1" data-edition="revision">Открыть полный ВК-1 и PDF</button>`);
	let a = B("dialog-body"), o = [...a.querySelectorAll("[data-site]")], s = (e) => ({
		p: [+e.x_mm, +e.y_mm],
		site: e,
		kind: e.label
	});
	function c(e) {
		let [t, n] = e;
		o.forEach((t, n) => {
			t.value = e[n]?.site?.id || "";
		});
		let i = B("service-distances");
		if (!t || !n) {
			i.textContent = "Выберите две точки на плане или из списков.";
			return;
		}
		let a = n.p[0] - t.p[0], s = n.p[1] - t.p[1], c = e.map(({ site: e, p: t }, n) => {
			let r = n ? "Б" : "А";
			if (!e) return `<article><b>${r} · Точка на плане</b><p>X ≈ ${U(t[0], 0)} мм<br>Y ≈ ${U(t[1], 0)} мм</p></article>`;
			let i = e.plinthClearance, a = i ? `<p>Зазор от гильзы до ростверка в плане · <b>${U(i.minimum_mm, 2)} мм</b>.</p>` : "";
			return `<article><b>${r} · ${V(e.label)}${e.proposal ? " · перенос к Е" : ""}</b><p>От оси ${e.anchor_x} · ${U(Math.abs(e.offset_x_mm))} мм ${e.offset_x_mm >= 0 ? "вправо" : "влево"}<br>От оси ${e.anchor_y} · ${U(Math.abs(e.offset_y_mm))} мм ${e.offset_y_mm >= 0 ? "к И" : "к А"}</p>${e.proposal ? "Ориентир по редакции ВК-1 от 18.11.2026" : W("service." + e.id + ".offset_from_" + e.anchor_x, "Привязка X") + " " + W("service." + e.id + ".offset_from_" + e.anchor_y, "Привязка Y")}${a}</article>`;
		}).join(""), l = Math.min(...pf.map((e, n) => {
			let i = pf[(n + 1) % pf.length], a = r(...t.p, e, i);
			return Math.hypot(...e.map((e, n) => e + a * (i[n] - e) - t.p[n]));
		})), u = !!(t.site && n.site);
		i.innerHTML = `<small>Между А и Б в плане</small><p><strong>${u ? "" : "≈ "}${U(Math.hypot(a, s), u ? 2 : 0)} мм</strong></p><p>ΔX ${U(a, 0)} мм · ΔY ${U(s, 0)} мм</p>${c}<article>От А до ближайшего края плиты<br><b>${U(l, 1)} мм</b></article>`;
	}
	let l = new S(a.querySelector(".sheet-canvas"), a.querySelector(".plan-ruler-tools"), "embeds:1", {
		crop: !0,
		sites: n,
		onChange: c,
		sourceImage: e ? null : ff.images["embeds:1"]
	});
	b = l, l.mode.value = "snap", l.markSites(), l.enable(!0);
	let u = n.find((e) => e.id === t) || n[0];
	l.points = [s(u), s(n.find((e) => e !== u))], l.refresh(), o.forEach((e, t) => e.onchange = () => {
		let r = n.find((t) => t.id === e.value);
		r && (l.enable(!0), t === 1 && !l.points[0] && (l.points[0] = s(n.find((e) => e !== r))), l.points[t] = s(r), l.refresh());
	});
}
function vu() {
	let e = I.foundation.load_comparison.site_ground;
	return `<p>Для предварительной модели принято условие ${W(e.design_condition_fact_id, "КЖ-1, п. 10")} — непучинистые и непросадочные грунты. Изыскания на участке ориентировочно запланированы на ${V(e.survey_target)}. Условие предстоит проверить по отчёту.</p>`;
}
function yu() {
	let e = I.foundation.load_comparison;
	return `<div class="card"><h3>Нагрузка от собственного веса</h3>${vu()}<p>${V(e.assumptions)} Плита Пм1, два пояса, лестница и перемычки добавляют ${U(e.upper_RC_volume_m3)} м³ железобетона. Для Пм1 взято 29 м³ из ведомости.</p><div class="table-wrap"><table><thead><tr><th>Контур</th><th>Вес Фм 1, кН</th><th>Фм 1 / площадь, кПа</th><th>С учтённым ж/б дома, кПа</th></tr></thead><tbody>${e.rows.map((e, t) => `<tr><td>${e.label}</td>${[
		e.fm1_kN,
		e.fm1_kPa,
		e.partial_kPa
	].map((e) => t ? "<td class=\"updated\">" + U(e, 2) + "</td>" : "<td><del>" + U(e, 2) + "</del></td>").join("")}</tr>`).join("")}</tbody></table></div><p>Вне суммы остались стены, крыша, отделка, площадки, люди, оборудование и снег. Это частичный сбор вертикальных нагрузок на уровне низа плиты. Давление у края, осадки, изгиб, продавливание и армирование требуют расчёта взаимодействия дома с грунтом.</p><details><summary>Формула и исходные объёмы</summary><p>${V(e.formula)}</p>${e.upper_source_fact_ids.map((e) => W(e, R.get(e).label + " · " + yf(e))).join("<br>")}</details></div>`;
}
var bu = {
	"coordinated-E": "Модель · увязка трассы у Е",
	"corner-E": "Действующий ВК-1 · ориентир у Е",
	source: "Исходный ВК-1 · ориентир у Г"
}, xu = "В1-1", Su = "corner-E", Cu = !1;
function wu() {
	Cu = !1;
	let e = I.services.filter((e) => e.id !== "electric" || N.selectedServices), t = history.state, n = e.find((e) => e.id === (t?.foundationSite || xu)) || e.find((e) => e.id === "В1-1");
	K("", "Фундамент и закладные", `
  <section class="foundation-desk"><div class="foundation-choice">
   <label>Гильза<select id="foundation-site">${e.map((e) => `<option value="${V(e.id)}">${V(e.label)} · Ø${V(e.sleeve)}</option>`).join("")}</select></label>
   <label id="foundation-water-label">Положение ввода<select id="foundation-water-choice">${Object.entries(bu).map(([e, t]) => `<option value="${e}">${t}</option>`).join("")}</select></label>
  </div><div class="foundation-bindings" aria-live="polite" id="foundation-bindings"></div></section>
  <div class="foundation-links">${G("embeds", 1, "Открыть действующий ВК-1")}
   <button class="button-primary" id="foundation-local">Показать гильзу в 3D</button></div>
  <details class="foundation-documents"><summary>Конструкции в 3D</summary>
   <nav class="foundation-views" aria-label="Конструкции в 3D">${[
		["foundation", "В сборе"],
		["foundation-stack", "Основание и слои"],
		["section-field", "Плита"],
		["section-external", "Ростверк"],
		["rebar", "Арматура"]
	].map(([e, t]) => `<button data-foundation-view="${e}">${t}</button>`).join("")}</nav>
   <button id="foundation-network">Перейти к сети</button></details>
  <details class="foundation-documents"><summary>Чертежи и материалы</summary>
   <div class="foundation-links">${G("embeds", 1, "Исходный ВК-1", "source")}
   <button id="foundation-site-materials">Материалы гильзы</button></div></details>`);
	let r = B("foundation-site"), i = B("foundation-water-choice");
	r.value = n.id, i.value = t?.foundationWater || Su;
	function a() {
		let t = e.find((e) => e.id === r.value);
		xu = t.id, Su = i.value;
		let n = t.id === "В1-1";
		B("foundation-water-label").hidden = !n;
		let a = Gl(t, n && i.value !== "source"), o = zc(t), s = n ? i.value === "coordinated-E" ? I.foundation.water_route_study.centre_mm : [a.x_mm, a.y_mm] : [o.x_mm, o.y_mm], c = Number(a.x_mm) !== Number(s[0]) || Number(a.y_mm) !== Number(s[1]), l = n && i.value === "source" ? "Исходный ВК-1" : "Действующий ВК-1";
		B("foundation-bindings").innerHTML = `<h3>${V(t.label)} · Ø${V(t.sleeve)} мм</h3>
   <p>${l} · привязки центра</p><dl>
   <div><dt>От оси ${V(a.anchor_x)}</dt><dd>${U(Math.abs(a.offset_x_mm))} мм ${a.offset_x_mm >= 0 ? "вправо" : "влево"}</dd></div>
   <div><dt>От оси ${V(a.anchor_y)}</dt><dd>${U(Math.abs(a.offset_y_mm))} мм ${a.offset_y_mm >= 0 ? "к И" : "к А"}</dd></div></dl>
   <p><strong>${c ? "Центр после увязки в модели" : "Центр ориентира"}</strong><br>X ${U(s[0])} · Y ${U(s[1])} мм от 1/А</p>
   <small>Монтажные привязки и высота уточняются по рабочей трассе.</small>`, history.replaceState({
			...history.state,
			foundationSite: t.id,
			foundationWater: i.value
		}, "");
	}
	r.onchange = i.onchange = a, a(), B("foundation-network").onclick = () => {
		r.value === "В1-1" && Tu(i.value), Bu("networks", { site: r.value });
	}, B("foundation-local").onclick = () => Eu(xu, i.value);
	for (let e of document.querySelectorAll("[data-foundation-view]")) e.onclick = () => {
		Nf(), Z(e.dataset.foundationView, _t);
	};
	function o(e) {
		Cu = !0, history.pushState({
			...history.state,
			foundationLedger: e
		}, ""), Fu("foundation", e);
	}
	B("foundation-site-materials").onclick = () => o("Ø" + e.find((e) => e.id === r.value).sleeve);
}
function Tu(e) {
	e !== Ic() && ((N.selectedServices || e === "coordinated-E") && Pc(e === "coordinated-E"), Lc(e));
}
function Eu(e, t) {
	e === "В1-1" && Tu(t), Nf(), Z("foundation", () => {
		let n = q, r = "sleeve:" + (e === "В1-1" ? "water" : e), i = n.sceneObjects.get(r).bounds, a = /* @__PURE__ */ new Set([
			"slab",
			"beams",
			"sleeves3d",
			...Object.values(wn)
		]);
		for (let e of n.layers.values()) e.visible = a.has(e.id);
		n.layers.get("slab").opacity = .16, n.layers.get("beams").opacity = .28, n.layers.get("sleeves3d").opacity = .9, Gc(r), n.target = i.slice(0, 3).map((e, t) => (e + i[t + 3]) / 2), n.span = 1500 * n.fitAspect(), n.pan = [0, 0], n.yaw = -.48, n.pitch = .85;
		let o = I.services.find((t) => t.id === e), s = e === "В1-1" ? o.label + " · " + bu[t] : o.label + " · Ø" + o.sleeve + " мм";
		if (n.labels = [{
			text: s,
			p: [...n.target.slice(0, 2), i[5] + 60],
			layer: "sleeves3d",
			kind: "foundation-sleeve"
		}], B("scene-title").textContent = s, B("scene-status").textContent = "Локальный вид", B("scene-notice").textContent = "Плита и ростверки полупрозрачны. Показана раскладка арматуры модели.", e === "В1-1") {
			let e = document.createElement("button");
			e.id = "foundation-water-plan", e.textContent = "Сравнить положения В1-1 на плане", e.onclick = Ou, L ? B("construction-overlay").prepend(e) : B("viewport").before(e);
		}
		Q(), n.request(), _t();
	});
}
function Du(e, t, n) {
	let r = I.axis_view_variant, i = .083, a = (e) => 61 + (e - r.x[1]) * i, o = (e) => 41 + (r.y.Е - e) * i, s = I.foundation.slab.render_polygon_mm.map(([e, t]) => a(e) + "," + o(t)).join(" "), c = I.foundation.plinth.disjoint_rectangles_mm.map(([e, t, n, r]) => `<rect x="${a(e)}" y="${o(r)}" width="${(n - e) * i}" height="${(r - t) * i}"/>`).join("");
	function l(e, [t, n], r, i, s = 0) {
		let c = a(t), l = o(n);
		return `<g class="water-marker water-${e}" data-position="${e}" ${e === "original" ? "hidden" : ""}>
   <path class="leader" d="M${c},${l} l12,${s} H141"/>
   <g transform="translate(${c} ${l})">${i}</g>
   <text x="146" y="${l + s - 4}">${r}</text>
   <text class="xy" x="146" y="${l + s + 11}">X ${U(t)} · Y ${U(n)}</text></g>`;
	}
	return `<svg id="water-plan" viewBox="0 0 324 314" role="img" aria-label="Вид сверху. Ориентиры ВК-1 и центр модели относительно осей 1, Г, Д и Е">
  <rect width="324" height="314" fill="var(--drawing-water-paper)"/><polygon points="${s}" fill="var(--drawing-water-slab)"/>
  <g fill="var(--drawing-water-beam)">${c}</g>
  <g class="water-axes">
   ${["1", "2"].map((e) => `<path d="M${a(r.x[e])} 22 V314"/><text x="${a(r.x[e])}" y="16">${e}</text>`).join("")}
   ${[
		"Е",
		"Д",
		"Г"
	].map((e) => `<path d="M25 ${o(r.y[e])} H324"/><text x="16" y="${o(r.y[e]) + 4}">${e}</text>`).join("")}
  </g>
  <path class="water-shift" d="M${a(e[0])} ${o(e[1])} L${a(t[0])} ${o(t[1])}"/>
  ${l("current", e, "Действующий ВК-1", "<circle r=\"5\"/>", -10)}
  ${l("model", t, "Увязка трассы · модель", "<path d=\"M0 -6 L6 0 0 6 -6 0 Z\"/>", 10)}
  ${l("original", n, "Исходный ВК-1", "<path d=\"M0 -6 L6 5 H-6 Z\"/>", -7)}
 </svg>`;
}
function Ou() {
	return z([
		"foundation",
		"services",
		"experience"
	], () => {
		history.state?.foundationCompare || history.pushState({
			...history.state,
			stageFiles: !0,
			foundationCompare: !0
		}, ""), Mf = !0;
		let e = I.services.find((e) => e.id === "В1-1"), t = Gl(e, !0), n = (e) => [Number(e.x_mm), Number(e.y_mm)], r = n(t), i = n(e), a = I.foundation.water_route_study.centre_mm, [o, s] = a.map((e, t) => e - r[t]), c = (e) => (e > 0 ? "+" : e < 0 ? "−" : "") + U(Math.abs(e)), l = (e) => `${U(Math.abs(e.offset_x_mm))} мм ${e.offset_x_mm >= 0 ? "вправо" : "влево"} от оси ${e.anchor_x}, ${U(Math.abs(e.offset_y_mm))} мм от оси ${e.anchor_y} к оси ${e.offset_y_mm >= 0 ? "И" : "А"}.`;
		K("ФУНДАМЕНТ · Вид сверху", "В1-1 · положения ввода", `
   <div class="water-comparison"><div>${Du(r, a, i)}
    <label class="water-toggle"><input id="water-original" type="checkbox">Показать исходный ориентир у Г</label>
   </div><div class="water-readout">
    <section class="water-delta"><h3>От ориентира у Е до центра модели</h3>
     <strong>ΔX ${c(o)} мм · ΔY ${c(s)} мм</strong><p>Координаты X и Y даны в мм от пересечения осей 1/А. Высота ввода на ВК-1 не задана.</p></section>
    <section><h3>Действующий ВК-1 · у Е</h3><p>${l(t)}</p>${kf("water-at-e", "Привязки у Е")}</section>
    <section id="water-source-binding" hidden><h3>Исходный ВК-1 · у Г</h3><p>${l(e)}</p>${kf("water-at-g", "Привязки у Г")}</section>
   </div></div>`);
		let u = B("water-original");
		function d(e) {
			u.checked = e, B("water-plan").querySelector("[data-position=original]").toggleAttribute("hidden", !e), B("water-source-binding").hidden = !e;
		}
		d(!!history.state.foundationOriginal), u.onchange = () => {
			d(u.checked), history.replaceState({
				...history.state,
				foundationOriginal: u.checked
			}, "");
		};
	});
}
var ku = {
	foundation: ["foundation"],
	masonry: ["floor1", "floor2"],
	slab: ["structure"],
	roof: ["roof"],
	networks: ["services"],
	facade: ["facade", "openings"],
	interiors: ["finishes"]
};
function Au(e) {
	let t = (e) => e.replace(".", ",");
	return [e.minimum === null ? "Уточняется" : t(e.minimum) + (e.maximum === e.minimum ? "" : "…" + t(e.maximum)), vf(e.unit)].filter(Boolean).join(" ");
}
function ju(e) {
	let t = e.basis === "project" || e.variant === "Исходная площадь АР-16";
	return e.sheets.map(([e, n]) => {
		let r = xf(e, n), i = e === "embeds" ? "ВК-1 · закладные" : r.sheet || r.title, a = G(e, n, i);
		return !t || ff.print_sheets[bf(e, n)].active_edition !== "revision" ? a : a + " " + G(e, n, i + " · исходная ведомость", "source");
	}).join(" ");
}
function Mu(e) {
	if (e.id === "fm1-concrete-pour-1") return [{
		label: "Плита первой заливки",
		open: () => Dd("slab", "stage/foundation")
	}];
	if (e.id === "fm1-concrete-pour-2") return [{
		label: "Ростверки второй заливки",
		open: () => Dd("plinth", "stage/foundation")
	}];
	if (e.id === "fm1-concrete") return [{
		label: "Фм 1 в сборе",
		open: () => {
			B("source-dialog").close(), $("stage/foundation", "foundation", _t);
		}
	}];
	let t = e.model_inputs[0]?.match(/^(floor[12])\.masonry_takeoff\.(?:variants\.(\d+)\.)?groups\.(\d+)\./);
	if (t) {
		let [, e, n, r] = t, i = I[e], a = n === void 0 ? i.masonry_takeoff : i.masonry_takeoff.variants[n], o = a.groups[r];
		return a.walls.filter((e) => e.role === o.role && e.thickness_mm === o.thickness_mm).map((t) => ({
			label: i.walls.find((e) => e.id === t.wall_id).label,
			open: () => Bu("masonry", {}, {
				scene: e,
				object: (e === "floor1" ? "wall:" : "upperwall:") + t.wall_id
			})
		}));
	}
	if (e.section !== "roof" || !I.roof_frame) return [];
	let n = I.roof_frame.lvl_stock_takeoff.rows.find((t) => "roof-lvl-" + t.member_id === e.id);
	if (n?.detail_id) return [{
		label: "Локальная примерка · " + n.label,
		open: () => Ct(n.detail_id, n.part_id)
	}];
	let r = e.id.replace(/^issued-timber\.([^.]+)\.(quantity|listed_volume)$/, "timber-$1");
	return ua().filter((e) => dd(e).includes(r)).map((e) => ({
		label: ma(e),
		open: () => {
			B("source-dialog").close(), j.coverHidden = !0, $("stage/roof", "frame", () => {
				oo(e.id), qa(e.a_mm.map((t, n) => (t + e.b_mm[n]) / 2), Math.max(1200, e.axis_length_mm * 1.35)), _t();
			});
		}
	}));
}
function Nu(e, t) {
	let n = {
		foundation: "foundation",
		floor1: "floor1",
		floor2: "floor2",
		stairs: "structure",
		slab2: "structure",
		experience: "experience",
		roof_geometry: "roof",
		roof_frame: "roof-frame",
		services: "services"
	}, r = new Set(e.model_inputs.map((e) => n[e.split(".")[0]]).filter(Boolean));
	return e.section === "roof" && r.add("roof-frame"), z([...r], () => {
		let n = I.material_ledger, r = Mu(e), i = e.model_inputs.map((t) => {
			let n = I, r = e.scope;
			for (let e of t.split(".")) n = n[e], n && typeof n == "object" && (r = n.label || n.application || n.id || r);
			let i = Array.isArray(n) ? n.map((e) => typeof e == "object" && e ? e.label || e.id : e).filter((e) => e !== void 0) : [], a = i.length ? i.join(", ") : typeof n == "object" ? "" : String(n);
			return `<li><strong>${V(r)}</strong>${a ? " · " + V(a) : ""}<small class="block-note">${V(t)}</small></li>`;
		}).join(""), a = e.fact_ids.map((e) => W(e, R.get(e)?.label || e)).join(" ");
		K(n.levels[e.level], e.scope, `<article id="ledger-detail">
   <button id="ledger-back">← К выборке</button>
   <h3>${V(e.label)}</h3><p class="ledger-amount">${V(Au(e))}</p>
   <strong>${V(n.basis[e.basis])}</strong>${e.variant ? `<p>${V(e.variant)}</p>` : ""}<p>${V(e.method)}</p>
   <h3>Листы</h3><div class="buttons-row">${ju(e)}</div>
   ${r.length ? `<h3>В модели</h3><div class="ledger-model-links">${r.length > 1 ? `<label>Элемент<select id="ledger-view">${r.map((e, t) => `<option value="${t}">${V(e.label)}</option>`).join("")}</select></label>` : ""}<button class="button-primary" id="ledger-3d">${r.length === 1 ? V(r[0].label) + " · 3D" : "Показать в 3D"}</button></div>` : ""}
   ${i ? "<details><summary>Объекты и величины модели</summary><ul>" + i + "</ul></details>" : ""}
   ${a ? "<details><summary>Исходные записи</summary>" + a + "</details>" : ""}</article>`), B("ledger-back").onclick = t, B("ledger-back").focus(), r.length && (B("ledger-3d").onclick = () => r[Number(B("ledger-view")?.value || 0)].open());
	});
}
function Pu(e, t) {
	if (t.length === e.rows.length) return e.csv;
	let n = new Map(e.sections.map((e) => [e.id, e.label])), r = (e) => {
		let t = String(e ?? "");
		return /[;"\r\n]/.test(t) ? "\"" + t.replaceAll("\"", "\"\"") + "\"" : t;
	}, i = t.map((t) => [
		t.id,
		n.get(t.section),
		e.levels[t.level],
		t.scope,
		t.label,
		t.unit,
		t.minimum,
		t.maximum,
		e.basis[t.basis],
		t.variant,
		t.method,
		t.sheets.map(([e, t]) => e + " PDF " + t).join(" | "),
		t.fact_ids.join(" | "),
		t.model_inputs.join(" | ")
	].map(r).join(";"));
	return [
		e.csv.slice(0, e.csv.indexOf("\r\n")),
		...i,
		""
	].join("\r\n");
}
function Fu(e = "foundation", t = "", n = "", r = "") {
	return z(["material-ledger", "facts"], () => {
		let i = I.material_ledger, a = Object.keys(ku).map((e) => ["stage/" + e, Cp[e].title]);
		K("Дом 62-47AFL", "Материалы", `
   ${history.state?.foundationLedger === void 0 ? "" : "<button id=\"back-to-sleeve\">← К выбранной гильзе</button>"}
   <div class="ledger-controls"><label>Охват<select id="ledger-section"><option value="">Весь дом</option>
   <optgroup label="Этап строительства">${Lu(a, e)}</optgroup>
   <optgroup label="Раздел реестра">${Lu(i.sections.map((e) => [e.id, e.label]), e)}</optgroup></select></label>
   <label>Основание<select id="ledger-basis"><option value="">Все основания</option>${Lu(Object.entries(i.basis), n)}</select></label>
   <label>Найти материал<input id="ledger-query" type="search" placeholder="Материал, марка или лист"></label></div>
   <details id="ledger-allowance"><summary>Запас и закупочное количество</summary><p></p><div class="buttons-row"></div></details>
   <div class="ledger-results"><strong id="ledger-count" role="status"></strong><button id="ledger-download">Скачать CSV</button></div>
   <table id="ledger-table"><thead><tr><th>Материал и конструкция</th><th>Количество</th><th>Основание и вариант</th><th>Листы</th></tr></thead><tbody></tbody></table>`);
		let o = B("ledger-section"), s = B("ledger-basis"), c = B("ledger-query"), l = B("ledger-table");
		B("back-to-sleeve") && (B("back-to-sleeve").onclick = () => history.back()), c.value = t;
		let u = [], d = B("ledger-allowance");
		function f() {
			let e = c.value.trim().toLocaleLowerCase("ru"), t = o.value.startsWith("stage/") ? ku[o.value.slice(6)] : o.value ? [o.value] : null, n = i.rows.filter((e) => !t || t.includes(e.section)), r = new Set(n.filter((e) => e.basis === "project").flatMap((e) => e.sheets.map(([e, t]) => bf(e, t)))), a = i.rows.filter((e) => e.basis === "project" && e.unit === "%" && e.sheets.some(([e, t]) => r.has(bf(e, t))));
			d.querySelector("p").textContent = a.length ? "Для закупки проверьте раскрой и запас по выбранному варианту. Проектные надбавки приведены на листах своих ведомостей." : "Для закупки проверьте раскрой, расход и запас по выбранному варианту.", d.querySelector("div").innerHTML = a.map((e) => G(...e.sheets[0], e.scope + " · " + e.label + " · " + Au(e), "source")).join(""), u = n.filter((t) => (!s.value || t.basis === s.value) && (!e || [
				t.label,
				t.scope,
				t.variant,
				t.id,
				t.method,
				i.levels[t.level],
				...t.sheets.map(([e, t]) => xf(e, t)?.sheet)
			].some((t) => t?.toLocaleLowerCase("ru").includes(e)))), B("ledger-count").textContent = `${U(u.length)} из ${U(i.rows.length)} строк`, B("ledger-download").disabled = !u.length, l.tBodies[0].innerHTML = u.map((e) => `<tr data-ledger-row="${V(e.id)}">
    <th scope="row"><button data-ledger-object="${V(e.id)}">${V(e.label)}</button><small class="block-note">${V(e.scope)}</small></th>
    <td class="ledger-value">${V(Au(e))}</td><td>${V(i.basis[e.basis])}<small class="block-note">${V(e.variant)}</small></td>
    <td>${ju(e)}</td></tr>`).join("");
		}
		o.onchange = s.onchange = c.oninput = f, l.onclick = (e) => {
			let t = e.target.closest("[data-ledger-object]"), n = e.target.closest("[data-ledger-row]");
			if (!t && !(n && matchMedia("(max-width: 650px)").matches)) return;
			let r = u.find((e) => e.id === n.dataset.ledgerRow);
			Nu(r, () => Fu(o.value, c.value, s.value, r.id));
		}, B("ledger-download").onclick = () => {
			let e = URL.createObjectURL(new Blob([Pu(i, u)], { type: "text/csv;charset=utf-8" })), t = document.createElement("a");
			t.href = e, t.download = "62-47AFL-materials.csv", t.click(), setTimeout(() => URL.revokeObjectURL(e), 3e4);
		}, f(), r && l.querySelector(`[data-ledger-object="${CSS.escape(r)}"]`)?.focus();
	});
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-material-ledger]");
	t && Fu(t.dataset.materialLedger);
});
var Iu = {
	networks: "Сети и приборы",
	interiors: "Помещения и отделка",
	facade: "Фасады и проёмы"
};
function Lu(e, t) {
	return e.map(([e, n]) => `<option value="${V(e)}"${e === t ? " selected" : ""}>${V(n)}</option>`).join("");
}
function Ru() {
	let { selectedServices: e, waterCorner: t, waterFit: n, sewerPlacement: r, sewerDepth: i, sewerSlope: a } = N;
	return {
		selectedServices: e,
		waterCorner: t,
		waterFit: n,
		sewerPlacement: r,
		sewerDepth: i,
		sewerSlope: a
	};
}
function zu(e) {
	let t = {
		...history.state,
		crewChoice: e
	};
	wp === "networks" && (t.crewLayout = Ru()), history.replaceState(t, "");
}
function Bu(e, t, n) {
	let r = {
		crewChoice: t,
		...n ? { crewView: n } : { stageFiles: !0 }
	};
	return (e === "networks" || e === "foundation") && (r.crewLayout = Ru()), e === "foundation" && Object.assign(r, {
		foundationSite: t.site,
		foundationWater: Ic()
	}), history.pushState(r, "", "#stage/" + e), n && B("source-dialog").open && B("source-dialog").close(), Mf = !1, zp();
}
function Vu(e) {
	let t = q, n = t.sceneObjects.get(e.object);
	if (!n) {
		wf("Объект отсутствует в текущей компоновке");
		return;
	}
	e.circuit && B("pipe-circuit") && (B("pipe-circuit").value = e.circuit, B("pipe-circuit").dispatchEvent(new Event("change")));
	for (let e of n.faces) t.layers.get(e.layer).visible = !0;
	Gc(e.object), B("selected-focus").click();
	let r = (t.openings?.find((t) => t.id === e.object))?.wall.id.match(/^(upper-)?ext(\d+)$/);
	if (r) {
		let e = (r[1] ? _c : gc)[Number(r[2]) - 1];
		t.yaw = Math.atan2(-e[0], -e[1]), t.pitch = Math.PI / 2;
	}
	e.object.startsWith("room:") && (t.pitch = .08), B("scene-title").textContent = n.title, t.span *= t.fitAspect(), Q(), t.request(), _t();
}
function Hu(e) {
	let t = e.startsWith("room:") ? e.slice(5) : I.experience?.sanitary_fixtures.find((t) => "fixture:" + t.id === e)?.room_id;
	if (!t) return;
	let n = document.createElement("button");
	n.textContent = "Помещение № " + t + " · отделка и проёмы", n.onclick = () => Bu("interiors", { room: t }), B("inspector").querySelector("h3").after(n);
}
function Uu(e) {
	let t = I.experience.opening_takeoff, n = new Set(t.reveals.rows.filter((t) => t.sides.some((t) => t.room_id === e.id)).map((e) => e.id));
	return t.rows.filter((t) => t.room_id === e.id || n.has(t.id));
}
function Wu(e) {
	let t = I.experience.rooms.filter((e) => e.active !== !1), n = history.state?.crewChoice || {}, r = t.find((e) => "room:" + e.id === N.selected), i = n.room || r?.id || t[0].id;
	K(e === "facade" ? "АР-5 / АР-6 / АР-17" : "АР-7 / АР-16", Iu[e], `<div class="crew-desk" id="crew-${e}">
  <label>Помещение<select id="crew-room">${[1, 2].map((e) => `<optgroup label="${e === 1 ? "Первый этаж" : "Мансарда"}">${Lu(t.filter((t) => t.floor === e).map((e) => [e.id, "№ " + e.number + " · " + e.name]), i)}</optgroup>`).join("")}</select></label>
  <section id="crew-room-info"></section>
  </div>`);
	let a = B("crew-room");
	function o(e) {
		let n = t.find((e) => e.id === a.value), r = Uu(n), i = r.find((t) => t.id === e) || r[0], s = {
			room: n.id,
			opening: i?.id
		};
		zu(s);
		let c = I.experience.floor_finishes.types.find((e) => String(e.id) === String(n.floor_type));
		B("crew-room-info").innerHTML = `<p>${c ? "Пол типа " + V(c.id) + " · " + V(c.layers[0].material) : V(n.note)}</p>
   <div class="buttons-row"><button class="button-primary" id="crew-room-view">Помещение в 3D</button>${G("house_1", 8, "АР-7 · экспликация")}${G("house_1", 17, "АР-16 · полы и блоки")}</div>
   <h3>Окна и двери</h3>${i ? `<label>Проём<select id="crew-opening">${Lu(r.map((e) => [e.id, e.label]), i.id)}</select></label>
   <div class="buttons-row"><button id="crew-opening-view">Проём в 3D · фасады</button>
   ${i.kind === "window" ? G("house_1", 18, "АР-17 · схема окна") : G("house_1", i.section === "floor2" ? 7 : 6, "Маркировочный план дверей")}</div>` : "<p>В модели нет связанного заполнения проёма.</p>"}`, B("crew-room-view").onclick = () => Bu("interiors", s, {
			scene: "floor" + n.floor,
			object: "room:" + n.id
		}), i && (B("crew-opening").onchange = (e) => {
			o(e.target.value), B("crew-opening").focus();
		}, B("crew-opening-view").onclick = () => Bu("facade", s, {
			scene: i.section === "roof" ? "house" : i.section,
			object: i.id
		}));
	}
	a.onchange = () => o(), o(n.opening);
}
function Gu(e) {
	let t = I.experience.sanitary_fixtures, n = I.experience.service_scenario.indoor.fixture_stacks, r = e === "В1-1", i = e === "hot";
	if (r || i || e.startsWith("К1-")) {
		let a = t.filter((t) => r || (i ? t.type !== "toilet" : n[t.id] === e)).map((e) => {
			let t = I.experience.rooms.find((t) => t.id === e.room_id), n = r ? "pipe:cold-" + e.id : i ? "pipe:hot-" + e.id : "pipe:fixture:" + e.id + ":waste";
			return {
				id: "fixture:" + e.id,
				label: "№ " + t.number + " · " + t.name + " · " + Qo[e.type],
				room: t.id,
				branch: n
			};
		});
		return r && a.push({
			id: "pipe:heater",
			room: "10",
			label: "Теплогенераторная · водонагреватель",
			branch: "pipe:heater-inlet"
		}), e === "К1-4" && N.selectedServices && a.push({
			id: "pipe:cleanout-К1-4",
			room: "10",
			label: "Теплогенераторная · ревизия"
		}), a;
	}
	return e === "gas" ? N.selectedServices ? [{
		id: "appliance:gas-boiler",
		room: "10",
		label: "Теплогенераторная · газовый котёл",
		branch: "pipe:gas-boiler"
	}] : [{
		id: "appliance:cooker",
		room: "2",
		label: "Кухня · газовая плита",
		branch: "pipe:gas-cooker"
	}] : e === "rain" ? [
		"gutter",
		"downpipe",
		"receiver",
		"collector",
		"collection"
	].map((e) => {
		let t = "pipe:storm-" + e;
		return {
			id: t,
			label: q?.sceneObjects?.get(t)?.title
		};
	}).filter((e) => e.label) : [];
}
function Ku() {
	let e = history.state?.crewChoice || {}, t = I.services.filter((e) => e.id !== "electric" || N.selectedServices);
	K("", "От ввода до прибора", `<div class="crew-desk" id="crew-networks">
  <label>Сеть или проходка<select id="crew-site">${Lu([
		["В1-1", "В1-1 · холодная вода"],
		["hot", "Горячая вода · от водонагревателя"],
		...t.filter((e) => e.id.startsWith("К1-")).map((e) => [e.id, e.id + " · канализация"]),
		["gas", "Газоснабжение"],
		...N.selectedServices ? [["rain", "Дождевая вода · гараж"], ["electric", "Резерв кабельного ввода"]] : [],
		["vent", "Вентиляционные каналы"]
	], e.site || "В1-1")}</select></label>
  <section id="crew-network-info"></section></div>`);
	let n = B("crew-site");
	function r(e) {
		let i = n.value, a = t.some((e) => e.id === i), o = i === "В1-1", s = i === "hot", c = Gu(i), l = c.find((t) => t.id === e) || c[0], u = {
			site: i,
			target: l?.id
		};
		zu(u);
		let d = o ? "cold" : s ? "hot" : i.startsWith("К1-") ? "waste" : i === "electric" ? "all" : i, f = o ? "pipe:water" : s ? "pipe:heater" : i.startsWith("К1-") ? "pipe:" + i : i === "electric" ? "sleeve:electric" : l?.branch, p = a ? G("embeds", 1, "ВК-1 · схема закладных") : i === "rain" ? G("house_1", 9, "АР-8 · план кровли") : "", m = (e) => Bu("networks", u, {
			scene: "services3d",
			object: e,
			circuit: d
		});
		B("crew-network-info").innerHTML = i === "vent" ? `<h3>Каналы по проекту</h3><div class="buttons-row">${I.floor1.shaft_masonry.rows.map((e) => G(e.source_sheet.source_id, e.source_sheet.pdf_page)).join("")}<button data-floor-shafts>Вентблоки и каналы</button></div>` : `<p>${o ? V(bu[Ic()]) : i === "electric" ? "Гильза в модели. Маршрут кабеля уточняется." : N.selectedServices ? "Принятая компоновка модели" : "Сравнительная компоновка модели"}</p>
   <div class="buttons-row">${a ? "<button id=\"crew-foundation\">Привязки в фундаменте</button>" : ""}${p}
    ${f ? "<button id=\"crew-inlet\">" + (s ? "Водонагреватель" : o ? "Ввод В1" : i === "electric" ? "Гильза" : i === "gas" ? "Газопровод" : "Отвод " + V(i)) + " в 3D</button>" : ""}</div>
   ${l ? `<h3>${i === "rain" ? "Водоотвод в модели" : "Подключение в модели"}</h3>
    <label>${i === "rain" ? "Элемент" : "Прибор или оборудование"}<select id="crew-target">${Lu(c.map((e) => [e.id, e.label]), l.id)}</select></label>
    <p>Трасса и размещение оборудования — вариант модели.</p>
    <div class="buttons-row">${l.branch ? "<button id=\"crew-branch\">Подводка в 3D</button>" : ""}<button class="button-primary" id="crew-target-view">Осмотреть в 3D</button>
    ${l.room ? "<button id=\"crew-target-room\">В помещение № " + V(l.room) + "</button>" : ""}</div>` : ""}`, a && (B("crew-foundation").onclick = () => Bu("foundation", u)), f && (B("crew-inlet").onclick = () => m(f)), l && (B("crew-target").onchange = (e) => {
			r(e.target.value), B("crew-target").focus();
		}, B("crew-target-view").onclick = () => m(l.id), l.branch && (B("crew-branch").onclick = () => m(l.branch)), l.room && (B("crew-target-room").onclick = () => Bu("interiors", { room: l.room })));
	}
	n.onchange = () => r(), r(e.target);
}
customElements.define("pr5-bearing", class extends HTMLElement {
	connectedCallback() {
		let e = I.floor2.lintels.runs.find((e) => e.id === this.dataset.run), t = _f("lintel.ПР-5.bottom_support_each"), n = _f("lintel.upper.bearing_length");
		this.innerHTML = `<strong>Опирание ПР-5 над ОК-9</strong>
   <p>КЖ-13 даёт по ${t} мм у обоих концов. Общее примечание 1 на КЖ-12 указывает ${n} мм. В модели принято по ${U(e.bearing_length_mm)} мм по нижней цепи КЖ-13.</p>
   <details><summary>Западная опора в 3D</summary>
    <div class="bearing-view"><canvas tabindex="0" aria-label="Западная опора ПР-5. Стрелки вращают вид, R возвращает исходный ракурс."></canvas>
     <svg class="bearing-dimension" aria-hidden="true"><path/><g><circle r="3"/><circle r="3"/></g></svg>
     <div class="bearing-size">${kf("pr5-west", t + " мм")}</div>
    </div>
    <small>Терракотовый — конец перемычки, зелёный — простенок под ним.</small>
    <div class="bearing-sources">${kf("pr5-west", "КЖ-13 · нижняя цепь, " + t + " мм")}${kf("lintel-note", "КЖ-12 · примечание 1, " + n + " мм")}</div>
   </details>`;
		let r = this.querySelector("details");
		r.ontoggle = () => {
			r.open && !this.scene && hf(["renderer"], () => {
				r.open && this.isConnected && !this.scene && (this.scene = this.drawBearing(e));
			});
		};
	}
	disconnectedCallback() {
		this.scene?.dispose(), this.scene = null;
	}
	drawBearing(e) {
		let t = this.querySelector("canvas"), n = new d(t), r = e.seat_footprints_mm[0], i = e.bottom_seat_mm, a = Math.min(...r.map((e) => e[0])), o = Math.max(...r.map((e) => e[0])), s = Math.min(...r.map((e) => e[1])), c = (a + o) / 2, l = (e, t) => n.addLayer(e, t, { showEdges: !1 }), u = l("seat", [
			.86,
			.45,
			.24
		]), f = l("arch", [
			.69,
			.68,
			.6
		]), p = l("pier", [
			.39,
			.59,
			.48
		]);
		for (let t of e.parts) {
			if (t.material !== "concrete") continue;
			let e = t.polygon_mm.every(([e]) => e >= a && e <= o);
			M.prism(n, e ? u : f, t);
		}
		let m = l("wall-context", [
			.77,
			.79,
			.72
		]), h = [
			[
				a - e.bearing_length_mm,
				a,
				m
			],
			[
				a,
				o,
				p
			],
			[
				o,
				o + e.bearing_length_mm,
				m
			]
		];
		for (let t of I.floor2.mesh_prisms) if (t.wall_id === e.wall_id && t.material === "aac") for (let [e, r, a] of h) {
			let o = M.clip(M.clip(t.polygon_mm, [
				1,
				0,
				-e
			]), [
				-1,
				0,
				r
			]);
			if (!(o.length < 3 || M.area(o) < 1e-5)) for (let e of rt({
				...t,
				polygon_mm: o
			}, i)) e.polygon_mm.some((t) => M.z(e.bottom_plane, t) < M.z(e.top_plane, t) - 1e-5) && M.prism(n, a, e);
		}
		let g = this.querySelector(".bearing-dimension path"), _ = this.querySelectorAll(".bearing-dimension circle"), v = this.querySelector(".bearing-size");
		return n.onStats = () => {
			if (!t.clientWidth || !n.vp) return;
			let e = (e, t) => n.project([
				e,
				s,
				t
			]), [r, c] = [a, o].map((t) => e(t, i)), [l, u] = [a, o].map((t) => e(t, i - 120)), d = (e) => e.slice(0, 2).join(" ");
			g.setAttribute("d", `M${d(r)} L${d(l)} L${d(u)} L${d(c)}`), [r, c].forEach((e, t) => {
				_[t].setAttribute("cx", e[0]), _[t].setAttribute("cy", e[1]);
			}), v.style.left = (l[0] + u[0]) / 2 + "px", v.style.top = (l[1] + u[1]) / 2 + "px";
		}, n.homeView = {
			target: [
				c,
				s,
				i + 65
			],
			span: 1320,
			yaw: .32,
			pitch: 1.33
		}, n.home(), n.commit(), n;
	}
});
var qu = {}, Ju = null, Yu = /* @__PURE__ */ new Map();
function Xu(e, t) {
	return t ? e.lintel_envelopes?.find((e) => e.opening_ids.includes(t.id)) || e.lintels?.runs.find((e) => e.opening_id === t.id) : null;
}
async function Zu(e) {
	let { level: t, wallId: n, openingId: r } = qu, i = t === "floor2", a = I[t], o = Xu(a, a.openings.find((e) => e.id === r)), s = {
		lintel: () => i ? mn(o.id) : Ze(o.id),
		bearing: () => i ? Sn() : _e(n),
		belt: () => vn(),
		junction: () => i ? xn(n) : Qe(n),
		vents: () => ae(),
		materials: () => Fu(t)
	};
	if (Object.hasOwn(s, e) && (e !== "lintel" || o) && (Ju = e, history.state?.masonryCard !== e && history.pushState({
		...history.state,
		masonryCard: e
	}, ""), await s[e](), history.state?.masonryCard === e && !B("masonry-desk"))) {
		let e = document.createElement("button");
		e.textContent = "← К выбранной стене", e.onclick = () => history.back(), B("dialog-body").firstElementChild.prepend(e);
	}
}
function Qu(e, t, n) {
	let r = (e, t, n) => {
		let [r, i, a, o] = e.map(Number);
		return `<rect x="${r}" y="${-o}" width="${a - r}" height="${o - i}" class="${n}" data-locate="${V(t)}"/>`;
	};
	return `<svg viewBox="-1200 -16600 16500 17700" role="img" aria-label="План этажа. Выбрана стена ${V(t.label)}">
  ${e.walls.map((e) => r(e.bounds_mm, e.id, e === t ? "chosen-wall" : "wall")).join("")}
  ${e.openings.map((e) => {
		let t = e.bounds_mm;
		return r([
			t[0],
			t[1],
			t[3],
			t[4]
		], e.id, e === n ? "chosen-opening" : "opening");
	}).join("")}
  ${n ? `<circle cx="${(+n.bounds_mm[0] + +n.bounds_mm[3]) / 2}" cy="${-(+n.bounds_mm[1] + +n.bounds_mm[4]) / 2}" r="430"/>` : ""}
 </svg>`;
}
function $u(e, t, n, r) {
	let i = t.bounds_mm.map(Number), a = t.axis, o = 1 - a, s = e.pieces.filter((e) => e.wall_id === t.id).flatMap((e) => n ? [e] : f.stairPatches(e.bounds_mm, t.id, r)).map((e) => `<polygon points="${e.polygon_mm.map((e) => `${e[a] - i[a]},${e[o] - i[o]}`).join(" ")}"/>`).join(""), c = `Ряд ${e.index} · ${U(e.z_mm)}…${U(e.top_mm)} мм`;
	return `<figure><figcaption>${c}</figcaption>${s ? `<svg role="img" aria-label="Раскладка в плане, ${c}" preserveAspectRatio="none" viewBox="0 0 ${i[a + 2] - i[a]} ${i[o + 2] - i[o]}">${s}</svg>` : "<small>Участки блоков в этом ряду отсутствуют.</small>"}</figure>`;
}
function ed(e, t, n) {
	if (t.material === "frame") return "Каркасная перегородка. Блочная порядовка для неё отсутствует.";
	let r = e.masonry_takeoff, i = n ? r : r.variants.find((e) => e.stair_variant === k.stairVariant), a = i.walls.find((e) => e.wall_id === t.id);
	if (!a) return "Материалы участка уточняются.";
	let o = !n && t.id === "boiler" ? i.landing_shared_masonry.accounted_m3 : {}, s = Number(a.net_blocks_m3) - (o.net_blocks_m3 || 0);
	return `${t.material_status === "unconfirmed" ? "Материал уточняется · в модели газобетон" : "Газобетон"} · толщина ${U(a.thickness_mm)} мм. Блоки по обмеру стены до выборки штраб — ${U(s, 8)} м³. ${n ? "" : "Вариант Лм 1 · " + V(Mr().label) + "."}`;
}
function td() {
	let e = Ju;
	Ju = null;
	let t = history.state?.masonrySelection || qu, n = t.level || (J === "floor2" ? "floor2" : "floor1");
	K("", "Стены, ряды и проёмы", "<section id=\"masonry-desk\">\n  <div class=\"mason-pick\"><div class=\"mason-fields\">\n   <label>Этаж<select id=\"mason-level\"><option value=\"floor1\">Первый этаж</option><option value=\"floor2\">Мансарда</option></select></label>\n   <label>Стена<select id=\"mason-wall\"></select></label>\n   <label>Проём по марке на этаже<select id=\"mason-opening\"></select></label>\n  </div><div id=\"mason-plan\"></div></div>\n  <div id=\"mason-bearing\"></div>\n  <section id=\"mason-course\"><div class=\"mason-step\"><label>Ряд<select id=\"mason-row\"></select></label><button id=\"mason-prev\" aria-label=\"Предыдущий ряд\">←</button><button id=\"mason-next\" aria-label=\"Следующий ряд\">→</button></div>\n  <div id=\"mason-strips\" aria-live=\"polite\"></div><small id=\"mason-params\"></small></section>\n  <section id=\"mason-context\"></section></section>\n  ");
	let r = B("mason-level"), i = B("mason-wall"), a = B("mason-opening"), o = B("mason-row"), s = (e, t) => `<option value="${V(e)}">${V(t)}</option>`, c, l, u, d;
	function p(e, t, n) {
		if (c = r.value === "floor2", l = I[r.value], !Yu.has(l)) {
			let e = c ? M.upperCourses : f.courses;
			Yu.set(l, e(l, l.masonry_takeoff.parameters).rows);
		}
		u = Yu.get(l), d = c ? null : gl(), i.innerHTML = l.walls.map((e) => s(e.id, e.label)).join(""), a.innerHTML = s("", "Без выбранного проёма") + l.openings.map((e) => {
			let t = l.walls.find((t) => t.id === e.wall_id).axis;
			return s(e.id, `${e.label} · ${t ? "Y" : "X"} ${U(+e.bounds_mm[t])} мм`);
		}).join(""), o.innerHTML = u.map((e) => s(e.index, e.index)).join(""), o.value = u[n - 1] ? n : 1;
		let p = l.walls.find((t) => t.id === e) || l.walls[0];
		i.value = p.id, a.value = l.openings.some((e) => e.wall_id === p.id && e.id === t) ? t : t === "" ? "" : l.openings.find((e) => e.wall_id === p.id)?.id || "", m();
	}
	function m() {
		let e = l.walls.find((e) => e.id === i.value), t = l.openings.find((e) => e.id === a.value), n = Number(o.value), s = Xu(l, t);
		qu = {
			level: r.value,
			wallId: e.id,
			openingId: a.value,
			row: n
		}, history.replaceState({
			...history.state,
			masonrySelection: qu
		}, ""), B("mason-plan").innerHTML = Qu(l, e, t), B("mason-course").hidden = e.material === "frame", B("mason-prev").disabled = n === 1, B("mason-next").disabled = n === u.length;
		let f = n === 1 ? [u[0], u[1]] : [u[n - 2], u[n - 1]];
		B("mason-strips").innerHTML = f.filter(Boolean).map((t) => $u(t, e, c, d)).join("");
		let p = l.masonry_takeoff.parameters;
		B("mason-params").textContent = `Расчётная раскладка вдоль ${e.axis ? "Y" : "X"}. Блок ${U(p.length)} × ${U(p.height)} мм, шов ${U(p.joint)} мм, первая постель ${U(p.bed)} мм.${c ? " Показаны контуры фрагментов под скатами." : ""}`;
		let m = c ? s : l.lintel_takeoff.rows.find((e) => e.lintel_id === s?.id), h = (e, t) => `<button class="${e === "lintel" ? "button-primary" : "button-secondary"}" data-masonry-card="${e}">${V(t)}</button>`, g = B("mason-bearing");
		g.firstElementChild?.dataset.run !== s?.id && (g.innerHTML = s?.id === "lintel-upper-w9" ? `<pr5-bearing data-run="${V(s.id)}"></pr5-bearing>` : ""), B("mason-context").innerHTML = `${t ? `<h3>${V(t.label)}</h3>
   ${m ? `<p>${V(m.mark)} · бетон по модели ${U(m.concrete_m3, 8)} м³${m.bearing_length_mm != null && s.id !== "lintel-upper-w9" ? ` · опирание по ${U(m.bearing_length_mm)} мм` : ""}</p>
   ${s.opening_ids?.length > 1 ? `<p>Общая перемычка: ${s.opening_ids.map((e) => V(l.openings.find((t) => t.id === e).label)).join(" и ")}.</p>` : ""}
   <div class="mason-links">${h("lintel", m.mark + " · карточка перемычки")}${G("house_2", c ? 17 : 16, c ? "КЖ-12 · схема перемычек" : "КЖ-11 · схема перемычек")}${s.arch ? G("house_2", 18, "КЖ-13 · арка") : ""}</div>` : "<p>В модели отдельная перемычка для проёма не назначена.</p>"}` : ""}
   <h3>${V(e.label)}</h3><p>${ed(l, e, c)}</p>
   <details class="desk-group"><summary>Планы и разрезы стены</summary><div class="mason-links">${G("house_1", c ? 5 : 4, c ? "АР-4 · план стен" : "АР-3 · план стен")}${G("house_1", c ? 7 : 6, c ? "АР-6 · марки" : "АР-5 · марки")}${G("house_1", 10, "АР-9 · разрез 1–1")}${G("house_1", 11, "АР-10 · разрез 2–2")}</div></details>
   <details class="desk-group"><summary>Опирание, примыкания и материалы</summary><div class="mason-links">${!c || e.material === "frame" ? h("bearing", "Опирание " + (c ? "перегородок" : "стены")) : h("belt", "Монолитный пояс Мп 2")}${c ? h("junction", "Примыкания мансарды") : ""}${h("vents", "Вентблоки и каналы")}${h("materials", "Материалы этажа")}</div></details>`;
	}
	function h() {
		a.value = l.openings.find((e) => e.wall_id === i.value)?.id || "", m();
	}
	function g() {
		let e = l.openings.find((e) => e.id === a.value);
		e && (i.value = e.wall_id), m();
	}
	if (r.value = n, r.onchange = () => p(), i.onchange = h, a.onchange = g, o.onchange = m, B("mason-prev").onclick = () => {
		o.selectedIndex--, m();
	}, B("mason-next").onclick = () => {
		o.selectedIndex++, m();
	}, B("mason-plan").onclick = (e) => {
		let t = e.target.closest("[data-locate]")?.dataset.locate;
		l.openings.some((e) => e.id === t) ? (a.value = t, g()) : l.walls.some((e) => e.id === t) && (i.value = t, h());
	}, B("mason-context").onclick = (e) => {
		let t = e.target.closest("[data-masonry-card]");
		t && Zu(t.dataset.masonryCard);
	}, p(t.wallId, t.openingId, t.row), e && !history.state?.masonryCard) {
		let t = B("mason-context").querySelector(`[data-masonry-card="${e}"]`), n = t?.closest("details");
		n && (n.open = !0), t?.focus();
	}
}
function nd(e) {
	let t = A(), n = Mr(), r = n.flights.find((e) => e.id === "upper"), [i, a, o, s] = t.opening.bounds_mm.map(Number), [c, l] = r.y_bounds_mm.map(Number), u = (c + l) / 2, [, , , d, , f] = r.steps.at(-1).bounds_mm.map(Number), p = Number(I.slab2.bottom_mm), m = Number(I.slab2.top_mm), h = (f + p) / 2, g = o - d, _ = I.slab2.variants.find((e) => e.id === I.slab2.default_variant).opening.bounds_mm.map(Number), v = e ? 1.2 : .6, y = (e) => 196 + (e - _[2]) * v, b = (e) => 102 - (e - h) * v, x = t.disjoint_rectangles_mm.map((e) => e.map(Number)).filter(([, e, , t]) => e <= u && u < t), S = (e, t) => `<circle class="joint-end" cx="${e}" cy="102" r="2.5"><title>${t}</title></circle>`, C = g === 0 ? "0 мм · грани совпадают" : U(Math.abs(g)) + " мм к " + (g > 0 ? "востоку" : "западу"), w = U(o) + " − " + U(d) + " = " + (g > 0 ? "+" : "") + U(g) + " мм", T = "Вид с юга на север · восток справа", E = g === 0 ? S(y(d), "Общая точка двух граней") : `<line class="joint-measure" x1="${y(d)}" x2="${y(o)}" y1="102" y2="102"/>${S(y(d), "Конец марша")}${S(y(o), "Кромка проёма")}`, D = `<svg id="joint-section" role="img" aria-label="Сечение модели. ${T}. ${C}" viewBox="0 0 360 200">
  ${x.map(([e, , t]) => `<rect class="joint-slab" x="${y(e)}" y="${b(m)}" width="${(t - e) * v}" height="${(m - p) * v}"/>`).join("")}
  <polygon class="joint-stair" points="${r.profile_xz_mm.map(([e, t]) => y(e) + "," + b(t)).join(" ")}"/>
  <text class="joint-body-label" x="54" y="${Math.max(32, b(f) + 24)}">Лм 1</text>
  <text class="joint-body-label" x="294" y="${Math.max(22, b(m) + 22)}">Пм 1</text>
  <path class="joint-leader" d="M${y(d)},102 l-15,24 H24"/>
  <text class="joint-face-label" x="24" y="144">${g === 0 ? "Общая грань" : "Конец марша"}</text>
  ${g === 0 ? "" : `<path class="joint-leader" d="M${y(o)},102 l15,-24 H340"/><text class="joint-face-label" x="340" y="71" text-anchor="end">Кромка проёма</text>`}
  ${E}
 </svg>`, O = .052, ee = (e) => 32 + (e - _[0]) * O, te = (e) => 23 + (_[3] - e) * O, ne = (e, t, n, r) => `x="${ee(e)}" y="${te(r)}" width="${(n - e) * O}" height="${(r - t) * O}"`, re = Number(I.axis_view_variant.x[3]), ie = `<svg class="joint-plan" role="img" aria-label="Место сечения на плане проёма, через середину верхнего марша" viewBox="0 0 268 174">
  <rect class="joint-opening" ${ne(i, a, o, s)}/>
  ${n.flights.flatMap((e) => e.steps.map((e) => {
		let [t, n, , r, i] = e.bounds_mm.map(Number);
		return "<rect class=\"joint-plan-tread\" " + ne(t, n, r, i) + "/>";
	})).join("")}
  <path class="joint-axis" d="M${ee(re)},18 V155"/><text x="${ee(re)}" y="169" text-anchor="middle">3</text>
  <path class="joint-cut" d="M12,${te(u)} H249 M15,${te(u)} v-17 m-4,6 l4,-6 4,6 M246,${te(u)} v-17 m-4,6 l4,-6 4,6"/>
  <circle class="joint-end" cx="${ee(d)}" cy="${te(u)}" r="3"/>
 </svg>`, ae = t.id === "upper_chain" ? kf("opening-upper-chain", "КЖ-7 · верхняя цепь") : "";
	return `<section id="joint-inspection" aria-label="Примыкание верхнего марша">
  <div class="joint-heading"><div><small>Лм 1 / Пм 1 · обмер модели</small><h3>${C}</h3></div>
  <button type="button" id="joint-zoom" aria-pressed="${e}">Масштаб ×2</button></div>
  <div class="joint-views"><figure>${D}<figcaption>Сечение модели · ${T}</figcaption></figure>
  <figure>${ie}<figcaption>План · Y = ${U(u)} мм от оси А</figcaption></figure></div>
  <p class="joint-formula">X кромки − X конца марша<br><strong>${w}</strong> <small>отсчёт X от оси 1</small></p>
  <div class="slab-links">${ae}${kf("opening-lower-chain", "КЖ-7 · нижняя цепь")}${kf("flight-chains", "КЖ-15 · цепи маршей")}</div>
 </section>`;
}
var rd = {
	slab: {
		label: "Плита Пм 1",
		layer: "slab2"
	},
	opening: { label: "Лестничный проём" },
	belt: {
		label: "Пояс Мп 1",
		layer: "belt1Concrete"
	},
	lower: {
		label: "Нижний марш",
		layer: "stairsLower"
	},
	landing: {
		label: "Площадка",
		layer: "stairLanding"
	},
	upper: {
		label: "Верхний марш",
		layer: "stairsUpper"
	}
}, id = "slab";
function ad(e) {
	let t = A(), n = Mr(), r = Ir(), [i, a, o, s] = t.opening.bounds_mm.map(Number), c = (...e) => e.map((e) => U(e)).join(" × ") + " мм", l = (e, t) => G("house_2", e, t), u = l(12, "КЖ-7 · план проёма"), d = l(20, "КЖ-15 · опалубка и сечения"), f = n.flights.find((t) => t.id === e), p, m, h, g;
	if (f) {
		let e = f.profile_xz_mm, t = e.map((e) => e[0]), n = e.map((e) => e[1]), r = Math.max(...t) - Math.min(...t), i = Math.max(...n) - Math.min(...n);
		p = "<svg role=\"img\" aria-label=\"Продольный профиль марша по модели\" viewBox=\"" + [
			Math.min(...t) - 90,
			-Math.max(...n) - 90,
			r + 180,
			i + 180
		].join(" ") + "\"><polygon class=\"slab-profile\" points=\"" + e.map(([e, t]) => e + "," + -t).join(" ") + "\"/></svg>", m = "Лм 1 · продольный профиль бетона", h = [
			["Длина по плану", U(f.plan_run_mm) + " мм"],
			["Ширина по бетону", U(f.y_bounds_mm[1] - f.y_bounds_mm[0]) + " мм"],
			["Проступи", U(f.tread_count) + " шт."]
		], g = d + G("house_1", 10, "АР-9 · разрез 1–1");
	} else {
		let f = I.floor1.belt1, _ = n.landing, v = ([e, t, n, r]) => "<rect x=\"" + e + "\" y=\"" + -r + "\" width=\"" + (n - e) + "\" height=\"" + (r - t) + "\"/>", y = e === "slab" || e === "belt", b = e === "belt" ? f.concrete_boxes_mm.map(([e, t, , n, r]) => [
			e,
			t,
			n,
			r
		]) : t.disjoint_rectangles_mm, x = [
			i - 650,
			-s - 400,
			o - i + 1300,
			s - a + 800
		];
		if (y) {
			let e = b.flatMap((e) => [+e[0], +e[2]]), t = b.flatMap((e) => [+e[1], +e[3]]);
			x = [
				Math.min(...e) - 150,
				-Math.max(...t) - 150,
				Math.max(...e) - Math.min(...e) + 300,
				Math.max(...t) - Math.min(...t) + 300
			];
		}
		if (p = "<svg role=\"img\" aria-label=\"Положение лестничного проёма в плане\" viewBox=\"" + x.join(" ") + "\"><g class=\"slab-plan-body\">" + b.map(v).join("") + "</g><g class=\"slab-hole\">" + v([
			i,
			a,
			o,
			s
		]) + "</g><polygon class=\"slab-landing\" points=\"" + _.polygon_mm.map(([e, t]) => e + "," + -t).join(" ") + "\"/></svg>", m = e === "belt" ? "План бетона Мп 1 у проёма" : "План Пм 1 · контур проёма и площадка", e === "slab") h = [
			["Толщина", U(I.slab2.top_mm - I.slab2.bottom_mm) + " мм"],
			["Площадь за вычетом проёмов", U(t.net_area_m2, 8) + " м²"],
			["Объём плиты", U(t.flat_volume_m3, 8) + " м³"]
		], g = u + l(13, "КЖ-8 · ведомость Пм 1");
		else if (e === "opening") h = [["Проём в плане", c(o - i, s - a)], ["От конца верхнего марша до восточной кромки", "<button type=\"button\" id=\"joint-open\" aria-label=\"Открыть сечение модели, " + U(r.upper_end_to_opening_east_mm) + " мм\">" + U(r.upper_end_to_opening_east_mm) + " мм</button>"]], g = u + d;
		else if (e === "belt") {
			let e = f.contacts.find((e) => e.variant_id === t.id);
			h = [["Бетон пояса", U(f.concrete_volume_m3, 8) + " м³"], ["Контакт с плитой", U(e.slab_on_belt_area_m2, 8) + " м²"]], g = l(14, "КЖ-9 · опалубка и сечения") + u;
		} else {
			let e = _.bounds_mm.map(Number);
			h = [
				["Толщина площадки", U(e[5] - e[2]) + " мм"],
				["Площадь под плитой", U(r.landing_under_slab_area_m2, 8) + " м²"],
				["От бетона площадки до низа плиты", U(r.vertical_distance_bare_landing_to_slab_bottom_mm) + " мм"]
			], g = d + G("house_1", 10, "АР-9 · разрез 1–1");
		}
	}
	return "<figure>" + p + "<figcaption>" + m + "</figcaption></figure><section><h3>" + rd[e].label + "</h3><small>Обмер выбранного варианта модели</small><dl>" + h.map(([e, t]) => "<div><dt>" + e + "</dt><dd>" + t + "</dd></div>").join("") + "</dl><div class=\"slab-links\">" + g + "</div></section>";
}
function od(e) {
	let { layer: t, label: n } = rd[e], r = q?.layers.get(t);
	if (!r) return;
	let i = q.hitTargets.filter((e) => e.layer === t).map((e) => e.points), a = [], o = r.rulerEdges;
	for (let e = 0; e < o.length; e += 12) {
		let t = (e) => [
			0,
			1,
			2
		].map((t) => o[e + t] * 1e3);
		a.push([t(e), t(e + 6)]);
	}
	gt({
		title: n,
		sheets: [["house_2", e === "slab" ? 12 : e === "belt" ? 14 : 20]],
		source: "Геометрия бетона · " + (t === "slab2" || e === "belt" ? A().label : Mr().label),
		faces: i,
		outlines: a.length ? a : void 0,
		color: r.color
	});
}
function sd() {
	Nf(), Z("stairs", () => {
		_t();
		let e = I.floor1.belt1, t = I.slab2.outer_polygon_mm.concat([...e.concrete_boxes_mm, ...e.xps_boxes_mm].flatMap(([e, t, , n, r]) => [[e, t], [n, r]])), n = t.map((e) => +e[0]), r = t.map((e) => +e[1]), i = Math.min(...Mr().flights.flatMap((e) => e.profile_xz_mm.map((e) => e[1]))), a = Number(I.slab2.top_mm), o = Math.max(...n) - Math.min(...n), s = Math.max(...r) - Math.min(...r), c = q;
		c.target = [
			Math.min(...n) + o / 2,
			Math.min(...r) + s / 2,
			(i + a) / 2
		];
		let l = Math.abs(Math.cos(c.yaw)) * o + Math.abs(Math.sin(c.yaw)) * s, u = Math.cos(c.pitch) * (Math.abs(Math.sin(c.yaw)) * o + Math.abs(Math.cos(c.yaw)) * s) + Math.sin(c.pitch) * (a - i);
		c.span = 1.12 * Math.max(u, l * c.canvas.clientHeight / c.canvas.clientWidth), c.request();
	});
}
function cd() {
	return history.state?.slabLedger || history.pushState({
		...history.state,
		slabLedger: !0
	}, ""), Fu("structure");
}
function ld() {
	let e = history.state?.slabSelection, t = !!e?.jointSection, n = !!e?.jointZoom, r = e && (k.stairVariant !== e.stair || k.slabVariant !== "lower_chain");
	e && (k.stairVariant = e.stair, k.slabVariant = "lower_chain", id = e.element), r && Z("stairs"), K("", "Плита, проём и марши", `<div id="slab-desk">
  <button type="button" id="joint-back" hidden>← К карточке проёма</button>
  <label class="slab-nav">Элемент сборки<select id="slab-element-choice" size="3">${Object.entries(rd).map(([e, { label: t }]) => "<option value=\"" + e + "\">" + t + "</option>").join("")}</select></label>
  <div id="slab-element-view" aria-live="polite"></div>
  <div class="slab-links"><button class="button-primary" id="slab-isolate">Осмотреть элемент в 3D</button><button id="slab-assembly">Вся сборка в 3D</button><button id="slab-ledger">Материалы этапа</button></div>
  <fieldset><legend>Привязка маршей</legend>
   <label>Марши Лм 1<select id="desk-flights">${((e, t) => e.map((e) => "<option value=\"" + V(e.id) + "\" " + (e.id === t ? "selected" : "") + ">" + V(e.label) + "</option>").join(""))(I.stairs.variants, k.stairVariant)}</select></label></fieldset>
  </div>`);
	function i() {
		B("slab-element-choice").value = id, B("dialog-title").textContent = t ? "Примыкание Лм 1 к Пм 1" : "Плита, проём и марши", B("slab-desk").classList.toggle("inspecting-joint", t), B("joint-back").hidden = !t, B("slab-element-view").innerHTML = t ? nd(n) : ad(id), B("slab-isolate").hidden = !rd[id].layer, history.replaceState({
			...history.state,
			slabSelection: {
				jointSection: t,
				jointZoom: n,
				element: id,
				slab: k.slabVariant,
				stair: k.stairVariant
			}
		}, "");
	}
	B("slab-element-view").onclick = (e) => {
		e.target.closest("#joint-open") ? (t = !0, n = !1, i(), B("joint-back").focus()) : e.target.closest("#joint-zoom") && (n = !n, i(), B("joint-zoom").focus({ preventScroll: !0 }));
	}, B("joint-back").onclick = () => {
		t = !1, i(), B("joint-open").focus();
	}, B("slab-element-choice").onchange = (e) => {
		id = e.target.value, i();
	}, B("desk-flights").onchange = () => {
		k.stairVariant = B("desk-flights").value;
		let e = J === "stairs" && q ? {
			target: [...q.target],
			span: q.span,
			yaw: q.yaw,
			pitch: q.pitch,
			pan: [...q.pan]
		} : null;
		Z("stairs", () => {
			e && (Object.assign(q, e), q.request());
		}), i();
	}, B("slab-isolate").onclick = () => od(id), B("slab-assembly").onclick = sd, B("slab-ledger").onclick = cd, i();
}
function ud() {
	let e = I.roof_detail_catalog || I.roof_details, t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = xf(n.source_id, n.pdf_page).sheet;
		t.has(e) || t.set(e, []), t.get(e).push(n);
	}
	let n = [...t].map(([e, t]) => `<optgroup label="${V(e)}">${t.map((e) => `<option value="${V(e.id)}">${V(xt(e))}</option>`).join("")}</optgroup>`).join("");
	K("", "Узлы и слои крыши", `<div id="roof-desk">
  <label for="roof-catalog-choice">Узел в 3D · ${e.length}</label>
  <select id="roof-catalog-choice">${n}</select>
  <p id="roof-catalog-source"></p>
  <button class="button-primary" id="roof-catalog-open">Открыть узел в 3D</button>
  <details class="desk-group"><summary>Слои покрытия</summary>
  <div class="buttons-row"><button data-roof-takeoff>Состав и обмер слоёв</button><button data-roof-batten-takeoff>Обрешётка и контробрешётка</button></div></details>
  </div>`);
	let r = B("roof-catalog-choice");
	r.value = history.state?.roofChoice || e[0].id;
	let i = () => {
		let t = e.find((e) => e.id === r.value), n = ["north-dormer-transfer", "east-post14-head"].includes(t.id), i = I.roof_detail_revisions[t.id] && t.id !== "ok11-frame";
		B("roof-catalog-source").textContent = xf(t.source_id, t.pdf_page).sheet + " · " + (n ? "Архивная примерка прежней опоры" : i ? "Локальная примерка до переноса коньков по КД-2" : "Лист привязки узла"), history.replaceState({
			...history.state,
			roofChoice: t.id
		}, "");
	};
	r.onchange = i, i(), B("roof-catalog-open").onclick = () => {
		history.pushState({
			...history.state,
			roofCatalogNode: r.value
		}, ""), Ct(r.value);
	};
}
function dd(e) {
	let t = [];
	if (e.id === "rafter-ok11-head") return ["roof-window17-short-rafter"];
	let n = I.roof_frame.lvl_stock_takeoff.rows.find((t) => t.member_id === e.id);
	if (n?.status !== "current_frame" && (/^\d+$/.test(e.position) || ["bed", "tie"].includes(e.position)) && t.push("timber-" + e.position), n && t.push("roof-lvl-" + e.id), (e.family === "counter" || e.family === "battens") && t.push("roof-batten-" + e.family), e.position === "garage-rafter47") {
		let n = I.roof_frame.garage_rafter47_hanger_takeoff.rows.find((t) => t.parts.some((t) => "rafter-47-hanger-" + t.id === e.id));
		n && t.push("roof-rafter47-hanger-" + n.id);
	}
	return t;
}
function fd(e) {
	let t = dd(e), n = {
		rafters: ["eave", "Опирание стропила"],
		diagonals: ["diagonal", "Стык с рядовыми стропилами"],
		ties: ["tie", "Крепление затяжки"],
		posts: ["post", "Опора стойки"],
		purlins: ["ridge", "Коньковый узел"]
	}[e.family];
	return `<div class="roof-member-links">
  ${G("house_2", 22, "КД-2 · расположение")}
  ${e.position === "garage-rafter47" ? `<button data-roof-detail="${V(I.roof_frame.garage_rafter47_detail)}" data-roof-detail-part="${V(e.id.slice(17))}">Подвес № 47 в сборе</button>` : ""}
  ${n ? `<button data-roof-detail="${n[0]}">${n[1]} · типовой узел</button>` : ""}
  ${t.length ? `<button data-roof-member-material="${V(e.id)}">Строки ведомости</button>` : ""}</div>`;
}
document.addEventListener("click", (e) => {
	let t = e.target.closest("[data-roof-member-material]");
	if (!t) return;
	let n = fa(t.dataset.roofMemberMaterial);
	z(["material-ledger"], () => {
		let e = I.material_ledger, t = dd(n).map((t) => e.rows.find((e) => e.id === t));
		K("КРЫША · ВЕДОМОСТЬ", ma(n), t.map((t) => {
			let n = (e) => String(e).replace(".", ","), r = t.minimum === null ? "Уточняется" : n(t.minimum) + (t.maximum === t.minimum ? "" : "…" + n(t.maximum)) + " " + vf(t.unit);
			return `<section class="roof-material-row" data-roof-row="${V(t.id)}"><small>${V(t.scope)} · ${V(e.basis[t.basis])}</small>
    <h3>${V(t.label)}</h3><strong>${r}</strong>
    ${t.variant ? `<p>${V(t.variant)}</p>` : ""}<p>${V(t.method)}</p>
    <div class="buttons-row">${t.sheets.map(([e, t]) => G(e, t)).join("")}</div></section>`;
		}).join(""));
	});
});
var pd = {
	slab: "От грани плиты",
	xps: "От грани вертикального XPS",
	plinth: "От ростверка с подрезкой по плите"
};
function md() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.apron_study, t = e.dimensions, n = (e) => U(e, 7);
		K("КЖ-1 / КЖ-3 / КЖ-4 / АР-11", "Утепление цоколя и отмостки", `
   <p>КЖ-1 задаёт полосу ${W("foundation.apron.width", U(t.width_mm) + " мм")}. По КЖ-3 вертикальный XPS ${W("foundation.Фм1.vertical_xps_thickness", U(t.vertical_xps_mm) + " мм")}, горизонтальный ${W("foundation.apron.xps_build_up", "2 × 50 мм")}. Ниже три примерки на действующем контуре Фм 1.</p>
   <div class="table-wrap"><table><thead><tr><th>Откуда отложены 1000 мм</th><th>Полоса, м²</th><th>Внутри Фм 1, м²</th><th>Убрано под вертикальный XPS, м²</th><th>Чистая площадь, м²</th><th>XPS в отмостке, м³</th><th>Весь XPS, м³</th><th>Разница с КЖ-4, м³</th></tr></thead><tbody>
   ${e.variants.map((e) => `<tr><th><button data-apron-variant="${e.id}">${pd[e.id]} · 3D</button></th><td>${n(e.nominal_area_m2)}</td><td>${n(e.slab_exclusion_m2)}</td><td>${n(e.xps_exclusion_m2)}</td><td>${n(e.net_area_m2)}</td><td>${n(e.xps_m3)}</td><td>${n(e.total_xps_m3)}</td><td>${n(e.delta_issued_m3)}</td></tr>`).join("")}</tbody></table></div>
   <p>В исходной КЖ-4 указано ${W(e.issued_fact_id, e.issued_xps_m3 + " м³")}. В приложенных 3D-видах оранжевым показан XPS по бетону, двумя оттенками зелёного — плиты отмостки. Красным отмечена часть полосы от ростверка, попавшая внутрь Фм 1 в плане.</p>
   <h3>Вертикальный XPS</h3>
   <div class="table-wrap"><table><thead><tr><th>Грань</th><th>Отметки, м</th><th>Длина, м</th><th>Поверхность бетона, м²</th><th>Объём XPS, м³</th></tr></thead><tbody>
   ${e.vertical.map((e) => `<tr><th>${e.id === "slab" ? "Плита" : "Ростверк"}</th><td>${e.z_mm.map((e) => U(Number(e) / 1e3)).join("…")}</td><td>${n(e.edge_length_m)}</td><td>${n(e.concrete_face_m2)}</td><td>${n(e.model_volume_m3)}</td></tr>`).join("")}</tbody></table></div>
   <p>Из полосы у ростверка вычтены разрывы шириной ${e.vertical_openings.map((e) => U(e.length_mm)).join(" и ")} мм. Площадь бетонной грани дана для обмера. Контакт с грунтом, объёмы асфальтобетона и щебня, уклоны, стыки у входов, раскрой и дренаж требуют привязки.</p>
   <button data-apron-profile>Уклон и профиль по АР-11</button>
   <button data-plinth-finish>Обмер каменной отделки цоколя</button>
   <button data-foundation-waterproofing>Гидроизоляция Фм 1</button>
   <button data-garage-drain>Водоотвод у ворот</button>
   ${e.reference_sheets.map(([e, t, n]) => G(e, t, n)).join("")}`);
	});
}
function hd(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let t = q, n = I.foundation.apron_study, r = n.variants.find((t) => t.id === e);
		for (let e of t.layers.values()) e.visible = ["slab", "beams"].includes(e.id);
		let i = (e, n, r, i) => {
			for (let a of n) {
				let [n, o, s, c] = a.map(Number);
				t.box(e, n, o, r, s, c, i, e.id, !1);
			}
			t.commitLayer(e);
		}, a = X(t, "apronVertical", {
			showEdges: !1,
			order: 12
		});
		for (let e of n.vertical) {
			let [n, r] = e.z_mm.map(Number);
			for (let i of e.rectangles_mm) {
				let [e, o, s, c] = i.map(Number);
				t.box(a, e, o, n, s, c, r, "apronVertical", !1);
			}
		}
		t.commitLayer(a);
		let o = Number(n.dimensions.horizontal_layer_mm), s = Number(n.dimensions.display_upper_z_mm);
		if (i(X(t, "apronTop", {
			showEdges: !1,
			order: 11
		}), r.rectangles_mm, s - o, s), i(X(t, "apronBottom", {
			showEdges: !1,
			order: 10
		}), r.rectangles_mm, s - 2 * o, s - o), r.excluded_by_slab_mm.length) {
			let e = X(t, "apronExclusion", {
				showEdges: !1,
				opacity: .8,
				order: 14
			});
			for (let n of r.excluded_by_slab_mm) t.face(e, Fo(n.map(Number)).map((e) => [...e, s + 8]), [
				0,
				0,
				1
			], e.id);
			t.commitLayer(e);
		}
		t.apronVariant = e, t.yaw = -.25, t.pitch = .47, t.span = 21600 * t.fitAspect(), t.labels = [], B("scene-title").textContent = "Примерка утепления Фм 1", B("scene-notice").textContent = pd[e] + ". Отметка горизонтального XPS условная и служит для сравнения геометрии.", Q(), t.request();
	});
}
var gd = {
	wall: "У совпадающей грани цоколя",
	edge: "Кромки площадок и углы"
};
function _d() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.apron_profile, t = e.levels_mm, n = (e) => Number(e / 1e3).toLocaleString("ru-RU", {
			minimumFractionDigits: 3,
			maximumFractionDigits: 3
		}) + " м", r = (e) => [
			"plan_m2",
			"surface_m2",
			"volume_m3"
		].map((t) => `<td>${U(e[t], 6)}</td>`).join("");
		K("АР-11 / КЖ-1 / КЖ-3", "Профиль отмостки по АР-11", `
   <p>Полоса ${W("foundation.apron.width", U(e.width_mm) + " мм")} от наружной грани XPS по плите. Верх у цоколя ${W("plinth.finish.apron_at_wall", n(t.inner_surface))}, у края ${W("plinth.finish.ground_elevation", n(t.outer_surface))}. Типовой уклон ${U(e.slope_percent)}%.</p>
   <div class="buttons-row"><button data-apron-profile-view="all">Весь контур в 3D</button><button data-apron-profile-view="slice">Профиль у цоколя в 3D</button></div>
   <div class="table-wrap"><table id="apron-profile-table"><thead><tr><th>Участок</th><th>В плане, м²</th><th>По уклону, м²</th><th>Конструкция над XPS, м³</th></tr></thead><tbody>
   ${Object.entries(e.groups).map(([e, t]) => `<tr><th>${gd[e]}</th>${r(t)}</tr>`).join("")}
   <tr><th>Всего</th>${r(e.totals)}</tr></tbody></table></div>
   <p>Толщина по АР-11 ${W("apron.thickness_range", e.thickness_mm.join("–") + " мм")}. Два слоя XPS по 50 мм лежат между ${n(t.xps_bottom)} и ${n(t.bearing)}. Их объём ${U(e.xps_m3, 6)} м³ уже учтён в варианте от грани вертикального XPS.</p>
   <p>У котельной покрытие вырезано по границе площадки. В варианте А отмостка продолжает уклон площадки от двери. Для участка предстоит уточнить конечные отметки и направление дальнейшего стока. Вынос XPS, толщины отдельных слоёв и швы требуют разработки.</p>
   <div class="dialog-links">${G("house_1", 12, "АР-11 · цокольный узел")}${G("house_2", 6, "КЖ-1 · указания")}${G("house_2", 8, "КЖ-3 · сечение 2–2")}</div>`);
	});
}
function vd(e) {
	let t = (e) => {
		let t = e.polygon_mm.map((t) => t[e.axis]);
		return [Math.min(...t), Math.max(...t)];
	}, n = e.pieces.filter((e) => e.category === "wall").reduce((e, n) => {
		let [r, i] = t(e), [a, o] = t(n);
		return i - r >= o - a ? e : n;
	}), [r, i] = t(n), a = (r + i) / 2, o = Number(n.start_face_mm), s = [o - n.sign * 740, o + n.sign * 1120].sort((e, t) => e - t), c = n.axis === 0 ? [
		a - 670,
		s[0],
		a + 670,
		s[1]
	] : [
		s[0],
		a - 670,
		s[1],
		a + 670
	], l = n.axis === 0 ? n.sign < 0 ? 0 : Math.PI : -n.sign * Math.PI / 2;
	return {
		bounds: c,
		polygon: Fo(c),
		yaw: l - .58
	};
}
function yd(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let t = q, n = I.foundation, r = n.apron_profile, i = r.levels_mm, a = n.apron_study.variants.find((e) => e.id === r.apron_variant), o = e === "slice" ? vd(r) : null, s = (e) => o ? vl(e, o.polygon) : e, c = (e, n) => X(t, e, {
			visible: !1,
			showEdges: !1,
			order: n
		}), l = c("apronVertical", 12), u = c("apronTop", 11), f = c("apronBottom", 10), p = {
			wall: c("apronProfileWall", 13),
			edge: c("apronProfileEdge", 13)
		}, m = (e, n, r, i, a = e.id) => {
			let o = s(n);
			o.length >= 3 && M.area(o) > .001 && M.prism(t, e, {
				polygon_mm: o,
				bottom_plane: r,
				top_plane: i
			}, a);
		}, h = (e) => [
			0,
			0,
			Number(e)
		], g = (e) => Fo(e.map(Number));
		for (let e of r.pieces) m(p[e.category], e.polygon_mm, e.bottom_plane, e.top_plane, p[e.category].id);
		for (let e of a.rectangles_mm) m(u, g(e), h(i.xps_joint), h(i.bearing)), m(f, g(e), h(i.xps_bottom), h(i.xps_joint));
		for (let e of n.apron_study.vertical) for (let t of e.rectangles_mm) m(l, g(t), ...e.z_mm.map(h));
		let _ = [
			l,
			u,
			f,
			...Object.values(p)
		];
		if (o) {
			let e = c("apronProfileConcrete", 9), t = n.slab.render_polygon_mm.map((e) => e.map(Number)), r = n.apron_study.vertical.find((e) => e.id === "slab").z_mm.map(h);
			for (let n of d.triangulate(t)) m(e, n.map((e) => t[e]), ...r);
			for (let t of n.plinth.disjoint_rectangles_mm) m(e, g(t), h(n.plinth.z_bottom_mm), h(n.plinth.z_top_mm));
			_.push(e);
		}
		for (let e of _) t.commitLayer(e);
		for (let [e, n] of Object.entries(p)) P(t, n.id, {
			title: "Отмостка · " + gd[e].toLowerCase(),
			status: "apron_profile_trial",
			facts: r.input_fact_ids,
			sheets: [
				["house_1", 12],
				["house_2", 6],
				["house_2", 8]
			],
			note: `По уклону ${U(r.groups[e].surface_m2, 6)} м². Над утеплителем ${U(r.groups[e].volume_m3, 6)} м³. Толщины отдельных слоёв открыты.`
		});
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		let v = /* @__PURE__ */ new Set([..._.map((e) => e.id), ...o ? [] : ["slab", "beams"]]);
		for (let e of t.layers.values()) e.visible = v.has(e.id);
		if (F(t), o) {
			let e = o.bounds;
			t.target = [
				(e[0] + e[2]) / 2,
				(e[1] + e[3]) / 2,
				-485
			], t.yaw = o.yaw, t.pitch = 1.02, t.span = 2740 * t.fitAspect();
		} else t.target = [
			6250,
			8e3,
			-500
		], t.yaw = -.38, t.pitch = .82, t.span = 24600 * t.fitAspect();
		t.pan = [0, 0], Gc(p.wall.id), t.layers.get("selection").visible = !1, Q(), t.request();
	});
}
function bd() {
	return z([
		"foundation",
		"facts",
		"experience"
	], () => {
		let e = I.foundation.plinth_finish, t = e.levels_mm, n = e.totals, r = I.experience.facade_takeoff.plinth_finish_fit, i = (e) => U(Number(e) / 1e3, 3) + " м";
		K("АР-1 / АР-11 / КЖ-3", "Каменная отделка цоколя", `
   <p>По АР-11 полоса камня идёт от ${W("plinth.finish.apron_at_wall", i(t.bottom))} до ${W("plinth.finish.top_elevation", i(t.top))}. У площадки котельной и боковых уклонов нижняя кромка повторяет поверхность. Дополнительная площадь камня на западной грани XPS — ${U(n.boiler_extra_m2, 3)} м². Смоделированный XPS заканчивается на ${W("foundation.Фм1.beam_top_elevation", i(t.backing_top))}.</p>
   <div class="buttons-row"><button data-plinth-finish-view="full">Вся полоса в 3D</button><button data-plinth-finish-view="backed">Полоса на XPS в 3D</button><button data-plinth-finish-view="upstand">Продолжение XPS в 3D</button></div>
   <div class="table-wrap"><table id="plinth-finish-table"><thead><tr><th>Фасад</th><th>Длина, м</th><th>На грани XPS, м²</th><th>Выше XPS, м²</th><th>Вся полоса, м²</th><th>У площадок Фм 1, м²</th></tr></thead><tbody>
   ${e.sides.map((e) => `<tr><th><button data-plinth-finish-view="full" data-plinth-side="${e.id}">${e.label} · 3D</button></th>${xd(e)}</tr>`).join("")}
   <tr><th>Всего</th>${xd(n)}</tr></tbody></table></div>
   <p>Проектная ведомость даёт ${W(e.issued_fact_id, U(e.issued_area_m2) + " м²")}. Разница по полной полосе ${U(e.difference_m2)} м². Примыкания к площадкам входят в этот обмер. Рабочий обмер зависит от их чистовых уровней, верхнего основания, возвратов и раскроя.</p>
   <p>Вариант продолжения XPS толщиной 50 мм до верха камня добавляет ${U(e.xps_extension.volume_m3, 6)} м³. Геометрический контакт с кирпичом в общей модели ${U(r.base.brick_contact_m2, 6)} м². Крепление и верхнее примыкание остаются открытыми.</p>
   <div class="dialog-links">${G("house_1", 12, "АР-11 · узел цоколя")}${G("house_2", 8, "КЖ-3 · ростверк и XPS")}${e.sides.map((e) => G("house_1", e.pdf_page)).join("")}</div>`);
	});
}
function xd(e) {
	return [
		"length_m",
		"backed_area_m2",
		"continuation_area_m2",
		"area_m2",
		"adjoining_platform_m2"
	].map((t) => `<td>${U(e[t], 6)}</td>`).join("");
}
function Sd(e, t, n, r, i, a) {
	let [o, s] = n.span_mm.map(Number), c = Number(n.face_mm), l = (e, t) => n.axis === 0 ? [
		e,
		c,
		+t
	] : [
		c,
		e,
		+t
	], u = n.axis === 0 ? [
		0,
		n.sign,
		0
	] : [
		n.sign,
		0,
		0
	];
	e.face(t, [
		l(o, r[0]),
		l(s, r[1]),
		l(s, i),
		l(o, i)
	], u, a);
}
function Cd(e, t) {
	return B("source-dialog").close(), $("model", "house", () => {
		let n = q, r = I.foundation.plinth_finish, i = r.levels_mm, a = X(n, "plinthFinishBacked", {
			visible: !1,
			showEdges: !1,
			order: 13
		}), o = X(n, "plinthFinishUpper", {
			visible: !1,
			showEdges: !1,
			order: 13
		});
		for (let e of r.panels.filter((e) => !t || e.side === t)) Sd(n, a, e, e.bottom_mm || [i.bottom, i.bottom], i.backing_top, a.id + ":" + e.side), Sd(n, o, e, [i.backing_top, i.backing_top], i.top, o.id + ":" + e.side);
		n.commitLayer(a), n.commitLayer(o);
		let s = X(n, "plinthFinishXps", {
			visible: !1,
			showEdges: !1,
			order: 14
		});
		if (e === "upstand") {
			let [e, t] = r.xps_extension.z_mm.map(Number);
			for (let i of r.xps_extension.rectangles_mm) {
				let [r, a, o, c] = i.map(Number);
				n.box(s, r, a, e, o, c, t, "plinthFinishXps:continuation", !1);
			}
			n.commitLayer(s), P(n, "plinthFinishXps:continuation", {
				title: "Продолжение XPS над ростверком",
				status: "plinth_finish_trial",
				note: `Обмер добавки ${U(r.xps_extension.volume_m3, 6)} м³. Отметка верха принята по каменной отделке АР-11.`,
				facts: r.input_fact_ids,
				sheets: [["house_1", 12], ["house_2", 8]]
			});
		}
		for (let e of r.sides) for (let [t, i, s] of [[
			a,
			"backed_area_m2",
			"по XPS"
		], [
			o,
			"continuation_area_m2",
			"выше XPS"
		]]) P(n, t.id + ":" + e.id, {
			title: `Цоколь ${e.label} · ${s}`,
			status: "plinth_finish_trial",
			note: `Обмер по площади ${U(e[i], 6)} м². Чистовые уровни площадок и рабочее крепление открыты.`,
			facts: r.input_fact_ids,
			sheets: [
				["house_1", 12],
				["house_1", e.pdf_page],
				["house_2", 8]
			]
		});
		N.savedVisibility = new Map([...n.layers.values()].map((e) => [e.id, e.visible]));
		let c = [
			"slab",
			"beams",
			"facade",
			"openingFrames1",
			"openingLeaves1",
			a.id
		];
		e === "full" && c.push(o.id), e === "upstand" && c.push(s.id);
		for (let e of n.layers.values()) e.visible = c.includes(e.id);
		if (F(n), t) {
			let e = a.id + ":" + t, r = n.sceneObjects.get(e).bounds;
			n.target = r.slice(0, 3).map((e, t) => (e + r[t + 3]) / 2), n.yaw = {
				south: 0,
				east: -Math.PI / 2,
				north: Math.PI,
				west: Math.PI / 2
			}[t], n.pitch = 1.53, n.span = Math.max(r[3] - r[0], r[4] - r[1]) * 1.56 * n.fitAspect(), Gc(e), n.layers.get("selection").visible = !1;
		} else n.target = [
			6600,
			8450,
			800
		], n.yaw = -.48, n.pitch = 1.13, n.span = 24400 * n.fitAspect(), Gc(e === "upstand" ? "plinthFinishXps:continuation" : a.id + ":south"), n.layers.get("selection").visible = !1;
		n.pan = [0, 0], Q(), n.request();
	});
}
var wd = {
	slab: ["waterproofSlab", "Торцы плиты"],
	aligned_beams: ["waterproofBeams", "Ростверк в одной плоскости с плитой"]
};
function Td() {
	return z(["foundation", "facts"], () => {
		let e = I.foundation.waterproofing, t = e.elevation_mm, n = (e) => Number(e / 1e3).toLocaleString("ru-RU", {
			minimumFractionDigits: 3,
			maximumFractionDigits: 3
		});
		K("КЖ-1 / КЖ-3 / АР-11", "Вертикальная гидроизоляция Фм 1", `
   <p>По ${W("foundation.vertical_waterproofing.material", "КЖ-1, п. 3")} обмазка нужна на поверхностях в контакте с грунтом. В обмере приняты полные торцы плиты и продолжение по совпадающей грани ростверка до отметки отмостки ${W("plinth.finish.apron_at_wall", n(t.trial_surface) + " м")}.</p>
   <div class="table-wrap"><table id="foundation-waterproofing-table"><thead><tr><th>Участок</th><th>Отметки, м</th><th>Длина, м</th><th>Площадь, м²</th></tr></thead><tbody>
   ${Object.entries(wd).map(([t, [, r]]) => `<tr><th>${r}</th><td>${e[t].panels[0].z_mm.map(n).join("…")}</td><td>${U(e[t].length_m, 6)}</td><td>${U(e[t].area_m2, 6)}</td></tr>`).join("")}
   <tr><th>Вся примерка</th><td></td><td></td><td>${U(e.area_m2, 6)}</td></tr></tbody></table></div>
   <p>При ${W("foundation.vertical_waterproofing.passes", "двух нанесениях")} горячего битума площадь проходов ${U(e.bitumen_application_area_m2, 6)} м². Открыты расход состава, границы засыпки и узлы у площадок. В примерку не вошли ${U(e.unmeasured_beam_length_m, 6)} м наружных граней ростверка, отстоящих от края плиты.</p>
   <p>По совпадающей грани измерено ${U(e.reference_joint_length_m, 6)} м шва. ${W("foundation.joint_cord.material", "КЖ-3, сечение 2–2")} задаёт местный узел шнура. У восточного простенка Д-3 для проверки конструктором приняты отдельные заливки плиты и ростверка со шнуром в горизонтальном шве. Трасса шнура, сечение, узел окончания и закупочная длина требуют уточнения. <button data-gate-jamb-view="slab-pour">Две заливки у Д-3 в 3D</button></p>
   <div class="dialog-links"><button data-waterproofing-view>Показать грани в 3D</button>${G("house_2", 6, "КЖ-1 · указания")}${G("house_2", 8, "КЖ-3 · сечение 2–2")}${G("house_1", 12, "АР-11 · цокольный узел")}</div>`);
	});
}
function Ed(e) {
	return I.foundation.calculations.find((t) => t.id === "foundation.geometry." + e + "_volume").value.replace(".", ",");
}
function Dd(e, t = L ? "foundation" : "model") {
	return B("source-dialog").close(), $(t, "foundation", () => {
		let t = q, n = e === "slab", r = n ? "slab" : "beams";
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = e.id === r;
		t.target = [
			6300,
			7800,
			-500
		], t.yaw = .45, t.pitch = 1.18, t.span = 23500 * t.fitAspect(), t.pan = [0, 0], t.labels = [], B("scene-title").textContent = n ? "Первая заливка · вся плита Фм 1" : "Вторая заливка · все ростверки Фм 1", B("scene-notice").innerHTML = "Геометрический объём В25 — " + Ed(e) + " м³. " + (n ? "<button data-fm1-pour=\"plinth\">Вторая заливка · ростверки</button>" : "<button data-fm1-pour=\"slab\">Первая заливка · плита</button>") + " <button data-gate-jamb>Ведомость двух заливок</button>", Q(), t.request();
	});
}
function Od() {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let e = q, t = I.foundation.waterproofing, n = ["slab", "beams"];
		for (let [r, [i, a]] of Object.entries(wd)) {
			let o = t[r], s = X(e, i, {
				showEdges: !1,
				order: 12,
				depthBias: 1
			});
			for (let t of o.panels) {
				let [n, r] = t.span_mm.map(Number), [a, o] = t.z_mm.map(Number), c = Number(t.face_mm), l = (e, n) => t.axis === 0 ? [
					e,
					c,
					n
				] : [
					c,
					e,
					n
				], u = t.axis === 0 ? [
					0,
					t.sign,
					0
				] : [
					t.sign,
					0,
					0
				];
				e.face(s, [
					l(n, a),
					l(r, a),
					l(r, o),
					l(n, o)
				], u, i);
			}
			e.commitLayer(s), P(e, i, {
				title: a,
				status: "waterproofing_trial",
				facts: t.input_fact_ids,
				sheets: [
					["house_2", 6],
					["house_2", 8],
					["house_1", 12]
				],
				note: `Обмер ${U(o.area_m2, 6)} м² по бетонной грани. Граница засыпки требует уточнения.`
			}), n.push(i);
		}
		N.savedVisibility = new Map([...e.layers.values()].map((e) => [e.id, e.visible]));
		for (let t of e.layers.values()) t.visible = n.includes(t.id);
		e.target = [
			6300,
			7800,
			-500
		], e.yaw = .45, e.pitch = 1.18, e.span = 23500 * e.fitAspect(), e.pan = [0, 0], e.labels = [], B("scene-title").textContent = "Обмер гидроизоляции Фм 1", B("scene-notice").textContent = "Синим показаны торцы плиты, бирюзовым — продолжение по ростверку до отметки −0,400 м.", F(e), Gc("waterproofSlab"), e.layers.get("selection").visible = !1, Q(), e.request();
	});
}
function kd(e) {
	let t = e.threshold, [n, r] = e.floor_span_y_mm, i = t.apron_outer_y_mm, a = (e, n) => [r - e, 8 * (t.gate_elevation_mm - n)], o = (e) => e.map(([e, t]) => a(e, t).join(",")).join(" "), s = [[r, t.gate_elevation_mm], [n, t.gate_elevation_mm]], c = [[t.apron_inner_y_mm, t.apron_inner_z_mm], [i, t.apron_outer_z_mm]], [l, u] = a(n, e.floor_finish_range_mm[0]), [d] = a(t.apron_inner_y_mm, t.apron_inner_z_mm);
	return `<svg class="plan-svg grade-section" id="garage-grade-section" viewBox="-220 -470 ${r - i + 440} 1520" role="img" aria-label="Продольный разрез от гаража до решётки. Высоты увеличены в восемь раз">
   <g fill="none" stroke-width="32" stroke-linejoin="round">
    <polyline points="${o(s)}" stroke="var(--drawing-grade-edge)"/>
    <polyline points="${o(c)}" stroke="var(--drawing-grade-edge)"/>
    <polyline points="${o(e.section_trial_mm.map((e) => e.slice(1)))}" stroke="var(--drawing-grade-profile)"/>
    <line x1="${l}" x2="${l}" y1="0" y2="${u}" stroke="var(--drawing-grade-dimension)"/>
    <line x1="${l}" x2="${d}" y1="-130" y2="-130" stroke="var(--drawing-grade-dimension)"/>
   </g>
   <g font-size="125" fill="var(--drawing-grade-text)">
    <text x="60" y="-180">Гараж</text>
    <text x="${l - 630}" y="-270">Порог</text>
    <text x="${d + 25}" y="-265">Отмостка</text>
    <text x="${r - i - 410}" y="1010">Решётка</text>
    <text x="${l + 55}" y="-200" fill="var(--drawing-grade-dimension)">${U(t.unmodelled_finish_run_mm)} мм</text>
    <text x="${l - 575}" y="395" fill="var(--drawing-grade-dimension)">${U(t.upstand_mm)} мм</text>
   </g>
  </svg>`;
}
function Ad() {
	return z(["foundation", "facts"], () => {
		let { pipe: e, grate: t, pit: n, crossfall: r, floor_trial: i, clearance: a } = I.foundation.garage_drain, o = I.foundation.access_finishes.garage, s = i.threshold, c = Math.min(...a.sewer_trials.map((e) => e.pit_gap_mm));
		K("АР-5 / АР-3 / АР-16", "Водоотвод перед гаражом", `
   <p>АР-5 показывает трубу ${W(e.fact_ids[0], "Ø" + e.diameter_mm)} длиной ${W(e.fact_ids[1], U(e.source_length_mm) + " мм")} и уклоном ${W(e.fact_ids[2], e.grade)}. Перепад по оси в примерке ${U(e.fall_mm, 3)} мм. Засыпка ${W(e.fact_ids[3], "гравием")}.</p>
   <p>Размер решётки ${W(t.fact_id, t.width_mm + " мм")}, размер приямка ${W(n.fact_id, n.trial_depth_mm + " мм")}. Для примерки решётка длиной ${U(t.trial_length_m)} м поставлена за внешней кромкой отмостки на отметке ${U(n.bounds_mm[5] / 1e3)} м. Размер 150 мм отложен по высоте. Получено ${U(t.trial_area_m2)} м² решётки и ${U(n.trial_void_m3)} м³ габарита приямка.</p>
   <p>В плане от трубы до плиты ${U(a.pipe_to_slab_plan_mm)} мм, до отмостки ${U(a.pipe_to_apron_plan_mm)} мм. Приямок примыкает к отмостке. До К1 от приямка не менее ${U(c, 1)} мм в двух схемах канализации.</p>
   <button data-garage-drain-view="drain">Водоотвод · 3D</button>
   <h3>Поперечный уклон пола гаража</h3>
   <p>На половине ширины по АР-3, ${U(r.half_span_mm)} мм, получаются разные перепады.</p>
   <div class="table-wrap"><table id="garage-crossfall"><thead><tr><th>Исходное значение</th><th>Перепад, мм</th></tr></thead><tbody>
   <tr><th>${W(r.source_symbol_fact_id, "i=0.01°")} по АР-5</th><td>${U(r.angle_drop_mm, 3)}</td></tr>
   <tr><th>0,01 как отношение высоты к длине</th><td>${U(r.ratio_drop_mm, 3)}</td></tr>
   <tr><th>${W(r.input_fact_ids[2], "90–70 мм")} по АР-16 при ровной плите</th><td>${U(r.thickness_drop_mm)}</td></tr></tbody></table></div>
   <h3>Пол, порог и отмостка</h3>
   <p>В модели уклон пола к наружной решётке ${U(100 * o.longitudinal_grade)} %. В пределах ворот лежит единая плоскость: от внутренней грани пола до решётки ${U(100 * o.drive_grade, 3)} %. На оси ворот покрытие достигает ${U(o.gate_surface_mm / 1e3, 4)} м. Монтажный зазор до проектного низа полотна ${U(o.gate_seal_gap_mm, 3)} мм требует подбора нижнего уплотнения.</p>
   <button data-garage-drain-view="grade">Уклон пола и выезд · 3D</button>
   <p>На осевом разрезе от задней стены до решётки, Y / Z в мм: ${o.axis_profile_mm.map(([e, t]) => U(e) + " / " + U(t, 3)).join(" → ")}.</p>
   <details><summary>Предыдущая примерка с порогом</summary>
   ${kd(i)}
   <p>При продольном уклоне 0,01° порог возвышался над полом на ${U(s.upstand_mm)} мм. Для пробной линии требовалось понизить внутреннюю кромку отмостки на ${U(s.apron_inner_drop_mm, 3)} мм. Промежуток до неё составлял ${U(s.unmodelled_finish_run_mm)} мм.</p></details>
   <p>Рабочие уклоны, привязка решётки, отметки лотка и трубы, конструкция приямка, границы гравия и выпуск требуют уточнения.</p>
   <div class="dialog-links">${G("house_1", 6, "АР-5 · водоотвод")}${G("house_1", 4, "АР-3 · план гаража")}${G("house_1", 17, "АР-16 · пол гаража")}</div>`);
	});
}
function jd(e) {
	return B("source-dialog").close(), $(L ? "foundation" : "model", "foundation", () => {
		let t = q, n = I.foundation, r = n.garage_drain, i = r.floor_trial, a = n.access_finishes.garage, o = e === "grade", [s, c, l, u, f, p] = r.pit.bounds_mm, m = r.pipe.axis_mm[1][0] - 230, h = o ? Math.max(...i.faces.flatMap((e) => e.polygon_mm.map((e) => e[0]))) + 180 : u + 250, g = f + Number(n.apron_profile.width_mm), _ = o ? i.floor_span_y_mm[1] + 60 : g + 460, v = Fo([
			m,
			c - 120,
			h,
			_
		]), y = [], b = (e, n = {}) => (y.push(e), X(t, e, {
			order: 12,
			showEdges: !1,
			...n
		})), x = b("garageDrainSlab"), S = b("garageDrainApron", { opacity: o ? .32 : 1 }), C = b("garageDrainXps");
		function w(e, n, r, i) {
			let a = vl(n, v);
			a.length >= 3 && M.area(a) > .01 && M.prism(t, e, {
				polygon_mm: a,
				bottom_plane: r,
				top_plane: i
			}, e.id);
		}
		let T = (e) => [
			0,
			0,
			Number(e)
		], E = n.slab.render_polygon_mm.map((e) => e.map(Number)), D = n.apron_study.vertical.find((e) => e.id === "slab").z_mm.map(T);
		for (let e of d.triangulate(E)) w(x, e.map((e) => E[e]), ...D);
		for (let e of n.plinth.disjoint_rectangles_mm) w(x, Fo(e.map(Number)), T(n.plinth.z_bottom_mm), T(n.plinth.z_top_mm));
		let O = a.surfaces.find((e) => e.role === "drive");
		for (let e of n.apron_profile.pieces) for (let t of M.subtract(e.polygon_mm, O.polygon_mm)) w(S, t, e.bottom_plane, e.top_plane);
		let [ee, te, ne] = O.finish_plane;
		w(S, O.polygon_mm, [
			ee,
			te,
			ne - 10
		], O.finish_plane);
		let re = n.apron_study.variants.find((e) => e.id === n.apron_profile.apron_variant), ie = n.apron_profile.levels_mm;
		for (let e of re.rectangles_mm) w(C, Fo(e.map(Number)), T(ie.xps_bottom), T(ie.bearing));
		for (let e of n.apron_study.vertical) for (let t of e.rectangles_mm) w(C, Fo(t.map(Number)), ...e.z_mm.map(T));
		let ae = b("garageDrainPit", { opacity: .42 });
		t.box(ae, s, c, l, u, f, p, ae.id, !1);
		let oe = b("garageDrainGrate", {
			showEdges: !0,
			opacity: .74,
			order: 14
		}), se = Fo([
			s,
			c,
			u,
			f
		]).map((e) => [...e, p]);
		Ec(t, oe, se, oe.id), t.polyline(oe, se, !0);
		let ce = b("garageDrainPipe", { order: 15 });
		if (t.tube(ce, ...r.pipe.axis_mm, Number(r.pipe.diameter_mm) / 2, 36, ce.id), o) {
			let e = b("garageDrainScreed"), n = b("garageDrainFinish"), o = b("garageDrainFlow", { order: 16 });
			for (let t of a.surfaces.filter((e) => e.role === "floor")) {
				let [r, a, o] = t.finish_plane, s = [
					r,
					a,
					o - i.finish_thickness_mm
				];
				w(e, t.polygon_mm, T(i.slab_span_mm[1]), s), w(n, t.polygon_mm, s, t.finish_plane);
			}
			t.rod(o, a.axis_profile_mm.map(([e, t]) => [
				i.axis_x_mm,
				e,
				t + 3
			]), 20, o.id), P(t, n.id, {
				title: "Уклон пола гаража",
				note: "Стяжка 70–90 мм. Боковые полосы спускаются к центральному полю, продольный уклон поля ведёт к воротам.",
				facts: [...r.crossfall.input_fact_ids, "floor_type.5.layer.1.thickness"],
				sheets: [["house_1", 6], ["house_1", 17]],
				status: "garage_drain_trial"
			});
		}
		for (let e of y) t.commitLayer(t.layers.get(e));
		for (let [e, n, i] of [
			[
				ae.id,
				"Приямок перед гаражом",
				`Габарит ${U(r.pit.trial_void_m3, 6)} м³ в примерке размещения.`
			],
			[
				oe.id,
				"Решётка с продолговатыми прорезями",
				`${U(r.grate.trial_area_m2, 6)} м² при длине по проёму. Рабочая длина открыта.`
			],
			[
				ce.id,
				"Труба водоотвода Ø100",
				`Длина по АР-5 ${U(r.pipe.source_length_mm)} мм. Трасса к выпуску, сечение и отметки требуют уточнения.`
			]
		]) P(t, e, {
			title: n,
			note: i,
			status: "garage_drain_trial",
			facts: r.input_fact_ids,
			sheets: [["house_1", 6], ["house_1", 17]]
		});
		N.savedVisibility = new Map([...t.layers.values()].map((e) => [e.id, e.visible]));
		for (let e of t.layers.values()) e.visible = y.includes(e.id);
		t.target = [
			(m + h) / 2,
			(c + _) / 2,
			-550
		], t.yaw = .12, t.pitch = .69, t.span = Math.max(h - m, _ - c) * 1.4 * t.fitAspect(), t.pan = [0, 0], t.labels = [], B("scene-title").textContent = o ? "Уклон пола гаража и выезд" : "Водоотвод у ворот гаража", B("scene-status").textContent = o ? "Примерка пола" : "Примерка водоотвода", B("scene-notice").textContent = o ? "Синяя линия ведёт от задней стены по полу через ворота к решётке. Высотная привязка выпуска и нижнее уплотнение ворот требуют уточнения." : "Примерка за внешней кромкой отмостки. Отметки и выпуск открыты.", F(t), Gc(o ? "garageDrainFinish" : ce.id), t.layers.get("selection").visible = !1, Q(), t.request();
	});
}
document.addEventListener("click", (e) => {
	e.target.closest("[data-foundation-apron]") && md();
	let t = e.target.closest("[data-apron-variant]");
	t && hd(t.dataset.apronVariant), e.target.closest("[data-apron-profile]") && _d();
	let n = e.target.closest("[data-apron-profile-view]");
	n && yd(n.dataset.apronProfileView), e.target.closest("[data-plinth-finish]") && bd();
	let r = e.target.closest("[data-plinth-finish-view]");
	r && Cd(r.dataset.plinthFinishView, r.dataset.plinthSide);
	let i = e.target.closest("[data-fm1-pour]");
	i && Dd(i.dataset.fm1Pour), e.target.closest("[data-foundation-waterproofing]") && Td(), e.target.closest("[data-waterproofing-view]") && Od(), e.target.closest("[data-garage-drain]") && Ad();
	let a = e.target.closest("[data-garage-drain-view]");
	a && jd(a.dataset.garageDrainView);
});
function Md(e) {
	let t = e.bounds_mm.map(Number);
	return [
		t[0],
		t[1],
		Number(I.slab2.bottom_mm),
		t[2],
		t[3],
		H("vent.ВК-" + e.id.slice(4) + ".top_elevation") * 1e3
	];
}
function Nd(e) {
	if (J !== "house") return [e];
	let t = [
		0,
		1,
		2
	].find((t) => Math.max(...e.map((e) => e[t])) - Math.min(...e.map((e) => e[t])) < 1e-6);
	if (t === void 0) return [e];
	let n = e[0][t], r = [
		0,
		1,
		2
	].filter((e) => e !== t), i = [e.map((e) => r.map((t) => e[t]))];
	for (let e of I.floor1.brick_envelopes) {
		let a = Md(e);
		if (![a[t], a[t + 3]].some((e) => Math.abs(e - n) < 1e-5)) continue;
		let o = [
			[a[r[0]], a[r[1]]],
			[a[r[0] + 3], a[r[1]]],
			[a[r[0] + 3], a[r[1] + 3]],
			[a[r[0]], a[r[1] + 3]]
		];
		i = i.flatMap((e) => M.subtract(e, o));
	}
	return i.map((e) => e.map((e) => {
		let i = [];
		return i[t] = n, i[r[0]] = e[0], i[r[1]] = e[1], i;
	}));
}
function Pd(e, t, n, r, i) {
	for (let a of Nd(n)) e.face(t, a, r, i);
}
function Fd(e) {
	return H("roof.osb.thickness") * Math.hypot(e[0], e[1], 1);
}
function Id(e) {
	let t = I.roof_geometry.eave_junctions.wall_caps.find((t) => t.id === (e.roof_cap_id || e.roof_cell_id));
	if (!t) return [e];
	let n = I.floor2.masonry_frame_fit?.[e.wall_id];
	if (n) return qd(I.floor2.attic_lining.panels.filter((e) => e.id === t.id).flatMap((t) => {
		let n = vl(e.polygon_mm, t.polygon_mm);
		return M.area(n) > .001 ? Ud(e, n, t.plane, !0) : [];
	}), n);
	let r = e.material === "aac" ? Mt() : H("roof.osb.thickness"), [i, a, o] = t.plane;
	return Ud(e, e.polygon_mm, [
		i,
		a,
		o - r * Math.hypot(i, a, 1)
	], !0);
}
var Ld;
function Rd() {
	return Ld ??= I.floor2.mesh_prisms.filter((e) => e.material === "aac").flatMap(Id).map((e) => Lo(e.wall_id, "wall", e.polygon_mm, e.bottom_plane, e.top_plane));
}
var zd = {
	"upper-15-north": [
		"purlin-19",
		"post-5",
		"post-6",
		"post-7",
		"post-8",
		"post-9",
		"bed-stair-row",
		"purlin-20",
		"purlin-9",
		"mauerlat-dormer-s-west",
		"mauerlat-dormer-s-east"
	],
	"upper-17-16-west": [
		"post-4",
		"bed-post-4",
		"purlin-10",
		"post-6",
		"purlin-20",
		"bed-stair-row"
	],
	"upper-17-south": ["support18-e", "bed-support18-e"],
	"upper-18-south": ["support18-w", "bed-support18-w"],
	"upper-wc-east": [
		"post-1",
		"bed-post-1",
		"purlin-7"
	]
}, Bd = {
	"upper-ext1": ["purlin-8"],
	"upper-ext3": ["purlin-9"],
	"upper-ext6": ["purlin-10"],
	"upper-ext9": ["purlin-11"],
	"upper-bearingГ": ["purlin-8"],
	"upper-bearingЕ": ["purlin-7"]
}, Vd = /* @__PURE__ */ new Map();
function Hd(e) {
	if (!Vd.has(e)) {
		let t = Na(fa(e)).flatMap(({ faces: e }) => e.flat()), n = [
			0,
			1,
			2
		].map((e) => Math.min(...t.map((t) => t[e]))), r = [
			0,
			1,
			2
		].map((e) => Math.max(...t.map((t) => t[e])));
		Vd.set(e, t.length ? n.concat(r) : null);
	}
	return Vd.get(e);
}
function Ud(e, t, n, r) {
	let i = r ? "top_plane" : "bottom_plane", a = r ? "bottom_plane" : "top_plane", o = r ? 1 : -1, s = n.map((t, n) => o * (t - e[i][n]));
	if (t.every((e) => M.z(s, e) >= -1e-6)) return [{
		...e,
		polygon_mm: t
	}];
	let c = M.clip(t, s), l = M.clip(t, s.map((e) => -e));
	l = M.clip(l, n.map((t, n) => o * (t - e[a][n])));
	let u = [];
	return M.area(c) > .001 && u.push({
		...e,
		polygon_mm: c
	}), M.area(l) > .001 && l.some((t) => o * (M.z(n, t) - M.z(e[a], t)) > .001) && u.push({
		...e,
		polygon_mm: l,
		[i]: n
	}), u;
}
function Wd(e) {
	let t = {
		polygon_mm: Fo(e.bounds_mm),
		bottom_plane: [
			0,
			0,
			e.bottom_mm
		],
		top_plane: [
			0,
			0,
			e.top_mm
		]
	};
	return e.top_limit_plane ? Ud(t, t.polygon_mm, e.top_limit_plane, !0) : [t];
}
function Gd(e, [t, n, r, i, a, o], s = [
	0,
	0,
	o
]) {
	let c = e.polygon_mm;
	if (c.every((t) => M.z(e.top_plane, t) <= r + 1e-6) || c.every((t) => M.z(e.bottom_plane, t) >= o - 1e-6)) return [e];
	let l = [
		[t, n],
		[i, n],
		[i, a],
		[t, a]
	], u = vl(c, l);
	return M.area(u) <= .001 ? [e] : [
		...M.subtract(c, l).map((t) => ({
			...e,
			polygon_mm: t
		})),
		...Ud(e, u, [
			0,
			0,
			r
		], !0),
		...Ud(e, u, s, !1)
	];
}
var Kd;
function qd(e, t = null) {
	if (!I.roof_frame) return e;
	Kd ??= I.roof_frame.members.filter((e) => e.family === "diagonals").flatMap((e) => Na(e).flatMap(({ faces: t }) => Io(e.id, e.family, t).sides.flatMap(({ plane: [t, n, r, i], face: a }) => {
		if (r <= 1e-6) return [];
		let o = a.map((e) => e.slice(0, 2)).filter(([e, t], n, r) => {
			let [i, a] = r[(n + r.length - 1) % r.length];
			return Math.hypot(e - i, t - a) > 1e-6;
		}), s = o.reduce((e, [t, n], r) => {
			let [i, a] = o[(r + 1) % o.length];
			return e + t * a - n * i;
		}, 0);
		return Math.abs(s) <= .002 ? [] : (s < 0 && o.reverse(), [{
			foot: o,
			height: [
				-t / r,
				-n / r,
				-i / r
			],
			id: e.id
		}]);
	})));
	let n = t?.detail_clearance_mm ?? 0;
	for (let { id: r, foot: i, height: a } of Kd) {
		if (t && r !== t.diagonal_id) continue;
		let o = i;
		if (n) {
			let e = i.map((e) => e[0]), t = i.map((e) => e[1]);
			o = Fo([
				Math.min(...e) - n,
				Math.min(...t) - n,
				Math.max(...e) + n,
				Math.max(...t) + n
			]);
			for (let e = 0; e < i.length; e++) {
				let [t, r] = i[e], [a, s] = i[(e + 1) % i.length], c = a - t, l = s - r;
				o = M.clip(o, [
					-l,
					c,
					l * t - c * r + n * Math.hypot(c, l)
				]);
			}
		}
		let s = [
			a[0],
			a[1],
			a[2] - n
		];
		e = e.flatMap((e) => {
			let t = vl(e.polygon_mm, o);
			return M.area(t) <= .001 || t.every((t) => M.z(e.top_plane, t) <= M.z(s, t) + 1e-6) ? [e] : [...M.subtract(e.polygon_mm, o).map((t) => ({
				...e,
				polygon_mm: t
			})), ...Ud(e, t, s, !0)];
		});
	}
	return e;
}
function Jd(e, { ridgeRecess: t = !0 } = {}) {
	let n = Id(e);
	if ([
		"frame",
		"house",
		"floor2"
	].includes(J)) for (let e of I.floor1.brick_envelopes) {
		let t = Md(e);
		n = n.flatMap((e) => Gd(e, t));
	}
	if (!I.roof_frame || !["frame", "house"].includes(J)) return n;
	let r = [...(e.material === "frame" ? zd : Bd)[e.wall_id] ?? []];
	e.wall_id === "upper-15-north" && r.push(...I.roof_frame.members.filter((e) => e.post_base_plate).map((e) => e.id)), e.wall_id === "upper-wc-east" && r.push(...I.roof_frame.members.filter((t) => t.ridge_bearing_cap?.wall_id === e.wall_id).map((e) => e.id));
	for (let t of r) {
		let r = fa(t), i = Hd(t);
		if (!i) continue;
		let a = r.ridge_wall_clearance, o = r.ridge_bearing_cap, s = t === "purlin-10" && e.wall_id === "upper-17-16-west" ? 25 : 0, c = o ? 5 : a?.around_mm ?? r.dormer_bearing?.partition_clearance_mm ?? r.central_bearing?.clearance_mm ?? s, l = i.map((e, t) => e + (t < 3 ? -c : c));
		a?.wall_ids.includes(e.wall_id) && (l[2] = i[2] - a.below_mm), o && (l[2] = i[2] - 25), n = n.flatMap((e) => Gd(e, l, r.diagonal_post_head?.plane));
	}
	let i = I.roof_frame.north_gable_ridge;
	if (t && i?.wall_id === e.wall_id && i.recess_depth_mm > 0 && (n = n.flatMap((e) => Gd(e, i.recess_bounds_mm))), e.material !== "frame") return n;
	if (n = qd(n), ["upper-wc-east", "upper-wc-north"].includes(e.wall_id)) for (let e of ["diagonal-1", "diagonal-2"]) n = qd(n, {
		diagonal_id: e,
		detail_clearance_mm: 25
	});
	return e.wall_id === "upper-17-south" && (n = qd(n, {
		diagonal_id: "diagonal-9",
		detail_clearance_mm: 25
	})), n;
}
function Yd(e) {
	let t = X(e, "doorThresholds", {
		order: 21,
		showEdges: !1,
		useTint: !0,
		faceTints: []
	});
	Y.doorThresholds = ["Пороги и примыкания дверей · визуальный вариант", [
		.65,
		.65,
		.58
	]], t.color = [
		.65,
		.65,
		.58
	];
	for (let n of e.openings.filter((e) => e.door && !e.gate)) {
		if (J !== "house" && J !== "floor" + n.floor) continue;
		let [r, i, a, , o] = n.range, s = n.wall.id.startsWith(n.floor === 1 ? "ext" : "upper-ext");
		n.b;
		let c = n.axis, l = n.cross;
		if (n.opening.id === "d-boiler-out") continue;
		if (n.opening.id === "d-tambour-living") {
			let r = I.floor1.bearing_review.threshold, [i, , , a] = r.bounds_mm;
			kc(t);
			let o = "threshold:" + n.opening.id;
			for (let n of r.finishes) {
				let [r, s] = n.y_mm;
				for (let c of n.layers) e.box(t, i, r, c.z_mm[0], a, s, c.z_mm[1], o, !1), kc(t, Y["tambourThreshold-" + c.id][1]);
			}
			P(e, o, {
				title: "Стык плитки и ламината под дверью 4",
				status: r.finish_joint.status,
				note: "Верх покрытий на ±0,000. Стык плитки тамбура и ламината гостиной проходит под серединой закрытого полотна. Профиль шва и основание требуют деталировки.",
				sheets: [["house_1", 11], ["house_1", 17]],
				facts: r.input_fact_ids
			});
			continue;
		}
		if (n.opening.id === "d-entry") {
			let s = I.floor1.walls.filter((e) => e.id.startsWith("ext")), c = Is(s, gc, s.indexOf(n.wall)), l = "threshold:" + n.opening.id, u = c.face, d = o + 35, f = u - 30;
			e.box(t, r, u, Number(n.wall.base_mm), i, d, a, l, !1);
			let p = [
				[f, a - 4],
				[d, a - 4],
				[d, a + 8],
				[f + 8, a + 8],
				[f, a + 2]
			], m = p.map(([e, t]) => [
				r,
				e,
				t
			]), h = p.map(([e, t]) => [
				i,
				e,
				t
			]);
			e.face(t, m, null, l), e.face(t, h.slice().reverse(), null, l), m.forEach((n, r) => {
				let i = (r + 1) % m.length;
				e.face(t, [
					n,
					m[i],
					h[i],
					h[r]
				], null, l);
			}), P(e, l, {
				title: "Декоративный порог входной двери",
				status: "display_threshold_not_construction_detail",
				facts: ["door.1.block_width"],
				note: "Накладка с фаской в ширину дверного блока. Вынос 30 мм и высота 8 мм — условные размеры отделки."
			});
			continue;
		}
		let u = o - 100, d = o + 100;
		if (s) {
			let e = n.wall.bounds_mm.map(Number), t = (n.floor === 1 ? gc : _c)[n.wall.id.match(/\d+$/)[0] - 1];
			u = e[l] - (t[l] < 0 ? 205 : 0), d = e[l + 2] + (t[l] > 0 ? 205 : 0);
		}
		let f = a + (s ? 12 : 4), p = a - (s ? 50 : 25), m = c === 0 ? [
			r + 60,
			u,
			p,
			i - 60,
			d,
			f
		] : [
			u,
			r + 60,
			p,
			d,
			i - 60,
			f
		], h = "threshold:" + n.opening.id;
		e.box(t, ...m, h, !1), P(e, h, {
			title: "Порог · " + n.opening.label,
			status: "display_threshold_not_construction_detail",
			facts: n.prefix ? [n.prefix + ".opening_height"].filter((e) => R.has(e)) : [],
			note: "Визуальное примыкание к полу: наружный порог +12 мм, внутренний +4 мм; зазор под полотном условный. Не рабочий узел гидроизоляции или отделки."
		});
	}
	kc(t);
}
function Xd() {
	let e = Number(I.slab2.bottom_mm), t = Number(I.slab2.top_mm), n = (e) => [
		[e[0], e[1]],
		[e[2], e[1]],
		[e[2], e[3]],
		[e[0], e[3]]
	], r = [], i = I.floor1.entrance_arch.replacement_bounds_mm, a = n([
		i[0],
		i[1],
		i[3],
		i[4]
	]);
	for (let i of I.floor2.walls.filter((e) => e.id.startsWith("upper-ext"))) {
		let o = i.bounds_mm.map(Number), s = [];
		for (let e of I.floor1.walls.filter((e) => e.id.startsWith("ext"))) {
			let t = e.bounds_mm.map(Number), r = vl(n(o), n(t));
			r.length >= 3 && M.area(r) > .01 && s.push(r);
		}
		for (let e of A().disjoint_rectangles_mm) s = s.flatMap((t) => M.subtract(t, n(e.map(Number))));
		s = s.flatMap((e) => M.subtract(e, a));
		for (let n of s) {
			let a = [n];
			for (let e of r) a = a.flatMap((t) => M.subtract(t, e.polygon_mm));
			for (let n of a) r.push({
				wall: i,
				polygon_mm: n,
				bottom_plane: [
					0,
					0,
					e
				],
				top_plane: [
					0,
					0,
					t
				]
			});
		}
	}
	return r;
}
function Zd(e) {
	let t = e.addLayer("wallJunctions", [
		.83,
		.83,
		.68
	], {
		visible: !0,
		explodeOrder: 1
	});
	Y.wallJunctions = ["Замыкания стен под мансардой · сценарий", t.color], e.wallJunctions = Xd();
	for (let n of e.wallJunctions) {
		let r = "display-junction:" + n.wall.id;
		M.prism(e, t, n, r), P(e, r, {
			title: "Замыкание стены под мансардой",
			status: "display_junction_not_structural_design",
			facts: ["level.slab.Pm1_bottom.elevation", "level.slab.Pm1_top.elevation"],
			note: "Только визуальное замыкание между +3.020 и +3.200 там, где в варианте Пм1 нет перекрытия. Не назначает армопояс, материал рабочего узла или расход."
		});
	}
}
function Qd(e) {
	for (let [t, n] of (/* @__PURE__ */ "groundTextile.gravel20.gravel5.polyethylene.blinding.membrane.slab.beams.frame-mauerlat.frame-purlins.frame-ties.frame-rafters.frame-diagonals.frame-posts.frame-beds.frame-window-headers.walls1.entranceArchBacking.walls2.floor1Frame.upperFrame.wallJunctions.slab2.floor1Lintels.floor1LintelXps.floor1Brick.stairsLower.stairsUpper.stairLanding.stairBrick.stairFinish.stairPartitions.stairGuards.stairHandrail.atticLining.roomFloors.boilerTiles.boilerPlaster.doorThresholds.fixtures1.fixtures2.fixtureCabinet1.fixtureCabinet2.fixtureMetal1.fixtureMetal2.vents.ventInsulation.ventCaps.facade.mouldings.roofCheeks.roofReturns.roof.openingFrames1.openingFrames2.openingLeaves1.openingLeaves2.roofWindowFrames.roofWindowLeaves".split(".")).entries()) e.layers.has(n) && (e.layers.get(n).depthPriority = (t + 1) * 16);
}
function $d(e, t) {
	for (let n = 0; n < t.length && e.length; n++) {
		let r = t[n], i = t[(n + 1) % t.length], a = i[0] - r[0], o = i[1] - r[1];
		Math.hypot(a, o) > 1e-4 && (e = ef(e, [
			-o,
			a,
			0,
			o * r[0] - a * r[1]
		]));
	}
	return e;
}
function ef(e, t) {
	let n = (e) => t[0] * e[0] + t[1] * e[1] + t[2] * e[2] + t[3], r = [], i = [];
	if (!e.length || !e.some((e) => e.some((e) => n(e) > 1e-7))) return [];
	if (e.every((e) => e.every((e) => n(e) >= -1e-7))) return e;
	for (let t of e) {
		let e = [];
		for (let r = 0; r < t.length; r++) {
			let a = t[r], o = t[(r + 1) % t.length], s = n(a), c = n(o), l = s >= -1e-7, u = c >= -1e-7;
			if (l && e.push(a), l !== u) {
				let t = s / (s - c), n = a.map((e, n) => e + (o[n] - e) * t);
				e.push(n), i.some((e) => Math.hypot(...e.map((e, t) => e - n[t])) < 1e-5) || i.push(n);
			}
		}
		e.length >= 3 && r.push(e);
	}
	if (i.length >= 3) {
		let e = [
			0,
			1,
			2
		].map((e) => i.reduce((t, n) => t + n[e], 0) / i.length), n = t.slice(0, 3).map((e) => -e), a = Math.hypot(...n);
		for (let e = 0; e < 3; e++) n[e] /= a;
		let o = i[0].map((t, n) => t - e[n]), s = Math.hypot(...o);
		for (let e = 0; e < 3; e++) o[e] /= s;
		let c = [
			n[1] * o[2] - n[2] * o[1],
			n[2] * o[0] - n[0] * o[2],
			n[0] * o[1] - n[1] * o[0]
		], l = (e, t) => e.reduce((e, n, r) => e + n * t[r], 0), u = (t) => {
			let n = t.map((t, n) => t - e[n]);
			return Math.atan2(l(n, c), l(n, o));
		};
		r.push(i.sort((e, t) => u(e) - u(t)));
	}
	return r;
}
function tf(e, t, n, r) {
	let i = n.a_mm, a = n.b_mm, o = a.map((e, t) => e - i[t]), s = Math.hypot(...o);
	if (s < 1e-6) return;
	for (let e = 0; e < 3; e++) o[e] /= s;
	let c = [
		-o[1],
		o[0],
		0
	], l = Math.hypot(...c);
	c = c.map((e) => e / l);
	let u = [
		o[1] * c[2] - o[2] * c[1],
		o[2] * c[0] - o[0] * c[2],
		o[0] * c[1] - o[1] * c[0]
	], d = [];
	for (let e of [i, a]) for (let [t, n] of [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	]) d.push(e.map((e, r) => e + c[r] * t * 60 + u[r] * n * 75));
	let f = [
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
	];
	for (let n of I.roof_geometry.cells) {
		if ([i, a].some((e) => Math.abs(M.z(n.plane, e) - e[2]) > .001)) continue;
		let o = Fd(n.plane) + Math.max(0, ...d.map((e) => e[2] - M.z(n.plane, e))), s = d.map((e) => [
			e[0],
			e[1],
			e[2] - o
		]), c = f.map((e) => e.map((e) => s[e])), l = n.polygon_mm, u = l.reduce((e, t, n) => {
			let r = l[(n + 1) % l.length];
			return e + t[0] * r[1] - r[0] * t[1];
		}, 0) > 0 ? 1 : -1;
		for (let e = 0; e < l.length && c.length; e++) {
			let t = l[e], n = l[(e + 1) % l.length], r = n[0] - t[0], i = n[1] - t[1];
			c = ef(c, [
				-i * u,
				r * u,
				0,
				(i * t[0] - r * t[1]) * u
			]);
		}
		if (r) {
			let [e, t, n] = r;
			c = ef(c, [
				-e,
				-t,
				1,
				-n
			]);
		}
		for (let n of c) e.face(t, n, null, "decor:eaves");
	}
}
var nf = null, rf = !1;
function af(e, t, n) {
	let r = "http://www.w3.org/2000/svg";
	if (e.dataset.sceneIcon !== t || !e.querySelector("svg")) {
		let n = document.createElementNS(r, "svg"), i = document.createElementNS(r, "use");
		n.setAttribute("aria-hidden", "true"), n.setAttribute("focusable", "false"), i.setAttribute("href", "#glyph-" + t), n.append(i);
		let a = document.createElement("span");
		a.className = "sr-only", e.replaceChildren(n, a), e.dataset.sceneIcon = t;
	}
	e.lastElementChild.textContent = n, e.setAttribute("aria-label", n), e.title = n;
}
function of() {
	if (!rf || !q || q.walk || J === "foundation-stack") return;
	let e = q.labelRoot;
	if (!e) return;
	let t = e.getBoundingClientRect(), n = Array.from(document.querySelectorAll("#viewport .view-tools,#viewport .ruler-panel,#construction-controls > summary,#construction-inspector > summary")).map((e) => e.getBoundingClientRect()).filter((e) => e.width && e.height), r = Array.from(e.children, (e) => ({
		el: e,
		rect: e.getBoundingClientRect()
	})).filter(({ rect: e }) => e.width && e.height);
	r.sort((e, t) => Number(t.el.matches("button,.foundation-sleeve-label")) - Number(e.el.matches("button,.foundation-sleeve-label")));
	for (let { el: e, rect: i } of r) {
		let r = i.left < t.left || i.top < t.top || i.right > t.right || i.bottom > t.bottom, a = n.some((e) => i.right + 4 > e.left && i.left < e.right + 4 && i.bottom + 4 > e.top && i.top < e.bottom + 4);
		r || a ? e.classList.add("label-hidden") : n.push(i);
	}
}
function sf() {
	let e = B("viewport"), t = B("stack-key"), n = B("scene-label-toggle"), r = J === "foundation-stack";
	if (e.classList.toggle("labels-off", !rf), e.classList.toggle("stack-view", r), n.setAttribute("aria-pressed", String(rf)), af(n, "labels", rf ? "Скрыть подписи" : "Показать подписи"), t.hidden = !r || !rf || !!q.walk, !t.hidden && !t.childElementCount) for (let e = jl.length - 1; e >= 0; e--) {
		let n = document.createElement("li"), [r, i] = jl[e], a = document.createElement("i");
		a.setAttribute("aria-hidden", "true"), a.style.setProperty("--c", "rgb(" + q.layers.get(r).color.map((e) => Math.round(e * 255)).join(",") + ")"), n.append(a, document.createTextNode(e + 1 + " · " + i)), t.append(n);
	}
}
function cf(e, t, n, r) {
	let i = document.createComment("Masonry controls");
	r.before(i);
	let a = document.createElement("div");
	a.className = "scene-bottom-tools", a.append(n.ruler.panel), e.append(a);
	let o, s = !1, c = () => e.classList.contains("expanded"), l = () => document.fullscreenElement === e || c();
	function u() {
		let o = l(), s = o ? "Свернуть сцену" : "На весь экран";
		t.setAttribute("aria-pressed", String(o)), t.setAttribute("aria-label", s), t.title = s, t.id === "fullscreen" && af(t, o ? "collapse" : "expand", s), e.contains(r) !== o && (o ? a.prepend(r) : i.after(r)), o ? nf = d : nf === d && (nf = null), n.resetInput(), n.request();
	}
	async function d() {
		if (c()) e.classList.remove("expanded"), document.documentElement.classList.remove("scene-expanded"), window.scrollTo(...o), u();
		else if (document.fullscreenElement === e) try {
			await document.exitFullscreen();
		} catch {
			u();
		}
	}
	t.onclick = async () => {
		if (!s) {
			if (l()) return d();
			s = !0;
			try {
				if (document.fullscreenEnabled && e.requestFullscreen) try {
					await e.requestFullscreen({ navigationUI: "hide" }), e.closest(".page.active") || await d();
					return;
				} catch {}
				if (!e.closest(".page.active")) return;
				o = [scrollX, scrollY], e.classList.add("expanded"), document.documentElement.classList.add("scene-expanded"), u();
			} finally {
				s = !1;
			}
		}
	}, e.addEventListener("fullscreenchange", u), document.addEventListener("keydown", (e) => {
		e.key === "Escape" && c() && !document.querySelector("dialog[open]") && (d(), e.preventDefault(), e.stopPropagation());
	}, !0);
}
function lf() {
	if (!q) return;
	na();
	let e = !!q.walk, t = !!q.walk?.flight, n = matchMedia("(any-pointer: coarse)").matches;
	B("viewport").classList.toggle("is-walking", e), B("walk-overlay").hidden = !e, B("viewport").classList.toggle("is-flying", t), I.experience && !B("viewport-room").options.length && (B("viewport-room").innerHTML = tl()), I.experience && Ol(), B("tour-plan-open").hidden = t, B("viewport-interact").hidden = t, B("switch-travel").textContent = t ? "В румтур" : "В полёт";
	for (let e of [
		"flight-controls",
		"flight-status",
		"flight-help"
	]) B(e).hidden = !t;
	t && (B("flight-speed").value = String(q.walk.speed), B("scene-title").textContent = "Свободный полёт", Tl(q.walk)), B("flight-help").textContent = n ? "Удерживайте направление и смотрите вторым пальцем" : "WASD — движение · мышь — обзор · Page Up / Page Down — высота";
	let r = t ? "Свободный полёт по дому" : e ? "Румтур по дому" : "Интерактивная 3D-модель дома. Стрелки поворачивают, плюс и минус масштабируют, R сбрасывает вид.";
	q.canvas.setAttribute("aria-label", r), q.canvas.setAttribute("aria-describedby", t ? "flight-help" : e ? "walk-help" : "scene-help");
	let i = document.querySelector(".walk-look-hint");
	i.hidden = !!q.walk?.flight, i.textContent = n ? "Удерживайте стрелку и смотрите вторым пальцем" : "WASD или стрелки — идти · тяните мышью — смотреть · E — открыть дверь", B("scene-help").hidden = !!q.walk?.flight, B("scene-help").textContent = e ? n ? "Удерживайте стрелку и осматривайтесь вторым пальцем" : "WASD или стрелки — идти · тяните мышью — смотреть · E — открыть" : n ? "1 палец — вращать · 2 — масштаб и перенос · касание — выбрать" : "Тяните для вращения · Shift или ПКМ — перенос · колесо — приблизить к курсору";
	let a = t ? "К дому, перед главным входом" : e ? "Вернуться к началу комнаты" : "Сбросить камеру";
	B("view-reset").setAttribute("aria-label", a), B("view-reset").title = a;
	let o = B("camera-menu"), s = B("camera-angles").parentElement, c = B("view-reset"), l = B("roof-cover-toggle");
	l.parentElement !== o && o.append(l);
	for (let t of [
		"view-iso",
		"view-top",
		"view-front"
	]) B(t).hidden = e;
	c.parentElement !== (e ? s : o) && (e ? s.prepend(c) : o.insertBefore(c, B("scene-measure"))), sf(), B("scene-label-toggle").hidden = e, af(B("camera-angles").querySelector("summary"), "camera", "Камера");
	for (let e of document.querySelectorAll(".view-tools [data-scene-icon] span")) e.className = "command-label";
	af(c, "reset", a), af(B("switch-travel"), t ? "walk" : "flight", t ? "В румтур" : "В полёт"), af(B("viewport-exit-tour"), "exit", "Выйти"), af(B("tour-plan-open"), "map", "План дома"), af(B("viewport-interact"), "door", "Открыть или закрыть");
}
function uf(e, t) {
	e.replaceChildren();
	for (let { title: n, views: r } of window.HouseUI.sceneGroups) {
		let i = document.createElement("optgroup");
		i.label = n;
		for (let [e, n] of r) (!t || t.includes(e)) && i.append(new Option(n, e));
		i.childElementCount && e.append(i);
	}
}
function df() {
	if (!q) return;
	let e = B("camera-menu"), t = document.createElement("button");
	t.type = "button", t.id = "scene-measure", e.append(B("zoom-in"), B("zoom-out"), B("view-reset"), t, B("scene-label-toggle"));
	for (let [e, t, n] of [
		[
			"view-iso",
			"iso",
			"Аксонометрия"
		],
		[
			"view-top",
			"top",
			"Вид сверху"
		],
		[
			"view-front",
			"front",
			"Вид сбоку"
		],
		[
			"zoom-in",
			"plus",
			"Приблизить"
		],
		[
			"zoom-out",
			"minus",
			"Отдалить"
		],
		[
			"scene-measure",
			"measure",
			"Включить линейку"
		],
		[
			"fullscreen",
			"expand",
			"На весь экран"
		]
	]) af(B(e), t, n);
	for (let [e, t, n] of [[
		"pageup",
		"rise",
		"Лететь вверх · Page Up"
	], [
		"pagedown",
		"descend",
		"Лететь вниз · Page Down"
	]]) af(B("flight-controls").querySelector("[data-walk-key=" + e + "]"), t, n);
	t.onclick = () => {
		B("camera-angles").open = !1, matchMedia("(max-width: 959px)").matches && (B("construction-controls").open = !1, B("construction-inspector").open = !1), q.ruler.enable(!0), af(q.ruler.button, "measure", "Выключить линейку"), af(q.ruler.reset, "reset", "Начать измерение заново"), q.ruler.button.focus();
	}, B("scene-label-toggle").onclick = () => {
		rf = !rf, sf(), of(), q.request();
	}, B("roof-cover-toggle").onclick = () => {
		j.coverHidden = !j.coverHidden, ra(q);
	};
	let n = B("viewport");
	matchMedia("(any-pointer: coarse)").addEventListener("change", lf);
	let r = B("camera-angles");
	document.addEventListener("pointerdown", (e) => {
		r.open && !r.contains(e.target) && (r.open = !1);
	}), r.addEventListener("keydown", (e) => {
		e.key === "Escape" && r.open && (r.open = !1, r.querySelector("summary").focus(), e.stopPropagation());
	}), B("camera-angles").addEventListener("click", (e) => {
		e.target.closest("#view-iso,#view-top,#view-front,#view-reset") && (B("camera-angles").open = !1, B("camera-angles").querySelector("summary").focus());
	}), Al(), B("switch-travel").onclick = () => q.walk.flight ? al() : il(), B("flight-speed").onchange = (e) => {
		q.walk.speed = Number(e.target.value), q.canvas.focus({ preventScroll: !0 });
	}, B("viewport-room").onchange = (e) => rl(e.target.value), B("viewport-exit-tour").onclick = ol, B("viewport-interact").onclick = ll;
	let i = !1;
	document.addEventListener("pointerdown", () => {
		i = !1;
	}, !0), document.addEventListener("click", (e) => {
		i && (i = !1, e.preventDefault(), e.stopImmediatePropagation());
	}, !0);
	let a = null, o = null;
	n.addEventListener("pointerdown", (e) => {
		if (o = null, a) {
			a.dragged = !0;
			return;
		}
		let t = e.target.closest(".view-tools button,.walk-top button,.walk-interact");
		e.pointerType === "touch" && t && (a = {
			button: t,
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			time: e.timeStamp,
			dragged: !e.isPrimary
		});
	}, !0), n.addEventListener("pointermove", (e) => {
		a?.id === e.pointerId && Math.hypot(e.clientX - a.x, e.clientY - a.y) > 8 && (a.dragged = !0);
	}, !0);
	for (let e of ["pointerup", "pointercancel"]) n.addEventListener(e, (t) => {
		if (a?.id !== t.pointerId) return;
		let n = a;
		a = null, (e === "pointercancel" || n.dragged || t.timeStamp - n.time >= 450 || !n.button.contains(document.elementFromPoint(t.clientX, t.clientY))) && (o = n.button);
	}, !0);
	n.addEventListener("click", (e) => {
		e.detail && o?.contains(e.target) && (o = null, e.preventDefault(), e.stopImmediatePropagation());
	}, !0), q.onInputReset = (e) => {
		a &&= (o = a.button, null), e.length && (i = !0), n.querySelectorAll("[data-walk-key]").forEach((t) => {
			t.classList.remove("held");
			for (let n of e) t.hasPointerCapture(n) && t.releasePointerCapture(n);
		});
	}, n.querySelectorAll("[data-walk-key]").forEach((e) => {
		e.addEventListener("pointerdown", (t) => {
			q.walk && t.button === 0 && (t.preventDefault(), e.setPointerCapture(t.pointerId), q.walkControls.set(t.pointerId, e.dataset.walkKey), e.classList.add("held"), q.request());
		}), e.addEventListener("click", (e) => {
			e.preventDefault(), e.stopPropagation();
		});
		let t = (t) => {
			q.walkControls.delete(t.pointerId), e.hasPointerCapture(t.pointerId) && e.releasePointerCapture(t.pointerId), e.classList.remove("held");
		};
		for (let n of [
			"pointerup",
			"pointercancel",
			"lostpointercapture"
		]) e.addEventListener(n, t);
	}), document.addEventListener("focusin", (e) => {
		n.contains(e.target) || q?.resetInput();
	}), cf(n, B("fullscreen"), q, B("combined-courses"));
	for (let e of [
		"selectstart",
		"contextmenu",
		"gesturestart",
		"gesturechange",
		"gestureend"
	]) n.addEventListener(e, (e) => {
		e.target.closest("input,select,textarea") || e.preventDefault();
	}, { passive: !1 });
	lf();
}
var ff = JSON.parse(document.getElementById("project-data").textContent), I = ff.model, L = document.body.classList.contains("construction-viewer"), R = new Map((ff.facts || []).map((e) => [e.id, e])), pf = I.foundation?.slab.render_polygon_mm.map((e) => e.map(Number));
function mf({ model: e, roof_detail: t, ...n }) {
	if (Object.assign(I, e), Object.assign(ff, n), n.facts) for (let e of n.facts) R.set(e.id, e);
	e?.foundation && (pf = I.foundation.slab.render_polygon_mm.map((e) => e.map(Number))), t && (I.roof_details ??= []).push(t);
}
function hf(e, t, n) {
	let r = y?.load(e, ff.chunks, mf, n);
	return r ? r.then(t, (e) => (console.error(e), wf("Не удалось загрузить данные. Повторите действие."), !1)) : t();
}
var gf = 0;
function z(e, t, n) {
	let r = ++gf;
	return hf(e, () => {
		r === gf && t();
	}, n);
}
var B = (e) => document.getElementById(e), V = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), H = (e) => Number(R.get(e)?.value), U = (e, t = 6) => Number(e).toLocaleString("ru-RU", { maximumFractionDigits: t }), _f = (e) => V(R.get(e)?.raw_value ?? R.get(e)?.value ?? "—"), vf = (e) => ({
	mm: "мм",
	cm: "см",
	m: "м",
	m2: "м²",
	m3: "м³",
	ml: "мл",
	kg: "кг",
	count: "шт.",
	rows: "ряды",
	"kg/m": "кг/п.м.",
	"g/m2": "г/м²",
	deg: "°",
	mm_range: "мм"
})[e] || e || "", yf = (e) => {
	let t = R.get(e);
	return t ? `${U(t.value)} ${vf(t.unit)}` : "не задано";
}, bf = (e, t) => e + ":" + t, xf = (e, t) => ff.sheets.find((n) => n.source_id === e && n.pdf_page === t), W = (e, t) => `<button class="link-button" data-fact="${V(e)}">${V(t || R.get(e)?.source.sheet || "Источник")} ↗</button>`, G = (e, t, n, r) => `<button class="source-button" data-sheet="${e}:${t}"${r ? " data-edition=\"" + r + "\"" : ""}>${V(n || xf(e, t)?.sheet || "Лист")}${r === "revision" ? " · редакция" : ""} <span>↗</span></button>`, Sf = B("toast"), Cf;
function wf(e) {
	(document.activeElement?.closest("dialog[open]") || document.querySelector("dialog:modal") || document.fullscreenElement || document.body).append(Sf), Sf.textContent = e, Sf.style.display = "block", clearTimeout(Cf), Cf = setTimeout(() => {
		Sf.style.display = "none", document.body.append(Sf);
	}, 4500);
}
function K(e, t, n) {
	gf++, b?.dispose(), b = null, St(), lr(), ot(), B("dialog-kicker").textContent = e, B("dialog-title").textContent = t, B("dialog-body").innerHTML = `<div class="dialog-content">${n}</div>`, B("source-dialog").open || B("source-dialog").showModal(), B("source-dialog").scrollTop = 0;
}
function Tf(e) {
	return ff.print_sheets[bf(e.source_id, e.pdf_page)].scan;
}
function Ef(e) {
	return `<div class="dialog-links"><a class="sheet-pdf" href="${location.protocol === "file:" && e.offline_pdf ? e.offline_pdf : e.pdf}" download="${e.filename}">Скачать лист А3 · стр. ${e.folio}</a><a href="${e.pdf}" target="_blank" rel="noopener">Открыть векторный PDF ↗</a></div>`;
}
function Df(e, t) {
	let n = bf(e, t);
	return Ef(ff.print_sheets[n]) + G(e, t, xf(e, t)?.scan_reissue ? "Посмотреть исправленный скан" : "Посмотреть исходный скан", "scan");
}
var Of = {
	"opening-lower-chain": {
		key: "house_2:12",
		edition: "source",
		box: "262 402 229 86",
		title: "Пм 1 · нижняя цепь проёма и привязка 520 к оси 3"
	},
	"opening-upper-chain": {
		key: "house_2:12",
		edition: "source",
		box: "262 270 229 64",
		title: "Пм 1 · верхняя цепь у проёма для проверки его положения"
	},
	"flight-chains": {
		key: "house_2:20",
		edition: "source",
		box: "224 71 192 252",
		title: "Лм 1 · верхняя левая схема опалубки, цепи у оси 3"
	},
	"water-at-e": {
		key: "embeds:1",
		edition: "revision",
		box: "84 287 238 92",
		title: "В1-1 · ориентир у Е и две привязки по 250 мм"
	},
	"water-at-g": {
		key: "embeds:1",
		edition: "source",
		box: "84 376 205 108",
		title: "В1-1 · исходный ориентир у Г и две привязки по 250 мм"
	},
	"pr5-west": {
		key: "house_2:18",
		edition: "source",
		box: "105 364 170 118",
		title: "ПР-5 · западная опора, нижняя цепь"
	},
	"lintel-note": {
		key: "house_2:17",
		edition: "revision",
		box: "752 654 292 20",
		title: "Глубина опирания · примечание 1"
	},
	"eave-cleat": {
		key: "house_2:23",
		edition: "source",
		box: "160 144 180 75",
		title: "Сечение 1–1(2) · выноска опорного бруска"
	},
	"eave-angle": {
		key: "house_2:23",
		edition: "source",
		box: "329 121 180 104",
		title: "Сечение 1–1(2) · выноска углового соединителя"
	}
};
function kf(e, t) {
	let n = Of[e];
	return `<button type="button" data-sheet="${n.key}" data-edition="${n.edition}" data-sheet-region="${e}">${V(t)} ↗</button>`;
}
function Af(e, t, n, r) {
	let i = xf(e, t);
	if (!i) return;
	let a = bf(e, t), o = ff.revisions[a];
	n ??= ff.print_sheets[a].active_edition || (o ? "revision" : "source");
	let s = Of[r];
	if (s && (s.key !== a || s.edition !== n)) return;
	let c = o && n === "revision", l = c && !s && o.registration, u = n === "scan", d = c ? o.image : ff.images[a], f = n.startsWith("fragment:") ? n.slice(9) : null, p = ff.fragments?.[f];
	if (f && (!p || p.source_id !== e || p.pdf_page !== t)) return;
	let m = p ? ff.crops[f] : d;
	return z(l ? [
		"foundation",
		...e === "house_1" ? ["floor1"] : [],
		...e === "embeds" ? ["services"] : []
	] : [], () => Rf(i, n, {
		key: a,
		revision: o,
		revised: c,
		registered: l,
		scan: u,
		art: m,
		fragment: p,
		region: s,
		regionId: r
	}), u ? null : m);
}
var jf = null, Mf = !1;
function Nf() {
	history.state?.stageFiles ? history.back() : B("source-dialog").close();
}
var Pf = B("sheet-dialog");
B("sheet-back").onclick = () => history.state?.stageSheet ? history.back() : Pf.close(), Pf.addEventListener("cancel", (e) => {
	history.state?.stageSheet && (e.preventDefault(), history.back());
}), Pf.addEventListener("close", () => {
	gf++, Ff?.(), Ff = null, jf?.dispose(), jf = null, B("sheet-body").replaceChildren();
});
var Ff = null;
function If() {
	if (Pf.open) return;
	let e = B("part-inspection"), t = B("roof-detail-canvas") || B("service-detail-canvas") || document.querySelector("pr5-bearing details[open] canvas"), n = e || (B("source-dialog").open && t ? B("source-dialog") : null);
	if (!n) {
		Pf.showModal();
		return;
	}
	let r = document.activeElement, i = n.scrollTop, a = () => Pf.close(), o = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), B("sheet-back").click());
	};
	Ff = () => {
		n.removeEventListener("keydown", o, !0), n.removeEventListener("close", a), document.body.append(Pf), n.classList.remove("sheet-comparison"), n.scrollTop = i, r.isConnected && r.focus({ preventScroll: !0 });
	}, n.append(Pf), n.classList.add("sheet-comparison"), Pf.show(), n.addEventListener("keydown", o, !0), n.addEventListener("close", a, { once: !0 }), !e && matchMedia("(min-width: 960px)").matches && t.scrollIntoView({ block: "center" }), B("sheet-back").focus({ preventScroll: !0 });
}
function Lf(e) {
	let t = ff.fragments?.[e];
	return t ? G(t.source_id, t.pdf_page, t.title, "fragment:" + e) : "";
}
function Rf(e, t, { key: n, revision: r, revised: i, registered: a, scan: o, art: s, fragment: c, region: l, regionId: u }) {
	let d = document.activeElement?.closest(".sheet-editions, .sheet-fragments"), { source_id: f, pdf_page: p } = e, m = r ? [["revision", f === "embeds" ? "Действующая · В1 у Е" : "Действующая редакция"], ["source", "Исходная оцифровка"]] : [["source", "Действующая · исходная оцифровка"]];
	m.push(["scan", e.scan_reissue ? "Скан проектировщика" : "Исходный скан"]);
	let h = `<div class="sheet-editions" role="group" aria-label="Версия листа">${m.map(([e, r]) => `<button data-sheet="${n}" data-edition="${e}" aria-pressed="${e === t}">${r}</button>`).join("")}</div>`, g = Object.entries(ff.fragments || {}).filter(([, e]) => e.source_id === f && e.pdf_page === p), _ = g.length ? `<details class="sheet-fragments"><summary>Фрагменты исходной оцифровки · ${g.length}</summary><div class="buttons-row">${g.map(([e]) => Lf(e)).join("")}</div></details>` : "", v = i ? r : ff.print_sheets[n], y = o ? `<div class="dialog-links"><a href="${Tf(e)}" target="_blank" rel="noopener">Открыть скан 300 dpi ↗</a><a href="${ff.scans[n]}" download="${f}-page-${p}-preview.webp">Скачать превью скана</a></div>` : Ef(v), T = !a && !o && x(s), E = a ? `<p>${V(r.note)}</p><div class="plan-ruler-tools"></div><div class="sheet-canvas"></div><p class="tiny muted">Свободные измерения приблизительны. Привязка использует геометрию модели. Для разбивки сверяйте подписанные размеры и оси.</p>` : `${i ? "<p>" + V(r.note) + "</p>" : ""}<div class="scan-tools"><button type="button" data-scan-ruler>Линейка по листу</button></div><div class="scan-canvas"><img ${T ? "hidden" : `src="${o ? Tf(e) : s}"`} alt="${o ? "Скан" : "Оцифровка"} · ${V(e.title)}"></div>`, D = c ? `<figure class="sheet-fragment"><figcaption>${V(c.title)} · исходная оцифровка</figcaption><div class="scan-canvas"><img ${T ? "hidden" : `src="${s}"`} alt="${V(c.title)}"></div></figure>` : "", O = `${e.sheet || "ПРИЛОЖЕНИЕ"} / ${{
		house_1: "Альбом 1",
		house_2: "Альбом 2",
		embeds: "Закладные"
	}[f]} · PDF ${p} / ${c ? "Фрагмент" : m.find(([e]) => e === t)?.[1] || m[0][1]}`, ee = B("part-inspection")?.open || B("source-dialog").open && !B("dialog-body").querySelector(".sheet-editions"), te = l ? `<figure class="sheet-fragment"><figcaption>${V(l.title)}</figcaption><div class="scan-canvas"><img hidden alt=""></div></figure>` : "", ne = l ? te + G(f, p, "Весь лист", t) + h + y : h + _ + y + (c ? D : E);
	if (ee) {
		if (jf?.dispose(), jf = null, B("sheet-kicker").textContent = O, B("sheet-title").textContent = e.title, B("sheet-body").innerHTML = "<div class=\"dialog-content\">" + ne + "</div>", history.state?.stageFiles && !B("part-inspection")?.open) {
			let e = {
				...history.state,
				stageSheet: {
					s: f,
					p,
					version: t,
					regionId: u
				}
			};
			history[history.state.stageSheet ? "replaceState" : "pushState"](e, "");
		}
		If(), Pf.scrollTop = 0;
	} else K(O, e.title, ne);
	let re = B(ee ? "sheet-body" : "dialog-body");
	d && (re.querySelector(".sheet-editions [aria-pressed=true]") || re.querySelector(".sheet-fragments summary"))?.focus({ preventScroll: !0 });
	let ie = (e) => {
		ee ? jf = e : b = e;
	};
	if (a) ie(new S(re.querySelector(".sheet-canvas"), re.querySelector(".plan-ruler-tools"), n, { sites: f === "embeds" ? I.services.map((e) => Gl(e, !0)) : [] }));
	else {
		let e = re.querySelector(".scan-canvas"), t = e.querySelector("img"), r = re.querySelector("[data-scan-ruler]");
		if (o && (t.onerror = () => {
			t.onerror = null, t.src = ff.scans[n];
		}), l && T && T.setAttribute("viewBox", l.box), T && (T.classList.add("sheet-art"), T.setAttribute("width", "100%"), T.removeAttribute("height"), e.append(T)), w(e), c || l) return;
		r.onclick = () => {
			T && (T.remove(), t.src = s, t.hidden = !1), ie(new C(e, r.parentElement, t));
		};
	}
}
function zf(e) {
	return z(["facts", "foundation"], () => Bf(e));
}
function Bf(e) {
	let t = R.get(e);
	if (!t) return;
	let n = t.source;
	K("Происхождение значения", t.label, `<div class="fact-meta"><div>Исходная запись<b>${I.foundation.quantity_changes[e] ? lp(e) : V(t.raw_value ?? "расчёт") + " " + vf(t.unit)}</b><span>${V(t.value)}</span></div><div>Вид значения<b>${t.verification === "visually_verified" ? "Подпись на листе" : "Расчётное значение"}</b></div><div>Лист и страница<b>${V(n.sheet || "Приложение")}</b><span>${V(n.filename)} · PDF ${n.pdf_page}</span></div></div>${t.note ? `<p>${V(t.note)}</p>` : ""}<p class="tiny muted">Область: ${V(n.location)}</p>${Df(n.source_id, n.pdf_page)}<img src="${ff.images[bf(n.source_id, n.pdf_page)]}" alt="Оцифровка исходного листа ${V(n.sheet)}">`);
}
function Vf(e) {
	return z(["roof-index"], () => Hf(e));
}
function Hf(e) {
	let t = I.roof_nodes.find((t) => t.id === e);
	if (!t) return;
	let n = ff.roof_detail_ids?.includes(e) ?? I.roof_details?.some((t) => t.id === e);
	K(t.reference, t.title, `<p>${V(t.note)}</p>${n ? `<button data-roof-detail="${V(e)}">Детали узла в 3D</button>` : "<p>Для осмотра доступны эскиз и лист проекта.</p>"}<img src="${ff.crops[e]}" alt="${V(t.title)}">${Lf(e)}${Df(t.source_id, t.pdf_page)}${G(t.source_id, t.pdf_page, "Открыть полный лист")}`);
}
B("source-dialog").addEventListener("close", () => {
	B("source-dialog").open || (Mf = !1, Cu = !1, gf++, b?.dispose(), b = null, St(), lr(), ot());
}), B("dialog-close").onclick = Nf, B("source-dialog").addEventListener("click", (e) => {
	e.target === B("source-dialog") && Nf();
}), B("source-dialog").addEventListener("cancel", (e) => {
	history.state?.stageFiles && (e.preventDefault(), Nf());
}), document.addEventListener("click", (e) => {
	if (e.target.closest("[data-print-foundation]")) {
		let e = document.createElement("a");
		e.href = ff.foundation_plan_pdf, e.download = "foundation-plan-A3.pdf", e.click();
		return;
	}
	let t = e.target.closest("[data-anchor-plan]");
	if (t) {
		gu(Wf !== "model" || N.waterCorner, t.dataset.anchorPlan);
		return;
	}
	if (e.target.closest("[data-foundation-geometry]")) {
		Up();
		return;
	}
	let n = e.target.closest("[data-fact]"), r = e.target.closest("[data-sheet]"), i = e.target.closest("[data-node]");
	if (n) zf(n.dataset.fact);
	else if (r) {
		let [e, t] = r.dataset.sheet.split(":");
		Af(e, Number(t), r.dataset.edition, r.dataset.sheetRegion);
	} else i && Vf(i.dataset.node);
});
var q = null, Uf = null, J = "foundation", Wf = "model", Gf = {
	base: [
		.53,
		.41,
		.3
	],
	gravel: [
		.78,
		.64,
		.43
	],
	blinding: [
		.79,
		.79,
		.72
	],
	membrane: [
		.19,
		.35,
		.42
	],
	slab: [
		.65,
		.7,
		.7
	],
	beams: [
		.49,
		.56,
		.55
	],
	bottom: [
		.04,
		.34,
		.55
	],
	top: [
		.83,
		.31,
		.07
	],
	chair: [
		.76,
		.55,
		.24
	],
	beamsteel: [
		.46,
		.35,
		.26
	],
	services: [
		.25,
		.5,
		.61
	],
	walls1: [
		.83,
		.83,
		.68
	],
	walls2: [
		.78,
		.8,
		.65
	],
	slab2: [
		.68,
		.73,
		.63
	],
	roof: [
		.36,
		.22,
		.18
	],
	guide: [
		.65,
		.71,
		.62
	]
}, Y = {
	stairsLower: ["Лестница · нижний марш", [
		.6,
		.66,
		.56
	]],
	stairsUpper: ["Лестница · верхний марш", [
		.66,
		.71,
		.61
	]],
	stairLanding: ["Площадка · верх по плану", [
		.68,
		.7,
		.57
	]],
	stairBrick: ["Простенки · условная высота", [
		.65,
		.44,
		.29
	]],
	stairFinish: ["Керамогранит под известняк · Лм 1", [
		.77,
		.72,
		.65
	]],
	stairChecks: ["Лестница / проём", [
		.75,
		.43,
		.17
	]],
	gravel20: ["Щебень 20–40", Gf.base],
	gravel5: ["Щебень 5–10", Gf.gravel],
	blinding: ["Подготовка В10", Gf.blinding],
	membrane: ["Гидроизоляция", Gf.membrane],
	slab: ["Плита 300 мм", Gf.slab],
	beams: ["Ростверки", Gf.beams],
	bottom: ["Нижняя сетка · поз.1", Gf.bottom],
	top: ["Верхняя сетка · поз.2", Gf.top],
	chair: ["Фиксаторы · поз.3", Gf.chair],
	beamsteel: ["Арматура ростверка", Gf.beamsteel],
	edgesteel: ["П-детали · поз.7", Gf.top],
	services: ["Маркеры закладных XY", Gf.services],
	walls1: ["1-й этаж · размерный вариант", Gf.walls1],
	floor1Frame: ["Каркасные перегородки 1-го этажа", [
		.47,
		.57,
		.54
	]],
	floor1Brick: ["Кирпичные вентблоки 1-го этажа", [
		.57,
		.36,
		.25
	]],
	floor1Lintels: ["Бетон перемычек 1-го этажа", [
		.6,
		.65,
		.6
	]],
	floor1LintelXps: ["Утеплитель перемычек 1-го этажа", [
		.89,
		.52,
		.27
	]],
	slab2: ["Перекрытие Пм 1", Gf.slab2],
	walls2: ["2-й этаж · эскиз", Gf.walls2],
	roof: ["Крыша · эскиз", Gf.roof]
};
Y.roof = ["Кровля · размерный вариант АР-8", Gf.roof], Y.atticLining = ["Подшивка мансарды и оконные откосы", [
	.94,
	.92,
	.87
]], Y.doorFittingGuide = ["Зона вентрешётки по АР-2", [
	.92,
	.64,
	.22
]], Y.stairGuards = ["Стойки и кронштейны · тёмный графит", [
	.22,
	.225,
	.23
]], Y.stairHandrail = ["Поручни · натуральный дуб", [
	.7,
	.53,
	.35
]], Y.stairPartitions = ["Ограждающие стены лестницы", [
	.47,
	.6,
	.55
]], Y.boilerPlaster = ["Котельная · светлая отделка стен", [
	.89,
	.87,
	.81
]], Y.boilerTiles = ["Котельная · керамическая плитка", [
	.73,
	.75,
	.72
]], Y.roofCheeks = ["Боковины под свесами · вариант", [
	.47,
	.36,
	.28
]], Y.roofReturns = ["Перепады кровли · геометрия", [
	.73,
	.49,
	.27
]], Y.walls2 = ["Мансарда · план / условный верх", Gf.walls2], Y.upperFrame = ["Каркас 200 · план / условный верх", [
	.47,
	.6,
	.55
]], Y.beamL = ["Г-детали · поз.4", [
	.35,
	.49,
	.58
]], Y.beamPinExt = ["Наружные шпильки · поз.5", [
	.55,
	.4,
	.55
]], Y.beamPinInt = ["Внутренние шпильки · поз.8", [
	.27,
	.57,
	.51
]], Y.rebarChecks = ["Метки участков на проверку", [
	.76,
	.44,
	.2
]], Y.meshSeatLower = ["Нижняя сетка · два направления", [
	.27,
	.45,
	.68
]], Y.meshSeatUpper = ["Верхняя сетка · два направления", [
	.26,
	.55,
	.43
]], Y.meshSeatChair = ["Фиксатор поз. 3", [
	.9,
	.49,
	.16
]], Y.meshSeatOutline = ["Грани фрагмента плиты", [
	.54,
	.59,
	.57
]], Y.meshSeatMarker = ["Разница с отметкой касания", [
	.83,
	.28,
	.16
]], Y.edgeLinksX = ["Хомуты вдоль X", [
	.82,
	.48,
	.19
]], Y.edgeLinksY = ["Хомуты вдоль Y", [
	.26,
	.46,
	.64
]], Y.edgeLinksConcrete = ["Грани плиты", [
	.54,
	.59,
	.57
]], Y.edgeLinksBeam = ["Стержень поз. 4", [
	.76,
	.27,
	.21
]], Y.beamStarter1 = ["Нижняя сетка", [
	.49,
	.56,
	.61
]], Y.beamStarter2 = ["Верхняя сетка", [
	.28,
	.6,
	.47
]], Y.beamStarter4 = ["Г-образный стержень поз. 4", [
	.82,
	.26,
	.2
]], Y.beamStarter6 = ["Продольные стержни поз. 6", [
	.86,
	.62,
	.15
]], Y.beamStarter7 = ["Краевой хомут поз. 7", [
	.29,
	.48,
	.73
]], Y.beamStarterConcrete = ["Грани бетона", [
	.58,
	.61,
	.58
]], Y.pinCasePins = ["Шпильки с загибами", [
	.53,
	.34,
	.66
]], Y.pinCaseTurning = ["Шпильки поперечного направления", [
	.26,
	.48,
	.66
]], Y.pinCaseLong = ["Продольные стержни поз. 6", [
	.86,
	.62,
	.15
]], Y.pinCaseStarters = ["Г-образные стержни поз. 4", [
	.82,
	.26,
	.2
]], Y.pinCaseConcrete = ["Грани бетона", [
	.58,
	.61,
	.58
]], Y.longitudinalUpper = ["Продольные · верхний ярус", [
	.23,
	.45,
	.67
]], Y.longitudinalLower = ["Продольные · нижний ярус", [
	.83,
	.58,
	.18
]], Y.longitudinalConcrete = ["Грани ростверков", [
	.58,
	.61,
	.58
]], Y.edgeMeshX = ["Верхняя сетка · X", [
	.28,
	.46,
	.71
]], Y.edgeMeshY = ["Верхняя сетка · Y", [
	.24,
	.57,
	.37
]], Y.edgeMeshEnds = ["Торцы у перехода", [
	.85,
	.24,
	.16
]], Y.edgeMeshOutline = ["Граница полосы", [
	.41,
	.45,
	.38
]], Y.passageTrialOrigin = ["Ориентир ВК-1", [
	.65,
	.34,
	.2
]], Y.passageTrialSleeve = ["Положение гильзы · проба", [
	.2,
	.53,
	.39
]], Y.passageTrialField = ["Расположение арматуры", [
	.4,
	.44,
	.48
]], Y.passageTrialClash = ["Стержни в габарите гильзы", [
	.85,
	.23,
	.16
]], Y.passageTrialLap = ["Ближайший участок нахлёста", [
	.79,
	.53,
	.15
]], Y.passageBypassSleeve = ["Габарит гильзы Ø200", [
	.35,
	.44,
	.5
]], Y.passageBypassOrigin = ["Габарит до увязки с обходом", [
	.73,
	.45,
	.21
]], Y.passageBypassRoute = ["Пробный обход Ø12", [
	.1,
	.5,
	.39
]], Y.passageBypassAxis = ["Прямые оси стержней", [
	.51,
	.56,
	.61
]], Y.passageBypassConflict = ["Стержень без обхода", [
	.78,
	.28,
	.19
]], Y.passageBypassObstacle = ["Деталь, мешающая обходу", [
	.74,
	.48,
	.19
]], Y.passageRefitPieces = ["Детали с уточнёнными стыками", [
	.34,
	.46,
	.56
]], Y.passageRefitBend = ["Деталь с обходом", [
	.1,
	.5,
	.39
]], Y.passageRefitPrior = ["Прежние участки нахлёста", [
	.69,
	.39,
	.24
]], Y.passageRefitLap = ["Нахлёсты после переноса", [
	.84,
	.61,
	.21
]], Y.passageRefitSleeve = ["Габарит гильзы", [
	.35,
	.44,
	.5
]], Y.sewerProfileAxis = ["К1 · трасса под плитой Ø110", [
	.62,
	.31,
	.18
]], Y.sewerProfileRisers = ["Вертикальные проходы", [
	.33,
	.48,
	.56
]], Y.sewerProfileBed = ["Низ основания Фм 1", [
	.57,
	.61,
	.49
]], Y.sewerProfileGap = ["Просвет до низа основания", [
	.8,
	.25,
	.17
]], Y.fm1SpliceSteel = ["Детали полевой сетки", [
	.27,
	.45,
	.53
]], Y.fm1SpliceMarks = ["Участки нахлёстов 600 мм", [
	.95,
	.64,
	.14
]], Y.fm1SpliceOutline = ["Границы плиты", [
	.54,
	.59,
	.57
]], Y.fm1SpliceSleeves = ["Гильзы с изменением проверки", [
	.86,
	.3,
	.18
]], Y.foundationXpsLocal = ["Цокольный XPS · разрез 2–2", [
	.91,
	.5,
	.2
]], Y.baseUnderSlab = ["Основание в пятне плиты", [
	.33,
	.43,
	.47
]], Y.baseExtension = ["Условный вынос основания", [
	.71,
	.54,
	.29
]], Y.apronVertical = ["Вертикальный XPS · 50 мм", [
	.86,
	.47,
	.18
]], Y.plinthFinishBacked = ["Каменная отделка по XPS", [
	.72,
	.71,
	.66
]], Y.plinthFinishUpper = ["Каменная отделка выше XPS", [
	.95,
	.57,
	.23
]], Y.plinthFinishXps = ["Продолжение XPS · примерка", [
	.86,
	.47,
	.18
]], Y.apronTop = ["Отмостка · верхний XPS 50 мм", [
	.39,
	.65,
	.47
]], Y.apronBottom = ["Отмостка · нижний XPS 50 мм", [
	.19,
	.47,
	.39
]], Y.apronExclusion = ["Полоса внутри плиты · исключено", [
	.88,
	.22,
	.13
]], Y.apronProfileWall = ["Отмостка у цоколя · уклон", [
	.49,
	.55,
	.58
]], Y.apronProfileEdge = ["Отмостка у кромок и углов · уклон", [
	.73,
	.58,
	.36
]], Y.apronProfileConcrete = ["Фрагмент Фм 1 у отмостки", Gf.beams], Y.waterproofSlab = ["Гидроизоляция · торцы плиты", [
	.06,
	.3,
	.58
]], Y.waterproofBeams = ["Гидроизоляция · грани ростверка", [
	.1,
	.64,
	.56
]], Y.garageDrainSlab = ["Фм 1 у ворот", Gf.slab], Y.garageDrainApron = ["Отмостка перед воротами", [
	.52,
	.57,
	.58
]], Y.garageDrainXps = ["XPS отмостки", [
	.25,
	.49,
	.35
]], Y.garageDrainGrate = ["Габарит решётки", [
	.34,
	.39,
	.45
]], Y.garageDrainPit = ["Габарит приямка", [
	.62,
	.49,
	.28
]], Y.garageDrainPipe = ["Труба водоотвода", [
	.17,
	.46,
	.64
]], Y.garageDrainScreed = ["Стяжка гаража · примерка", [
	.67,
	.58,
	.47
]], Y.garageDrainFinish = ["Покрытие гаража · примерка", [
	.33,
	.57,
	.49
]], Y.garageDrainFlow = ["Линия стока · пробные отметки", [
	.04,
	.38,
	.64
]], Y.partitionSupports = ["Опорные полосы на Фм 1", [
	.6,
	.54,
	.47
]], Y.partitionBaseEnvelope = ["Габариты до плиты", [
	.82,
	.42,
	.16
]], Y.partitionBaseWall = ["Низ перегородок", [
	.59,
	.62,
	.68
]], Y.gateJambSlab = ["Плита Фм 1 · фрагмент", Gf.slab], Y.gateJambPlinth = ["Ростверк · фрагмент", Gf.beams], Y["gateJamb-aac"] = ["Газобетон · 400 мм", [
	.7,
	.73,
	.75
]], Y["gateJamb-brick"] = ["Лицевой кирпич · 120 мм", [
	.65,
	.39,
	.26
]], Y["gateJamb-xps"] = ["XPS · 50 мм", [
	.36,
	.63,
	.42
]], Y.gateJambJoint = ["Рабочий шов · поверхность контакта", [
	.04,
	.59,
	.44
]], Y.gateJambSection = ["Ростверк · вырезка внутри бетона", Gf.beams], Y.gateJambLongitudinal = ["Четыре прямых стержня поз. 6", [
	.03,
	.58,
	.43
]], Y.gateJambGap = ["Полоса над разрывом ростверка", [
	.94,
	.3,
	.12
]], Y.pr2JointBrick = ["ВК-3 · кладка с карманом", [
	.59,
	.36,
	.25
]], Y.pr2JointConcrete = ["ПР-2 · бетон", [
	.48,
	.56,
	.66
]], Y.pr2JointPocket = ["Карман в кладке под ПР-2", [
	.91,
	.47,
	.18
]], Y.pr2JointDuct = ["Ближайший канал и подвод", [
	.14,
	.47,
	.68
]], Y.pr2JointSteel = ["Арматура ПР-2", [
	.26,
	.3,
	.35
]], Y.tambourThreshold = ["Участок под дверью 4", [
	.6,
	.29,
	.15
]], Y.tambourThresholdSlab = ["Плита Фм 1 · фрагмент", Gf.slab], Y.tambourThresholdTop = ["Верхняя армированная стяжка · 90 мм", [
	.66,
	.68,
	.72
]], Y["tambourThreshold-sand"] = ["Засыпка песком", [
	.83,
	.7,
	.49
]], Y["tambourThreshold-screed"] = ["Нижняя армированная стяжка", [
	.49,
	.56,
	.61
]], Y["tambourThreshold-insulation"] = ["XPS по обе стороны", [
	.31,
	.65,
	.48
]], Y["tambourThreshold-tile"] = ["Тамбур · плитка 10 мм", [
	.41,
	.51,
	.65
]], Y["tambourThreshold-pad"] = ["Гостиная · подложка XPS 3 мм", [
	.24,
	.54,
	.42
]], Y["tambourThreshold-laminate"] = ["Гостиная · ламинат 7 мм", [
	.68,
	.42,
	.22
]], Y.belt1Concrete = ["Бетон пояса Мп 1", [
	.56,
	.6,
	.64
]], Y.belt1Xps = ["Утепление пояса Мп 1", [
	.89,
	.52,
	.27
]], Y.belt1StairConflict = ["Пересечение Мп 1 и Лм 1", [
	.94,
	.35,
	.1
]], Y.stairStarterFoot = ["Фм 1 под нижним маршем", [
	.52,
	.57,
	.58
]], Y.stairStarterBars = ["Выпуски Лм 1 · поз. 1", [
	.16,
	.42,
	.62
]], Y.stairStarterHits = ["Выпуски Лм 1 у пересечения", [
	.87,
	.3,
	.13
]], Y.stairStarterFoundationSteel = ["Стержень сетки Фм 1 в створе выпусков", [
	.28,
	.28,
	.33
]], Y.stairStarterCage = ["Каркас нижней опоры Лм 1 · поз. 2 и 3", [
	.16,
	.49,
	.34
]], Y.stairFootFork = ["Верхние ветви поз. 4", [
	.16,
	.42,
	.64
]], Y.stairFootConflict = ["Верхние ветви поз. 4 с пересечением", [
	.87,
	.3,
	.13
]], Y.stairFootDatum = ["Отметка угла по размеру 465 мм", [
	.86,
	.48,
	.1
]], Y.stairRaisedSoffit = ["Нижний марш по размеру 465 мм", [
	.6,
	.66,
	.56
]], Y.stairSoffitLowerSteel = ["Нижний ряд поз. 4", [
	.16,
	.42,
	.64
]], Y.stairSoffitCross = ["Нижние поперечины поз. 6", [
	.16,
	.49,
	.34
]], Y.stairSoffitCollisions = ["Поперечины поз. 6 с пересечениями", [
	.87,
	.3,
	.13
]], Y.landingSeatBrick = ["Кирпичные простенки КЖ-15", [
	.65,
	.37,
	.27
]], Y.landingSeatWall = ["Стена котельной АР-9", [
	.42,
	.61,
	.53
]], Y.landingSeatShared = ["Общая кладка выше порядовки", [
	.88,
	.57,
	.2
]], Y.landingSeatBase = ["Общая кладка ниже порядовки", [
	.56,
	.32,
	.14
]], Y.stairFieldSteel = ["Прямые участки маршей Лм 1 · поз. 4", [
	.3,
	.23,
	.56
]], Y.stairStepSketch = ["Плечи деталей ступеней Лм 1 · поз. 5", [
	.66,
	.44,
	.14
]], Y.stairTransverseSteel = ["Поперечные стержни Лм 1 · поз. 6", [
	.08,
	.48,
	.57
]], Y.stairHeadEnd = ["Торец Лм 1 у Пм 1", [
	.17,
	.58,
	.42
]], Y.stairHeadNorth = ["Северное касание Лм 1 и Пм 1", [
	.13,
	.48,
	.69
]], Y.stairHeadGuide = ["Зазор и продолжения осей · Лм 1", [
	.81,
	.41,
	.15
]], Y.stairHeadFlightSteel = ["Лм 1 · проверяемые стержни", [
	.09,
	.62,
	.67
]], Y.stairHeadBeltSteel = ["Мп 1 · проверяемые стержни", [
	.94,
	.38,
	.13
]], Y.stairHeadProjectionIn = ["Трассировка осей в бетоне", [
	.09,
	.45,
	.71
]], Y.stairHeadProjectionOut = ["Трассировка осей вне бетона", [
	.79,
	.24,
	.18
]], Y.stairHeadProjectionCross = ["Пересечение осей", [
	.87,
	.52,
	.13
]], Y.stairHeadRoute = ["Ломаная ось нижнего ряда", [
	.1,
	.65,
	.33
]], Y.stairHeadRouteContext = ["Смежная арматура и проходки", [
	.43,
	.47,
	.54
]], Y.stairEndCongested = ["Деталь 5 с плечом 440 мм", [
	.82,
	.24,
	.17
]], Y.stairEndShort = ["Прямые плечи детали 5", [
	.15,
	.59,
	.33
]], Y.stairEndTransverse = ["Поперечины позиции 6", [
	.8,
	.49,
	.18
]], Y.stairLandingContacts = ["Касания площадки, маршей и Фм 1", [
	.17,
	.58,
	.42
]], Y.stairLandingConflict = ["Кирпич / AAC · общий габарит", [
	.82,
	.33,
	.15
]], Y.belt1Longitudinal = ["Мп 1 · продольные стержни", [
	.28,
	.25,
	.54
]], Y.belt1Transverse = ["Мп 1 · поперечные детали", [
	.17,
	.53,
	.49
]], Y.masonryRegularSteel = ["Кладка · арматура рядов", [
	.27,
	.28,
	.58
]], Y.masonryCornerBase = ["Газобетон под штрабами", [
	.68,
	.66,
	.6
]], Y.masonryCornerGroove = ["Габариты штраб", [
	.18,
	.64,
	.53
]], Y.masonryCornerSteel = ["Арматура А500С Ø8", [
	.2,
	.29,
	.68
]], Y.masonryJunctionHost = ["Наружная стена", [
	.66,
	.65,
	.58
]], Y.masonryJunctionBranch = ["Примыкающая стена", [
	.7,
	.56,
	.4
]], Y.masonryJunctionTooth = ["Заход блока", [
	.22,
	.48,
	.7
]], Y.masonryJunctionConflict = ["Пересечение штраб при удлинении", [
	.84,
	.29,
	.2
]], Y.ventInletMesh = ["Сетки боковых подводов · примерка", [
	.16,
	.27,
	.3
]], Y.ventCoordBrick = ["ВК-2 · кирпич под срезом", [
	.59,
	.39,
	.31
]], Y.ventCoordAac = ["Стена · газобетон под срезом", [
	.66,
	.66,
	.59
]], Y.ventCoordThroat = ["Подвод по АР-20", [
	.2,
	.54,
	.47
]], Y.ventCoordPassage = ["Примерка просвета", [
	.2,
	.42,
	.76
]], Y.ventCoordExit = ["Проверенный объём за выходом", [
	.2,
	.61,
	.78
]], Y.ventCoordFill = ["Примерка заделки исходного подвода", [
	.87,
	.5,
	.21
]], Y.shaftBedContext = ["Кладка под горизонтальным сечением", [
	.59,
	.39,
	.31
]], Y.shaftBedArea = ["Площадь кладки под сетку", [
	.31,
	.6,
	.5
]], Y.shaftBedConflict = ["Общий участок с ПР-2", [
	.82,
	.3,
	.22
]], Y.shaftBedWireX = ["Прутки кладочной сетки вдоль X", [
	.21,
	.32,
	.72
]], Y.shaftBedWireY = ["Прутки кладочной сетки вдоль Y", [
	.27,
	.2,
	.44
]], Y.shaftCourseWhole = ["Целый кирпич 250 × 120 × 65 мм", [
	.64,
	.33,
	.23
]], Y.shaftCourseHalf = ["Половинки 120 × 120 × 65 мм", [
	.83,
	.57,
	.3
]], Y.shaftCourseCut = ["Подрезанные детали", [
	.72,
	.42,
	.15
]], Y.shaftCourseBelow = ["Предыдущий ряд", [
	.58,
	.48,
	.42
]], Y.shaftSlabContext = ["Бетон перекрытия у шахты", [
	.53,
	.57,
	.56
]], Y.shaftSlabBrick = ["Кирпич шахты в перекрытии", [
	.58,
	.36,
	.26
]], Y.shaftSlabRecess = ["Бетон в зоне пробного зазора", [
	.93,
	.51,
	.15
]], Y.serviceSteelSlab = ["Бетон Пм 1", [
	.6,
	.68,
	.61
]], Y.serviceSteelPipe = ["Труба на исходной оси", [
	.79,
	.47,
	.22
]], Y.serviceSteelBars = ["Арматура в модели", [
	.3,
	.43,
	.46
]], Y.serviceSteelHits = ["Арматура, пересекающая трубу", [
	.89,
	.22,
	.16
]], Y.serviceSteelShift = ["Труба на пробной оси", [
	.22,
	.62,
	.46
]], Y.entranceArchBacking = ["Кладка над наружной аркой входа", [
	.78,
	.74,
	.63
]], Y.facingAngleTrial = ["Уголок облицовки · примерка", [
	.15,
	.31,
	.56
]], Y.entryPortalContext = ["Облицовка рядом с аркой", [
	.53,
	.37,
	.26
]], Y.entryPortalBrick = ["Лицевая кладка арки", [
	.61,
	.43,
	.31
]], Y.entryPortalSteel = ["Стальная полка арки", [
	.15,
	.31,
	.56
]], Y.entryPortalBed = ["Опорные постели арки", [
	.76,
	.65,
	.48
]], Y.entryPortalXps = ["Местный XPS арки", [
	.89,
	.52,
	.27
]], Y.entryPortalDecor = ["Арочный профиль и замок", [
	.83,
	.78,
	.64
]], Y.entryPortalConcrete = ["Примыкающая бетонная ПР-4", [
	.6,
	.65,
	.6
]], Y.entryPortalPlinth = ["Фрагменты ростверка под аркой", Gf.beams], Y.lintelLongitudinal = ["Перемычки · продольные стержни", [
	.13,
	.31,
	.59
]], Y.lintelStirrups = ["Перемычки · хомуты, примерка", [
	.83,
	.39,
	.14
]], Y.lintelLongitudinalUpper = ["Перемычки мансарды · продольные стержни", [
	.13,
	.31,
	.59
]], Y.lintelStirrupsUpper = ["Перемычки мансарды · хомуты, примерка", [
	.83,
	.39,
	.14
]], Y.upperMasonryRegularSteel = ["Мансарда · арматура рядов", [
	.27,
	.28,
	.58
]], Y.upperMasonryWindowSteel = ["Мансарда · арматура под окнами", [
	.84,
	.36,
	.17
]], Y.masonryWindowSteel = ["Кладка · арматура под окнами", [
	.84,
	.36,
	.17
]], Y.belt1Vertical = ["Мп 1 · вертикальные детали", [
	.83,
	.4,
	.16
]], Y.upperLintels = ["Перемычки мансарды", [
	.52,
	.55,
	.57
]], Y.upperLintelConflict = ["Бетон ПР-1 в теле мауэрлатов", [
	.85,
	.18,
	.14
]], Y.upperLintelXpsConflict = ["XPS ПР-1 в теле мауэрлатов", [
	.87,
	.53,
	.16
]], Y.dormerFrontonAac = ["Контакт подошвы с газобетоном", [
	.15,
	.55,
	.39
]], Y.dormerFrontonTimber = ["Фрагменты двух мауэрлатов", [
	.65,
	.52,
	.39
]], Y.upperLintelXps = ["Утеплитель перемычек мансарды", [
	.88,
	.52,
	.23
]], Y.roofBeltLongitudinal = ["Мп 2 · продольные стержни", [
	.28,
	.25,
	.54
]], Y.roofBeltVertical = ["Мп 2 · вертикальные детали", [
	.83,
	.4,
	.16
]], Y.roofBeltTransverse = ["Мп 2 · поперечины", [
	.17,
	.53,
	.49
]], Y.slabMeshLower = ["Пм 1 · нижняя сетка", [
	.23,
	.29,
	.6
]], Y.slabMeshUpper = ["Пм 1 · верхняя сетка", [
	.12,
	.57,
	.43
]], Y.slabSpliceMarks = ["Пм 1 · полосы нахлёстов", [
	.88,
	.47,
	.15
]], Y.slabTrimCovered = ["Пм 1 · оси с отступом", [
	.15,
	.38,
	.66
]], Y.slabTrimReduced = ["Пм 1 · оси с уменьшенным отступом", [
	.83,
	.49,
	.13
]], Y.slabTrimOutside = ["Пм 1 · оси за границей бетона", [
	.85,
	.25,
	.18
]], Y.slabTrimGap = ["Пм 1 · полоса между лестницей и ВК-2", [
	.88,
	.51,
	.14
]], Y.slabTrimPlan = ["Пм 1 · группы по КЖ-7", [
	.06,
	.68,
	.58
]], Y.slabPlanFitConcrete = ["Пм 1 · бетон под срезом", [
	.59,
	.64,
	.61
]], Y.slabPlanFitFits = ["Обрамление · подходящая ось", [
	.1,
	.56,
	.38
]], Y.slabPlanFitTrial = ["Обрамление · проверяемая ось", [
	.21,
	.43,
	.72
]], Y.slabPlanFitMissing = ["Ось без принятого отступа", [
	.83,
	.37,
	.24
]], Y.slabPlanFitConflict = ["Стержень в месте пересечения", [
	.79,
	.22,
	.18
]], Y.slabSpliceRefitConcrete = ["Бетон под арматурой", [
	.59,
	.64,
	.61
]], Y.slabSpliceRefitTrim = ["Обрамление проёма", [
	.21,
	.43,
	.72
]], Y.slabSpliceRefitPrior = ["Сетка · исходный нахлёст", [
	.79,
	.22,
	.18
]], Y.slabSpliceRefitRefit = ["Сетка · перенесённый нахлёст", [
	.1,
	.56,
	.38
]], Y.slabSpliceRefitPipe = ["Вертикальная проходка трубы", [
	.88,
	.49,
	.2
]], Y.slabChairSeatConcrete = ["Низ бетона Пм 1", [
	.7,
	.74,
	.71
]], Y.slabChairSeatLower = ["Нижняя сетка", [
	.35,
	.39,
	.42
]], Y.slabChairSeatUpper = ["Верхняя сетка", [
	.2,
	.43,
	.74
]], Y.slabChairSeatObstacle = ["Обрамление и другие помехи", [
	.77,
	.21,
	.17
]], Y.slabChairSeatChair = ["Фиксатор позиции 3", [
	.12,
	.59,
	.37
]], Y.slabHoopPhaseConcrete = ["Низ Пм 1", [
	.7,
	.74,
	.71
]], Y.slabHoopPhaseField = ["Сетки Пм 1", [
	.32,
	.41,
	.5
]], Y.slabHoopPhaseTrim = ["Обрамление", [
	.19,
	.39,
	.73
]], Y.slabHoopPhaseOther = ["Фиксаторы и трубы", [
	.79,
	.48,
	.2
]], Y.slabHoopPhaseFit = ["Свободные прямые участки хомутов", [
	.09,
	.58,
	.31
]], Y.slabHoopPhaseBlocked = ["Исключённые хомуты", [
	.81,
	.24,
	.18
]], Y.slabTrimLevelConcrete = ["Низ Пм 1", [
	.7,
	.74,
	.71
]], Y.slabTrimLevelField = ["Полевые сетки", [
	.37,
	.41,
	.45
]], Y.slabTrimLevelHoop = ["Хомуты", [
	.82,
	.48,
	.17
]], Y.slabTrimLevelOther = ["Фиксаторы и трубы", [
	.58,
	.42,
	.63
]], Y.slabTrimLevelX = ["Обрамление вдоль X", [
	.14,
	.36,
	.77
]], Y.slabTrimLevelY = ["Обрамление вдоль Y", [
	.09,
	.61,
	.31
]], Y.slabTrimLevelBlocked = ["Оси с пересечениями", [
	.8,
	.22,
	.17
]], Y.slabChairAxis = ["Пм 1 · фиксаторы при размере до оси", [
	.08,
	.45,
	.64
]], Y.slabChairSurface = ["Пм 1 · фиксаторы при размере до поверхности", [
	.84,
	.3,
	.17
]], Y.slabChairRejected = ["Пм 1 · пропуски фиксаторов", [
	.63,
	.31,
	.12
]], Y.slabHoopClear = ["Хомуты Пм 1 · проходят поле", [
	.12,
	.41,
	.57
]], Y.slabHoopField = ["Хомуты Пм 1 · пересекают сетку", [
	.92,
	.46,
	.11
]], Y.slabHoopCover = ["Хомуты Пм 1 · уменьшенный отступ", [
	.72,
	.63,
	.17
]], Y.slabHoopOutside = ["Хомуты Пм 1 · выходят из бетона", [
	.85,
	.22,
	.15
]], Y.slabHoopMutual = ["Хомуты Пм 1 · пересекаются плечами", [
	.62,
	.23,
	.69
]];
function X(e, t, n = {}) {
	return e.addLayer(t, Y[t]?.[1] || Gf.guide, n);
}
function Kf(e, t, n) {
	let r = [];
	for (let i = 0; i < e.length; i++) {
		let a = e[i], o = e[(i + 1) % e.length], s = 1 - t;
		(a[t] <= n && o[t] > n || o[t] <= n && a[t] > n) && r.push(a[s] + (n - a[t]) / (o[t] - a[t]) * (o[s] - a[s]));
	}
	return r.sort((e, t) => e - t);
}
function qf(e, t, n, r, i = 200, a = !1, o = [0, 1]) {
	for (let s of o) {
		let o = Math.ceil(Math.min(...n.map((e) => e[s])) / i) * i, c = Math.max(...n.map((e) => e[s]));
		for (let l = o; l < c; l += i) {
			let i = Kf(n, s, l);
			for (let n = 0; n + 1 < i.length; n += 2) {
				let o = i[n], c = i[n + 1];
				if (c <= o) continue;
				let u = s === 0 ? [
					l,
					o,
					r
				] : [
					o,
					l,
					r
				], d = s === 0 ? [
					l,
					c,
					r
				] : [
					c,
					l,
					r
				];
				a ? e.tube(t, u, d, 6) : e.line(t, u, d);
			}
		}
	}
}
function Jf(e, t = !1) {
	let n = e.addLayer("guides", Gf.guide, {
		order: 0,
		showEdges: !0
	}), r = t ? 1800 : 22e3, i = t ? 400 : 2e3, a = -1300;
	for (let o = t ? -r : -2e3; o < r; o += i) e.line(n, [
		o,
		t ? -r : -2e3,
		a
	], [
		o,
		r,
		a
	]);
	for (let o = t ? -r : -2e3; o < r; o += i) e.line(n, [
		t ? -r : -2e3,
		o,
		a
	], [
		r,
		o,
		a
	]);
}
for (let [e, t] of Object.entries(ia)) Y["frame-" + e] = [t.label, t.color];
function Yf(e, t) {
	let n = e.resetLayer("services", Gf.services, { visible: t });
	e.labels = e.labels.filter((e) => e.layer !== "services");
	for (let t of I.services) {
		let r = zc(t), i = +r.x_mm, a = +r.y_mm;
		e.ring(n, i, a, -470, t.sleeve / 2), e.ring(n, i, a, -468, 150), e.line(n, [
			i - 250,
			a,
			-460
		], [
			i + 250,
			a,
			-460
		]), e.line(n, [
			i,
			a - 250,
			-460
		], [
			i,
			a + 250,
			-460
		]), e.labels.push({
			text: t.label + (r.proposal ? " · у Е" : "") + (t.id === "electric" ? " Ø50" : t.diameter ? " Ø" + t.diameter : ""),
			p: [
				i,
				a,
				-380
			],
			id: "service:" + t.id,
			color: t.id === "electric" ? "#9d7331" : t.id === "В1-1" ? "#386f91" : "#9b6037",
			layer: "services"
		});
	}
}
function Xf(e) {
	if (Jf(e), L && J === "stairs") {
		Hr(e, X(e, "slab2", {
			opacity: .3,
			explodeOrder: 2,
			order: 11
		})), Ur(e), xi(e), Oi(e, !0);
		return;
	}
	let t = H("foundation.Фм1.bottom_elevation") * 1e3, n = H("foundation.Фм1.top_elevation") * 1e3, r = X(e, "gravel20", {
		explodeOrder: -4,
		order: 0
	}), i = X(e, "gravel5", {
		explodeOrder: -3,
		order: 1
	}), a = X(e, "blinding", {
		explodeOrder: -2,
		order: 2
	}), o = X(e, "membrane", {
		explodeOrder: -1,
		order: 3
	}), s = X(e, "slab", {
		opacity: 1,
		order: 4
	}), c = X(e, "beams", {
		opacity: 1,
		order: 5
	});
	e.prism(r, pf, -1250, -1050, "gravel20"), e.prism(i, pf, -1050, -850, "gravel5"), e.foundationPassageMesh = null, Ll(e), zl(e, a, -850, -800), e.foundationPassageMesh ? Rl(e, o, -800) : xc(e, o, pf, -800, "membrane"), zl(e, s, t, n);
	for (let t of I.foundation.plinth.disjoint_rectangles_mm) {
		let [r, i, a, o] = t.map(Number);
		e.box(c, r, i, n, a, o, -130, "beams", !1);
	}
	for (let t of I.foundation.plinth.boundary_edges_mm) for (let n of [-500, -130]) e.line(c, [...t[0].map(Number), n], [...t[1].map(Number), n]);
	let l = X(e, "bottom", { showEdges: !0 }), u = X(e, "top", { showEdges: !0 }), d = X(e, "chair", { visible: !1 }), f = X(e, "beamsteel", { visible: !1 }), p = X(e, "edgesteel", { visible: !1 });
	if ((!L || [
		"foundation",
		"foundation-stack",
		"rebar",
		"services3d"
	].includes(J)) && On(e, {
		1: l,
		2: u,
		3: d,
		6: f,
		7: p
	}), Yf(e, !["house", "floor1"].includes(J)), L && [
		"foundation",
		"foundation-stack",
		"rebar"
	].includes(J)) {
		Sc(e);
		return;
	}
	let m = X(e, "walls1", {
		visible: ["house", "floor1"].includes(J),
		explodeOrder: 1,
		order: 10
	}), h = X(e, "walls2", {
		visible: ["house", "floor2"].includes(J),
		explodeOrder: 3,
		order: 13
	}), g = X(e, "slab2", {
		visible: J === "house",
		explodeOrder: 2,
		order: 11
	}), _ = X(e, "roof", {
		visible: ["house", "roof"].includes(J),
		explodeOrder: 4,
		order: 15
	});
	ze(e, m, ["house", "floor1"].includes(J)), [
		"house",
		"stairs",
		"floor1"
	].includes(J) && xi(e), sn(e, h, ["house", "floor2"].includes(J)), g.visible = [
		"house",
		"floor2",
		"stairs"
	].includes(J), J === "stairs" && (g.opacity = .3), Hr(e, g), Oi(e, [
		"house",
		"floor1",
		"floor2",
		"stairs"
	].includes(J)), J === "stairs" && Ur(e), Rt(e, _, ["house", "roof"].includes(J)), no(e, J === "frame"), e.label("А", [
		0,
		-1600,
		-800
	]), e.label("И", [
		1065,
		17200,
		-800
	]), e.label("1", [
		-1e3,
		-400,
		-800
	]), e.label("6", [
		13870,
		-400,
		-800
	]), Sc(e);
}
function Zf(e, t) {
	Jf(e, !0);
	let n = t === "section-external", r = t === "section-internal", i = t === "section-edge", a = X(e, "gravel20", { explodeOrder: -4 }), o = X(e, "gravel5", { explodeOrder: -3 }), s = X(e, "blinding", { explodeOrder: -2 }), c = X(e, "slab", {
		opacity: .16,
		order: 4
	}), l = X(e, "top"), u = X(e, "bottom"), d = X(e, "chair"), f = X(e, "beamsteel"), p = X(e, "edgesteel"), m = X(e, "beams", {
		opacity: .13,
		order: 5
	}), h = X(e, "beamL", { visible: n || r }), g = X(e, n ? "beamPinExt" : "beamPinInt", { visible: n || r }), _ = -1200, v = 1200, y = -900;
	for (let [t, n, r] of [
		[
			a,
			-1250,
			-1050
		],
		[
			o,
			-1050,
			-850
		],
		[
			s,
			-850,
			-800
		],
		[
			c,
			-800,
			-500
		]
	]) e.box(t, _, y, n, v, 900, r, t.id);
	if (t === "section-field") {
		vc();
		let t = [
			[_, y],
			[v, y],
			[v, 900],
			[_, 900]
		];
		for (let [n, r, i] of [
			[
				"groundTextile",
				-1250,
				-5
			],
			[
				"polyethylene",
				-850,
				-2.5
			],
			[
				"membrane",
				-800,
				-1
			]
		]) xc(e, X(e, n, {
			explodeOrder: i,
			depthBias: 1
		}), t, r, n);
	}
	let b = [
		[-1150, -850],
		[1150, -850],
		[1150, 850],
		[-1150, 850]
	];
	if (i) {
		let t = I.foundation.mesh_seat_study.cases.find((e) => e.id === "steel_face").axes_mm, n = H("foundation.Фм1.upper_mesh_edge_spacing");
		for (let [r, i, a] of [[
			u,
			200,
			[t.lower_x, t.lower_y]
		], [
			l,
			n,
			[t.upper_x, t.upper_y]
		]]) qf(e, r, b, a[0], i, !0, [1]), qf(e, r, b, a[1], i, !0, [0]);
	} else qf(e, u, b, -750, 200, !0), qf(e, l, b, -550, 200, !0);
	for (let [t, n] of [
		[-600, -400],
		[200, -400],
		[-200, 400],
		[600, 400]
	]) e.rod(d, [
		[
			t - 65,
			n - 250,
			-740
		],
		[
			t - 65,
			n,
			-740
		],
		[
			t - 65,
			n,
			-580
		],
		[
			t + 65,
			n,
			-580
		],
		[
			t + 65,
			n,
			-740
		],
		[
			t + 65,
			n + 250,
			-740
		]
	], 4);
	if (n || r) {
		let t = H("foundation.Фм1." + (n ? "external_beam_width" : "internal_beam_width")), r = n ? v - t / 2 : 0;
		if (e.box(m, r - t / 2, y, -500, r + t / 2, 900, -130, "beams"), n) {
			let t = "foundation.Фм1.vertical_xps_thickness", n = H(t), r = H("foundation.Фм1.bottom_elevation") * 1e3, i = H("foundation.Фм1.beam_top_elevation") * 1e3;
			e.box(X(e, "foundationXpsLocal"), v, y, r, v + n, 900, i, "foundationXpsLocal"), e.label(`XPS ${n} мм`, [
				v + n,
				450,
				i + 40
			], t);
		}
		for (let n of [r - t / 2 + 60, r + t / 2 - 60]) for (let t of [-220, -420]) e.tube(f, [
			n,
			-840,
			t
		], [
			n,
			840,
			t
		], 4);
		for (let i = -800; i < 900; i += 200) for (let a of [-1, 1]) {
			let o = r + a * (t / 2 - 60);
			e.rod(h, [
				[
					o + (n ? -200 : a * 200),
					i,
					-750
				],
				[
					o,
					i,
					-750
				],
				[
					o,
					i,
					-160
				]
			], 6);
		}
		let i = "foundation.Фм1.rebar." + (n ? 5 : 8), a = H(i + ".sketch_span"), o = H(i + ".diameter") / 2, s = H("foundation.Фм1." + (n ? "external_pin_spacing" : "internal_pin_spacing"));
		for (let t = -800; t < 900; t += s) for (let n of [-220, -420]) e.tube(g, [
			r - a / 2,
			t,
			n
		], [
			r + a / 2,
			t,
			n
		], o);
		e.label(`${t} мм`, [
			r,
			0,
			-70
		], "foundation.Фм1." + (n ? "external_beam_width" : "internal_beam_width")), e.label("−0,130", [
			r,
			1040,
			-130
		], "foundation.Фм1.beam_top_elevation"), e.label("4Ø8 · поз.6", [
			r,
			450,
			-300
		], "foundation.Фм1.beam_longitudinal_count");
	} else m.visible = !1, f.visible = !1;
	if (i) {
		let [t, n] = I.foundation.edge_link_study.axis_levels_mm;
		for (let r = -770; r < 900; r += 200) e.rod(p, [
			[
				750,
				r,
				t
			],
			[
				1150,
				r,
				t
			],
			[
				1150,
				r,
				n
			],
			[
				750,
				r,
				n
			]
		], 4);
		e.label("Верхняя сетка · шаг 150 мм", [
			0,
			0,
			-360
		], "foundation.Фм1.upper_mesh_edge_spacing");
	} else p.visible = !1;
	e.label("300 мм", [
		1370,
		0,
		-650
	], "foundation.Фм1.slab_thickness"), e.label("Верх плиты −0,500", [
		0,
		1050,
		-500
	], "foundation.Фм1.top_elevation"), e.label("Низ плиты −0,800", [
		0,
		1050,
		-800
	], "foundation.Фм1.bottom_elevation"), e.label("Ø12 · ш.200", [
		250,
		50,
		-920
	], "foundation.Фм1.lower_mesh_spacing"), e.label("Фиксатор поз.3", [
		-600,
		-400,
		-580
	], "foundation.Фм1.rebar.3.length");
}
function Qf(e) {
	let t = X(e, "bottom"), n = X(e, "top"), r = e.addLayer("guides", Gf.guide), i = H("foundation.Фм1.lap_length"), a = H("foundation.Фм1.lap_min_stagger"), o = H("foundation.Фм1.lower_mesh_spacing"), s = H("foundation.Фм1.rebar.1.diameter") / 2, c = -450, l = [[-a / 2 - i, -a / 2], [a / 2, a / 2 + i]];
	for (let r = 0; r < 3; r++) {
		let [i, a] = l[r % 2], u = (r - 1) * o;
		e.tube(t, [
			-1300,
			u,
			c
		], [
			a,
			u,
			c
		], s, 12, "lap"), e.tube(n, [
			i,
			u + 18,
			c
		], [
			1300,
			u + 18,
			c
		], s, 12, "lap");
	}
	let u = (t, n, i, a, o) => {
		e.line(r, [
			t,
			i,
			c
		], [
			n,
			i,
			c
		]);
		for (let a of [t, n]) e.line(r, [
			a,
			i - 50,
			c
		], [
			a,
			i + 50,
			c
		]);
		e.label(a, [
			(t + n) / 2,
			i - 80,
			c
		], o);
	};
	for (let [e, t] of l) u(e, t, -480, i + " мм", "foundation.Фм1.lap_length");
	u(l[0][1], l[1][0], 450, "min " + a + " мм", "foundation.Фм1.lap_min_stagger");
}
var $f = {
	services3d: [
		"ВК-1 / Пользовательский вариант",
		"Вода, канализация и газ",
		"Трассы · сценарий",
		"Сливы от приборов сходятся к К1. Синим показана холодная вода от В1, красным — горячая вода от условного водонагревателя. Жёлтым выделен газ. В выбранной схеме он входит в котельную, на кухне установлена индукционная панель. Маршруты и оборудование показаны как вариант."
	],
	"foundation-stack": [
		"КЖ-3 / СНИЗУ ВВЕРХ",
		"Как собран фундамент",
		"Размеры слоёв / разнос условный",
		"Восемь шагов сборки от геотекстиля до ростверков. Нажимайте на шаг, чтобы видеть накопление слоёв. Плёнки показаны плоскостями, отметки относятся к собранному виду."
	],
	masonry3d: [
		"ОБА ЭТАЖА / СЦЕНАРИЙ",
		"Кладка дома целиком",
		"Порядовка",
		"Первый этаж и мансарда одновременно. Верхние ряды режутся по плоскостям кровли и проёмам. Профиль, перевязка, перемычки и пояса мансарды требуют рабочего решения; количества не являются закупочной ведомостью."
	],
	frame: [
		"КД-2 / КД-3 / КД-4",
		"Деревянный каркас кровли",
		"Каркас",
		"Стропила, диагонали, прогоны, стойки, мауэрлаты и затяжки показаны отдельными группами. Неизвестные фазы/посадки, ориентация пар8/10 и часть опор открыты. Исходные длины и количества сохранены; объёмы геометрии не заменяют ведомость."
	],
	stairs: [
		"КЖ-7 / КЖ-15 / АР-9",
		"Лестница и отверстие Пм1",
		"Варианты",
		"Два марша по 9 проступей, площадка +1,630 м толщиной 180 мм и отверстие 3820 × 2420 мм. Выравнивание и отделка переключаются в настройках. Рабочие примыкания и границы кирпичных опор открыты."
	],
	rebar: [
		"КЖ-2 / КЖ-3 / КЖ-4",
		"Арматура всей плиты",
		"Схема",
		"Восемь позиций показаны отдельными слоями. Сетки и края привязаны к размерному варианту контура; фазы и отступы линий — параметры схемы. Зона 150, контакты, рабочие стыки и анкеровка ещё не назначены. Нажмите на линию или выберите элемент из списка."
	],
	foundation: [
		"Фундамент / Фм 1",
		"Плита с прямым краем",
		"Вариант без дуги",
		"Восточный край плиты параллелен оси 6 на всём участке террасы. Для закладных откройте привязки в плане, для сеток выберите просвечивание бетона."
	],
	floor1: [
		"АР-3 / АР-5 / КЖ-11",
		"Первый этаж с проёмами",
		"Размерный вариант",
		"Стены и проёмы восстановлены по размерным привязкам. Санузел 2 и ВК-2 имеют гипотезы. Показан срез до +3.020. Порядовка всех смоделированных стен — в разделе «Кладка»."
	],
	house: [
		"ЕДИНЫЙ ДОМ / 4 УРОВНЯ",
		"Дом по слоям",
		"Смешанная точность",
		"Фундамент, первый этаж и кровля — размерные варианты с открытыми расхождениями. План мансарды размерный; её верх условно ограничен кровлей. Перекрытие и лестница — размерные варианты. Исходные ведомости отделены от геометрических расчётов; нажмите на элемент для осмотра."
	],
	floor2: [
		"АР-4 / АР-6 / АР-17",
		"Мансарда: план и проёмы",
		"Условный верх",
		"23 участка стен и 10 проёмов по привязкам. Верх оболочки условно ограничен кровлей без искусственного зазора: это параметр изображения, не рабочая высота кладки. По оболочке не считаются расход материалов и мансардная площадь. Нажмите на стену для размеров и формул."
	],
	roof: [
		"АР-8 / Поверхности кровли",
		"Кровля по размерным цепям",
		"Размерный вариант",
		"Основная часть, гараж, восточный выступ и два слуховых окна: плоские скаты по подписанным размерам и отметкам. Нажмите на скат: увидите его плоскость, площадь и отклонения. Три мансардных окна показаны в помещениях по АР-6. Их точные монтажные привязки открыты."
	],
	"section-field": [
		"КЖ-3 / СЕЧЕНИЕ 1–1",
		"Плита и основание",
		"Размеры сечения",
		"Демонстрационный фрагмент 2400 × 1800 мм. Толщины, отметки, Ø12 и шаг 200 — по КЖ-3; длина фрагмента условна. Пересечения стержней и форма гибов показаны схематично. Это не карта раскроя всего фундамента."
	],
	"section-external": [
		"КЖ-3 / СЕЧЕНИЕ 2–2",
		"Наружный ростверк",
		"Размеры сечения",
		"Ширина 600 мм, подъём 370 мм, плита 300 мм. Цокольный XPS 50 мм показан на участке между низом плиты и верхом ростверка. Полная раскладка утепления и отмостки требует уточнения."
	],
	"section-edge": [
		"КЖ-3 / СЕЧЕНИЕ 3–3",
		"Край плиты",
		"Размеры сечения",
		"Выноска поз. 2 ш.150 указывает на стержни обоих направлений. Местная полоса показана по сечению, границы и переход на шаг 200 мм требуют привязки на плане."
	],
	"section-internal": [
		"КЖ-3 / СЕЧЕНИЕ 4–4",
		"Внутренний ростверк",
		"Размеры сечения",
		"Ширина 400, подъём 370, плита 300 мм. Поз.4 ш.200; поз.8 ш.400; продольные — 4Ø8 поз.6. Длина демонстрационного фрагмента условна. Отступы 60/90 и расстояние 200 показаны как на сечении; гибы упрощены."
	],
	lap: [
		"КЖ-2 / ДЕТАЛЬ СТЫКОВКИ",
		"Стыки арматуры Ø12",
		"Размеры детали",
		"Нахлёст 600 мм, просвет между соседними участками нахлёста min 250 мм. Визуальный зазор между парными стержнями условен, для читаемости. Общие длины показанных стержней не являются длинами заготовок."
	]
}, ep = {
	house: [
		[
			"house_1",
			4,
			"revision"
		],
		["house_1", 5],
		["house_1", 13]
	],
	floor1: [
		[
			"house_1",
			4,
			"revision"
		],
		["house_1", 6],
		["house_2", 16]
	],
	floor2: [
		["house_1", 5],
		["house_1", 7],
		["house_2", 15]
	],
	masonry3d: [
		["house_1", 4],
		["house_1", 5],
		["house_2", 1]
	],
	services3d: [["embeds", 1], ["house_2", 7]],
	"foundation-stack": [["house_2", 8]],
	foundation: [[
		"house_2",
		7,
		"revision"
	], ["house_2", 8]],
	stairs: [
		["house_2", 20],
		["house_2", 12],
		["house_1", 10]
	],
	roof: [["house_1", 9], ["house_1", 23]],
	frame: [
		["house_2", 22],
		["house_2", 23],
		["house_2", 24]
	],
	rebar: [
		[
			"house_2",
			7,
			"revision"
		],
		["house_2", 8],
		["house_2", 9]
	],
	lap: [["house_2", 7]],
	"section-field": [["house_2", 8]],
	"section-external": [["house_2", 8]],
	"section-edge": [["house_2", 8]],
	"section-internal": [["house_2", 8]]
}, tp = [
	"house",
	"floor1",
	"floor2",
	"foundation",
	"roof",
	"frame",
	"stairs",
	"rebar",
	"services3d",
	"foundation-stack",
	"masonry3d"
];
function np(e) {
	let t = ["renderer", "facts"];
	return L && e === "stairs" ? [
		...t,
		"services",
		"floor1",
		"floor2",
		"structure",
		"roof",
		"floor"
	] : (t.push("foundation"), (!L || [
		"foundation",
		"foundation-stack",
		"services3d",
		"rebar"
	].includes(e)) && t.push("rebar"), !tp.includes(e) || (t.push("services", "experience"), L && [
		"foundation",
		"foundation-stack",
		"rebar"
	].includes(e)) || (t.push("floor1", "floor2", "structure", "roof", "floor"), (e === "frame" || !L && e === "house") && t.push("roof-frame")), t);
}
var rp = 0;
function Z(e, t) {
	let n = ++rp;
	return hf(np(e), () => n !== rp || Wf !== "model" && (Wf !== "roof" || !["frame", "roof"].includes(e)) || !q && !cp() ? !1 : (B("foundation-water-plan")?.remove(), ip(e), q.sceneObjects || F(q), Lp(), I.foundation && up(), t?.(), !0));
}
function ip(e) {
	if (location.hash === "#entry-valley" && q.layers.has("entryValley") && history.replaceState(null, "", "#model"), N.savedVisibility = null, q.visibleLabels = !0, J = e, q.clear(), q.sceneObjects = null, q.objectInfo = /* @__PURE__ */ new Map(), q.roomZoneOutlines = [], q.openings = [], q.doorFittingFocus = null, q.roofCoverVisibility = null, q.explode = 0, q.clipZ = Infinity, B("explode").value = 0, B("explode-value").textContent = "0 мм", B("cut").value = 11e3, B("cut-value").textContent = "выкл.", tp.includes(J) ? Xf(q) : J === "lap" ? Qf(q) : Zf(q, J), J === "roof") {
		for (let e of q.layers.values()) e.visible = [
			"roof",
			"roofCheeks",
			"roofWindowFrames",
			"roofWindowLeaves",
			"roofWindowGlass"
		].includes(e.id);
		q.labels = q.labels.filter((e) => e.layer === "roof");
	}
	if (q.commit(), q.home([
		"house",
		"foundation",
		"floor1",
		"floor2",
		"roof",
		"rebar",
		"stairs",
		"frame",
		"services3d",
		"foundation-stack",
		"masonry3d"
	].includes(J) ? J : "detail"), J === "floor2") {
		for (let e of q.layers.values()) Zo.includes(e.id) || (e.visible = [
			"stairFinish",
			"walls2",
			"upperFrame",
			"roofBelt",
			"upperLintels",
			"upperLintelXps",
			"guides",
			"slab2",
			"stairsLower",
			"stairsUpper",
			"stairLanding",
			"stairBrick",
			"stairGuards",
			"stairHandrail",
			"stairPartitions",
			"roomFloors",
			"doorThresholds",
			"openingFrames2",
			"openingLeaves2",
			"glass2",
			"fixtures2",
			"fixtureMetal2",
			"fixtureWater2",
			"fixtureCabinet2"
		].includes(e.id));
		q.labels = q.labels.filter((e) => e.kind === "room");
	}
	if (J === "frame") {
		for (let e of q.layers.values()) e.visible = [
			"roof",
			"frame-selected",
			"roofWindowFrames",
			"roofWindowLeaves",
			"roofWindowGlass"
		].includes(e.id) || e.id.startsWith("frame-") && Wa(e.id.slice(6));
		q.layers.get("roof").opacity = .1, q.labels = [], q.home("frame"), matchMedia("(max-width: 600px)").matches && (q.span *= 1.12), Ka(j.showWalls);
	}
	if (J === "stairs") {
		for (let e of q.layers.values()) e.visible = [
			"slab2",
			"slabChairAxis",
			"slabChairSurface",
			"slabChairRejected",
			"belt1Concrete",
			"belt1Xps",
			"belt1StairConflict",
			"stairsLower",
			"stairsUpper",
			"stairLanding",
			"stairBrick",
			"stairGuards",
			"stairHandrail",
			"stairPartitions",
			"stairChecks",
			"guides"
		].includes(e.id) || e.id === "stairFinish" && k.showFinish || (Sr.includes(e.id) || e.id === "slabSpliceMarks") && k.showMesh || Tr.includes(e.id) && k.showBeltRebar;
		ki(), q.labels = q.labels.filter((e) => [
			"stairLanding",
			"slab2",
			"stairHeadGuide",
			"slabTrimGap"
		].includes(e.layer));
	}
	if (J === "roof" && (q.target = [
		6500,
		7800,
		5500
	], q.span = 22500 * q.fitAspect(), q.request()), J === "rebar") {
		for (let e of q.layers.values()) e.visible = [
			"guides",
			"slab",
			"beams",
			"rebarChecks",
			"rebarSelected",
			...Object.values(wn).filter((e) => Cn.family === "all" || e === wn[Cn.family])
		].includes(e.id);
		q.layers.get("slab").opacity = .12, q.layers.get("beams").opacity = .12, q.request();
	}
	let [t, n, r, i] = $f[J];
	B("scene-kicker").textContent = t, B("scene-title").textContent = n, B("scene-status").textContent = r, B("scene-status").className = "status " + ([
		"house",
		"foundation",
		"floor1",
		"floor2",
		"roof",
		"rebar",
		"stairs",
		"frame",
		"services3d",
		"foundation-stack",
		"masonry3d"
	].includes(J) ? "amber" : "green"), B("scene-notice").innerHTML = V(i) + " " + ep[J].map(([e, t, n]) => G(e, t, null, n)).join("") + (["house", "roof"].includes(J) ? " <button data-entry-valley>Примыкание над входом в 3D</button>" : ""), Bl(), ra(q), Q(), jn(), Gi(), co(), Yc(), B("explode").value = q.explode, B("explode-value").textContent = q.explode + " мм", J === "frame" ? uo(j.selected) : J === "rebar" ? Nn() : op(J === "stairs" ? "stairsLower" : J === "floor2" ? "walls2" : J === "roof" ? "roof" : J === "floor1" ? "walls1" : ["house", "foundation"].includes(J) ? "slab" : J === "lap" ? "lap" : J === "services3d" ? "services" : J === "masonry3d" ? "courseFull" : J === "section-field" ? "slab" : J === "section-edge" ? "edgesteel" : "beams");
}
var ap = /* @__PURE__ */ new Set(/* @__PURE__ */ "stairChecks.rebarChecks.belt1StairConflict.roofDeckConflicts.facadeBearing.slabChairRejected.slabTrimGap.passageTrialClash.passageBypassConflict.fm1SpliceSleeves.slabMeshConflict.slabHoopClash.slabHoopMutual.stairHeadGuide.trimFitConflict.trimFitGap.stairHeadConflict.serviceSlabClashes.stairStarterHits.stairHeadFlightSteel.stairHeadBeltSteel.stairFootConflict.stairLandingConflict.stairSoffitCollisions.masonryJunctionConflict.shaftBedConflict.slabPlanFitConflict.upperLintelConflict.upperLintelXpsConflict".split("."));
function Q() {
	if (q) {
		for (let e of q.layers.values()) ap.has(e.id) && (e.visible = !1);
		B("layers").innerHTML = [...q.layers.values()].filter((e) => !ap.has(e.id) && Y[e.id] && (Wf !== "roof" || e.id.startsWith("frame-") || e.id.startsWith("roof") || Ga.includes(e.id))).map((e) => `<div class="layer"><label class="layer-label"><input data-layer-visible="${e.id}" type="checkbox" ${e.visible ? "checked" : ""}><span class="layer-swatch" style="--c:rgb(${e.color.map((e) => e * 255).join(",")})"></span>${Y[e.id][0]}<button data-layer-info="${e.id}" aria-label="Сведения о слое ${V(Y[e.id][0])}">ⓘ</button></label><input aria-label="Непрозрачность ${V(Y[e.id][0])}" title="Непрозрачность" data-layer-opacity="${e.id}" type="range" min="0" max="100" value="${Math.round(e.opacity * 100)}"></div>`).join("");
	}
}
B("layers").addEventListener("input", (e) => {
	let { layerVisible: t, layerOpacity: n } = e.target.dataset, r = q.layers.get(t || n);
	t && (r.visible = e.target.checked, t.startsWith("frame-") && r.visible && ro(q), Zo.includes(t) && Xc()), n && (r.opacity = e.target.value / 100), q.request();
}), B("layers").addEventListener("click", (e) => {
	let t = e.target.closest("[data-layer-info]");
	t && (e.preventDefault(), op(t.dataset.layerInfo));
});
function op(e) {
	if (e.startsWith("apronProfile")) {
		_d();
		return;
	}
	if (e.startsWith("garageDrain")) {
		Ad();
		return;
	}
	if (e.startsWith("tambourThreshold") || e === "partitionBaseEnvelope" || e === "partitionBaseWall") {
		_e();
		return;
	}
	if (e.startsWith("gateJamb")) {
		be();
		return;
	}
	if (e.startsWith("pr2Joint")) {
		Ye();
		return;
	}
	if (e.startsWith("shaftCourse")) {
		oe();
		return;
	}
	if (["waterproofSlab", "waterproofBeams"].includes(e)) {
		Td();
		return;
	}
	if ([
		"plinthFinishBacked",
		"plinthFinishUpper",
		"plinthFinishXps"
	].includes(e)) {
		bd();
		return;
	}
	if (e.startsWith("entryPortal")) {
		fc();
		return;
	}
	if (e === "facingAngleTrial") {
		ic();
		return;
	}
	if (e === "entranceArchBacking") {
		Ze();
		return;
	}
	if ([
		"apronVertical",
		"apronTop",
		"apronBottom",
		"apronExclusion"
	].includes(e)) {
		md();
		return;
	}
	if (e === "baseUnderSlab" || e === "baseExtension") {
		Ul();
		return;
	}
	if (e.startsWith("meshSeat")) {
		Rn();
		return;
	}
	if (e.startsWith("edgeLinks")) {
		Bn();
		return;
	}
	if (e.startsWith("beamStarter")) {
		Hn();
		return;
	}
	if (e.startsWith("pinCase")) {
		qn();
		return;
	}
	if (e.startsWith("longitudinal")) {
		Zn();
		return;
	}
	if (e.startsWith("edgeMesh")) {
		tr();
		return;
	}
	if (e.startsWith("passageTrial")) {
		au();
		return;
	}
	if (e.startsWith("passageBypass")) {
		cu();
		return;
	}
	if (e.startsWith("passageRefit")) {
		lu();
		return;
	}
	if (e.startsWith("sewerProfile")) {
		du();
		return;
	}
	if (e.startsWith("fm1Splice") || e.startsWith("fm1-splice-")) {
		rr();
		return;
	}
	if ([
		"facade",
		"facadeXps",
		"facadeBearing"
	].includes(e) || e.startsWith("facade-bearing:")) {
		ec();
		return;
	}
	if ([
		"roofDeckConflicts",
		"roof:deck-conflicts",
		"roofWool",
		"roof:wool"
	].includes(e)) {
		Gt();
		return;
	}
	if ([
		"roofOutletSlots",
		"roofOutletShadows",
		"roof:outlet"
	].includes(e)) {
		Jt();
		return;
	}
	if ([
		"roofMembrane",
		"roofUpperDripBond",
		"roofLowerDripBond",
		"roof:membrane"
	].includes(e)) {
		Xt();
		return;
	}
	if ([
		"roofVapour",
		"roofVapourInterruptions",
		"roofVapourEdges",
		"roofVapourCheeks",
		"roof:vapour"
	].includes(e)) {
		Qt();
		return;
	}
	if ([
		"roofFlatSoffit",
		"roofRakeSoffit",
		"roofRaisedSoffit",
		"roofSoffitOverlap",
		"roof:soffit"
	].includes(e)) {
		en();
		return;
	}
	if (e === "roof:batten-fasteners" || e.startsWith("frame-nails-")) {
		Oo();
		return;
	}
	if (e === "roof:beds" || e.startsWith("frame-bed-")) {
		To();
		return;
	}
	if (Ee.includes(e) || e.startsWith("upper-masonry-bar-")) {
		je();
		return;
	}
	if (Ve.floor1.includes(e)) {
		Ze();
		return;
	}
	if (Ve.floor2.includes(e)) {
		mn();
		return;
	}
	if ([
		"roof:dormer-fronton",
		"upperLintelConflict",
		"upperLintelXpsConflict",
		"dormerFrontonAac",
		"dormerFrontonTimber"
	].includes(e)) {
		un();
		return;
	}
	if (e.startsWith("lintel-upper-") || ["upperLintels", "upperLintelXps"].includes(e)) {
		mn(e);
		return;
	}
	if (Te.includes(e) || e.startsWith("masonry-bar-")) {
		let t = I.floor1.masonry_takeoff.variants.find((e) => e.stair_variant === Mr().id).reinforcement;
		Ne(t.bars.find((t) => t.id === e)?.window_id);
		return;
	}
	let t = jl.find(([t]) => t === e);
	if (t && (J === "foundation-stack" || J === "section-field")) {
		let [, e, n, r, i] = t;
		B("inspector").innerHTML = `<h3>${e}</h3><p>${r}.</p><div class="formula">${n}<br>${i}</div>${G("house_2", 8, "Сечение КЖ-3")}`;
		return;
	}
	if (e === "roofBelt" || e.startsWith("mp2-") || gn.includes(e)) {
		vn(e);
		return;
	}
	if (["roofCheeks", "entryValley"].includes(e)) {
		Wt();
		return;
	}
	if (Cl(e)) return;
	if (hc.includes(J) && q?.objectInfo?.has(e)) {
		Gc(e);
		return;
	}
	if (e.startsWith("frame-")) {
		hf(["roof-frame"], fo);
		return;
	}
	if (Qi(e)) return;
	if ([
		"beamL",
		"beamPinExt",
		"beamPinInt"
	].includes(e)) {
		Pn({
			beamL: 4,
			beamPinExt: 5,
			beamPinInt: 8
		}[e]);
		return;
	}
	if (e === "rebarChecks") {
		ar();
		return;
	}
	if (e === "service:В1-1" && Rc()) {
		let e = Rc();
		B("inspector").innerHTML = `<h3>В1-1 · увязка у оси Е</h3><p>Центр гильзы ${e.centre_mm.map((e) => U(e)).join(" / ")} мм от 1/А. До арматуры ${U(e.mount_gaps_mm.rebar, 2)} мм.</p><button data-foundation-water>Подвод В1 под плитой</button>`;
		return;
	}
	if (e === "service:electric") {
		let e = zc(I.services.find((e) => e.id === "electric"));
		B("inspector").innerHTML = `<h3>Предполагаемый ввод кабеля · Ø50</h3><p>Центр ${U(e.x_mm)} / ${U(e.y_mm)} мм от 1/А. Полная длина, стенка и отметки гильзы открыты.</p><button data-foundation-electric>Сравнить положения Ø50</button>`;
		return;
	}
	if (e.startsWith("service:")) {
		let t = I.services.find((t) => t.id === e.slice(8));
		if (!t) return;
		let n = zc(t);
		B("inspector").innerHTML = `<div class="eyebrow">ЗАКЛАДНЫЕ / ПРИМЕРНАЯ СХЕМА</div><h3>${n.label}</h3><span class="status amber">Только XY · Z не задан</span><div class="detail-list"><div class="detail-row">Труба<b>${n.diameter ? "Ø" + n.diameter + " мм" : "кабель не задан"}</b></div><div class="detail-row">Стальная гильза<b>Ø${n.sleeve} мм</b></div><div class="detail-row">X / Y, условно<b>${n.x_mm} / ${n.y_mm}</b></div></div><p>${n.provisionalFit ? "Увязанный ввод у Е · X 515, Y 8715 мм" : n.coordinated ? "Ось из примерки с арматурой Фм 1" : n.proposal ? V(I.experience.water_proposal.formula) + " · ориентир по редакции ВК-1" : V(n.formula)}</p><button data-anchor-plan="${n.id}">${n.coordinated ? "Ориентиры на листе ВК-1" : "Размеры до осей и другой гильзы"} ↗</button><p>${n.coordinated ? "Положение согласовано с примеркой обходов арматуры." : "Координаты рассчитаны по частям осей X. Общая цепочка имеет расхождение 5 мм."}</p><div class="callout">Маркер не задаёт длину гильзы, отметку оси трубы или трассу. Отметка −0.500 в рамке не принята за Z трубы.</div><button data-service-detail="${n.id === "electric" ? "electric" : n.id === "В1-1" ? "water" : "sewer"}">Разобрать местный узел в 3D ↗</button>${G("embeds", 1, "ВК-1 · PDF 1")}`;
		return;
	}
	let n = {
		slab: {
			title: "Монолитная плита Фм 1",
			k: "КЖ-3 / КЖ-4",
			props: [
				["Толщина", "foundation.Фм1.slab_thickness"],
				["Верх", "foundation.Фм1.top_elevation"],
				["Низ", "foundation.Фм1.bottom_elevation"],
				["Бетон В25", "foundation.concrete.quantity"]
			],
			note: "В объём Фм 1 входят плита и ростверки над ней.",
			pages: [8, 9]
		},
		beams: {
			title: "Ростверк над плитой",
			k: "КЖ-3 / СЕЧЕНИЯ 2–2 И 4–4",
			props: [
				["Наружный", "foundation.Фм1.external_beam_width"],
				["Внутренний", "foundation.Фм1.internal_beam_width"],
				["Подъём", "foundation.Фм1.beam_height_above_slab"],
				["Верх", "foundation.Фм1.beam_top_elevation"]
			],
			note: "Армирование различается по сечению: шпилька поз.5 снаружи, поз.8 внутри. Ростверки собраны без двойных пересечений, с разрывами у ворот/дверей. Геометрический баланс пока не совпал с ведомостью.",
			pages: [8, 9]
		},
		bottom: {
			title: "Нижняя сетка · поз.1",
			k: "КЖ-3 / КЖ-4",
			props: [
				["Стержни Ø12 А500С", "foundation.Фм1.rebar.1.quantity"],
				["Шаг в поле", "foundation.Фм1.lower_mesh_spacing"],
				["Защитный слой на сечении", "foundation.Фм1.rebar_cover"]
			],
			note: "Два направления. 2464 п.м. — количество строки поз.1 из спецификации; не количество стержней. Контур и стыки определяют реальный раскрой.",
			pages: [
				7,
				8,
				9
			]
		},
		top: {
			title: "Верхняя сетка · поз.2",
			k: "КЖ-3 / СЕЧЕНИЯ 1–1 И 3–3",
			props: [
				["Стержни Ø12 А500С", "foundation.Фм1.rebar.2.quantity"],
				["Шаг в поле", "foundation.Фм1.upper_mesh_field_spacing"],
				["Шаг у края по 3–3", "foundation.Фм1.upper_mesh_edge_spacing"]
			],
			note: "Не переносить ш.200 автоматически на зону сечения 3–3. Границы локальной зоны ещё не восстановлены.",
			pages: [
				7,
				8,
				9
			]
		},
		chair: {
			title: "Фиксатор · поз.3",
			k: "КЖ-2 / КЖ-4",
			props: [
				["Ø8 А240 · количество", "foundation.Фм1.rebar.3.quantity"],
				["Длина заготовки", "foundation.Фм1.rebar.3.length"],
				["Шаг, шахматно", "foundation.Фм1.chair_spacing"]
			],
			note: "Эскиз детали: верх 130, высота 160, лапы 250 мм. Обзорное размещение иллюстративно; источником количества остаётся ведомость.",
			pages: [
				7,
				8,
				9
			]
		},
		beamsteel: {
			title: "Арматура ростверка",
			k: "КЖ-3 / КЖ-4",
			props: [
				["Продольные поз.6", "foundation.Фм1.beam_longitudinal_count"],
				["Ø8 А500С всего", "foundation.Фм1.rebar.6.quantity"],
				["Поз.4 · шаг", "foundation.Фм1.beam_vertical_spacing"],
				["Поз.4 · длина", "foundation.Фм1.rebar.4.length"]
			],
			note: "Шпильки поз.5/8: ш.400, в зависимости от сечения. Точное положение и гибы сверять по КЖ-3/4.",
			pages: [8, 9]
		},
		edgesteel: {
			title: "П-детали · поз.7",
			k: "КЖ-3 / КЖ-4",
			props: [
				["Ø8 · количество", "foundation.Фм1.rebar.7.quantity"],
				["Длина заготовки", "foundation.Фм1.rebar.7.length"],
				["Шаг", "foundation.Фм1.edge_link_spacing"]
			],
			note: "Эскиз 400 + 220 + 400 = 1020 мм. Применение показано в сечении 3–3. В строке7 класс А500, в итоговой группе А500С.",
			pages: [8, 9]
		},
		blinding: {
			title: "Бетонная подготовка",
			k: "КЖ-3 / КЖ-4",
			props: [["Толщина В10", "foundation.Фм1.blinding_thickness"], ["Объём В10", "foundation.blinding.quantity"]],
			note: "В10 учтён в пределах действующего контура плиты.",
			pages: [8, 9]
		},
		foundationXpsLocal: {
			title: "ПЕНОПЛЭКС ФУНДАМЕНТ",
			k: "КЖ-3 / СЕЧЕНИЕ 2–2",
			props: [["Толщина по цоколю", "foundation.Фм1.vertical_xps_thickness"], ["Утеплитель отмостки", "foundation.apron.xps_build_up"]],
			note: "В 3D показана вертикальная часть местного узла вдоль бетона. Полная высота у облицовки, протяжённость по плану и раскрой открыты.",
			pages: [8]
		},
		base: {
			title: "Подготовка основания",
			k: "КЖ-3 / КЖ-4",
			props: [
				["Щебень 5–10 · слой", "foundation.Фм1.gravel_5_10_thickness"],
				["Щебень 20–40 · слой", "foundation.Фм1.gravel_20_40_thickness"],
				["Коэффициент уплотнения", "foundation.Фм1.gravel_compaction"],
				["Низ основания", "foundation.Фм1.base_elevation"]
			],
			note: "По 63,4 м³ каждой фракции в ведомости; геотекстиль 460,0 м². В разделе «Материалы» дан чистый объём каждой фракции под плитой без наружных выносов. Дренаж по КЖ-3 решается по условиям площадки.",
			pages: [8, 9]
		},
		lap: {
			title: "Стык Ø12 А500С",
			k: "КЖ-2 / ДЕТАЛЬ СТЫКОВКИ",
			props: [["Нахлёст", "foundation.Фм1.lap_length"], ["Между участками нахлёста, min", "foundation.Фм1.lap_min_stagger"]],
			note: "Нахлёст и разбежка — разные размеры. Общие длины стержней на демонстрации условны.",
			pages: [7]
		},
		services: {
			title: "Вода, канализация, кабель",
			k: "ВК-1 / 06.26",
			props: [],
			note: "Пять стояков Ø110 в гильзах Ø200, вода Ø32 в гильзе Ø100, предполагаемый кабельный ввод в гильзе Ø50. Высоты и полная трасса не заданы. Нажмите на маркер.",
			pages: []
		},
		walls1: {
			title: "Первый этаж",
			k: "АР-3 / АР-5",
			props: [
				["Несущая кладка", "wall.external.aac_thickness"],
				["Чистый пол", "level.floor_1.elevation"],
				["Низ перекрытия", "level.slab.Pm1_bottom.elevation"]
			],
			note: `${I.floor1?.walls.length} участков стен и ${I.floor1?.openings.length} вырезов, включая вход на лестницу и проход под ней по АР-3/5. Для санузла 2 и ВК-2 приняты условные привязки. Порядовка всех смоделированных стен доступна в разделе «Кладка»; проблемные подрезки выделены.`,
			ar: [4, 6]
		},
		walls2: {
			title: "Мансарда: план и условный верх",
			k: "АР-4 / АР-6",
			props: [
				["Чистый пол", "level.floor_2.elevation"],
				["Минимальная высота общих данных", "level.floor_2.height_min"],
				["Максимальная высота общих данных", "level.floor_2.height_max"]
			],
			note: "План и 10 проёмов связаны с размерными цепями. Верх в обзоре получен по кровле без искусственного зазора. Это не профиль рабочей кладки и не основание для закупки. Открыты локальные остатки и несовпадение аркиОК-9.",
			ar: [
				5,
				7,
				18
			]
		},
		upperFrame: {
			title: "Каркасные перегородки мансарды",
			k: "АР-4 / АР-6",
			props: [["Толщина", "plan.floor_2.anchors.frame_thickness"]],
			note: "Размещены по чистым размерам помещений, двери отделены от проёмов. Высота до кровли условная, детали каркаса и крепления в этой оболочке не назначены.",
			ar: [5, 7]
		},
		slab2: {
			title: "Межэтажное перекрытие",
			k: "АР-9 / КЖ-7 / КЖ-8",
			props: [["Низ", "level.slab.Pm1_bottom.elevation"], ["Верх", "level.slab.Pm1_top.elevation"]],
			note: "Толщина 180 мм следует из отметок. Контур и отверстия — в КЖ-7; обзорный контур схематичен.",
			pages: [12, 13]
		},
		roof: {
			title: "Мансардная кровля",
			k: "АР-8 / КД-2…4",
			props: [
				["Подписанный уклон", "roof.pitch"],
				["Верхний конёк", "level.roof.ridge.elevation"],
				["OSB-3", "roof.osb.thickness"]
			],
			note: "Скаты восстановлены как явный размерный вариант. Площадь оболочки и отклонения доступны при выборе ската. Исходные 300 м² сохраняются отдельно. В каталоге доступны 14 узлов. Режим каркаса показывает сечения и условные посадки деревянных элементов.",
			pages: [
				22,
				23,
				24
			],
			ar: [
				9,
				12,
				23
			]
		},
		roofReturns: {
			title: "Геометрические перепады у выступов",
			k: "АР-8 / ПРОИЗВОДНАЯ ГЕОМЕТРИЯ",
			props: [],
			note: "Янтарные поверхности соединяют кровли разной высоты. Они не задают положение и материал стен слуховых окон: нужно учесть свес и рабочий узел примыкания. Их объём в расходе кладки отсутствует.",
			ar: [9]
		}
	}, r = n[e] || n[e.startsWith("gravel") || e === "membrane" ? "base" : "slab"];
	B("inspector").innerHTML = `<div class="eyebrow">ВЫБРАННЫЙ ЭЛЕМЕНТ</div><h3>${r.title}</h3><span class="badge">${r.k}</span><div class="detail-list">${r.props.map(([e, t]) => `<div class="detail-row"><span>${e}</span><b>${I.foundation.quantity_changes[t] ? `<button class="link-button" data-fact="${V(t)}">${lp(t)} ↗</button>` : W(t, yf(t))}</b></div>`).join("")}</div><p>${r.note}</p>${e === "slab" ? vu() : ""}${(r.pages || []).map((e) => G("house_2", e)).join("")}${(r.ar || []).map((e) => G("house_1", e)).join("")}${["walls2", "upperFrame"].includes(e) ? "<button data-upper-geometry>План и ограничения ↗</button>" : ""}${["roof", "roofReturns"].includes(e) ? "<button data-roof-geometry>Плоскости и отклонения ↗</button>" : ""}${e === "services" ? G("embeds", 1, "Схема закладных") : ""}${["slab", "beams"].includes(e) ? "<button class=\"source-button\" data-foundation-geometry>Контур и объёмы ↗</button>" : ""}<div class="callout"><b>Как читать модель</b>${[
		"house",
		"foundation",
		"floor1",
		"floor2",
		"roof",
		"rebar",
		"stairs",
		"frame",
		"services3d",
		"foundation-stack",
		"masonry3d"
	].includes(J) ? "Фундамент и первый этаж восстановлены по привязкам как варианты на проверке. Кровля — плоские скаты по АР-8 с открытыми цепями; профиль верха стен мансарды условный. Все расчётные и исходные количества разделены." : "Восстановлены локальные размеры сечения. Длина фрагмента и упрощения стержней не используются для расхода."}</div>`;
}
function sp(e) {
	if (q.walk) e.startsWith("leaf:") ? jc(e) : e.startsWith("frame-member:") && oo(e.slice(13));
	else {
		if (Cp[wp]?.sheets) {
			if (e.startsWith("frame-member:")) return oo(e.slice(13));
			if (e.startsWith("rebar:")) {
				An(e.slice(6)), Mp();
				return;
			}
			if (J === "stairs" && Qi(e)) {
				Mp();
				return;
			}
			if (q.sceneObjects?.has(e)) return Gc(e);
		}
		if (e === "floor-lintel:lintel-entrance-arch") Ct("south-fronton-pr4");
		else if (e.startsWith("floor-lintel:")) Ze(e.slice(13));
		else if (e === "belt1") Si();
		else if (e.startsWith("floor-brick:")) ae(e.slice(12));
		else if (J === "frame" && e.startsWith("frame-window:")) oo(e);
		else if (!((hc.includes(J) || ["frame", "roof"].includes(J) && (e.startsWith("leaf:") || e.startsWith("frame-window:"))) && ul(e))) {
			if (e.startsWith("frame-member:")) oo(e.slice(13));
			else if (e.startsWith("rebar:")) An(e.slice(6));
			else if (e.startsWith("upperwall:")) xn(e.slice(10));
			else if (e === "roof:geometry" || e === "roof:garage-closure" || e.startsWith("roofcell:")) Wt(e.startsWith("roofcell:") ? e.slice(9) : null);
			else if (e.startsWith("wall:")) Qe(e.slice(5));
			else if (e === "geometry:foundation") Up();
			else if (e.startsWith("sheet:")) {
				let [, t, n] = e.split(":");
				Af(t, +n);
			} else R.has(e) ? zf(e) : op(e);
		}
	}
}
function cp() {
	try {
		return q = new d(B("scene"), sp, (e) => {
			e.error ? (B("render-error").hidden = !1, B("render-error").textContent = e.error) : of();
		}), q.labelRoot = B("world-labels"), df(), !0;
	} catch (e) {
		return B("render-error").hidden = !1, B("render-error").textContent = e.message, console.error(e), !1;
	}
}
B("xray").onclick = () => {
	if (!q) return;
	let e = ["slab", "beams"].some((e) => q.layers.get(e)?.opacity > .5);
	for (let t of ["slab", "beams"]) {
		let n = q.layers.get(t);
		n && (n.opacity = e ? .16 : 1, n.visible = !0);
	}
	Q(), q.request();
}, B("isolate-foundation").onclick = () => Z("foundation"), B("explode").oninput = (e) => {
	q && (q.explode = +e.target.value, B("explode-value").textContent = e.target.value + " мм", q.request());
}, B("cut").oninput = (e) => {
	q && (q.clipZ = +e.target.value == 11e3 ? Infinity : +e.target.value, B("cut-value").textContent = Number.isFinite(q.clipZ) ? (q.clipZ / 1e3).toFixed(3) + " м" : "выкл.", q.request());
}, B("view-iso").onclick = () => {
	q && (q.yaw = -.66, q.pitch = .82, q.request());
}, B("view-top").onclick = () => {
	q && (q.yaw = 0, q.pitch = 1e-5, J === "floor1" && (q.span = 2e4 * q.fitAspect(), q.target = [
		8500,
		8e3,
		1200
	], q.pan = [0, 0]), J === "floor2" && (q.span = 19e3 * q.fitAspect(), q.target = [
		7e3,
		8e3,
		4e3
	], q.pan = [0, 0]), q.request());
}, B("view-front").onclick = () => {
	q && (q.yaw = 0, q.pitch = Math.PI / 2, q.request());
}, B("view-reset").onclick = () => q?.walk ? rl(q.walk.flight ? "entry" : N.tourRoom) : location.hash === "#entry-valley" ? Z("house") : q?.home([
	"house",
	"foundation",
	"floor1",
	"floor2",
	"roof",
	"rebar",
	"stairs",
	"frame",
	"services3d",
	"foundation-stack",
	"masonry3d"
].includes(J) ? J : "detail"), B("zoom-in").onclick = () => q?.zoom(.8), B("zoom-out").onclick = () => q?.zoom(1.25);
function lp(e) {
	let t = I.foundation.quantity_changes[e];
	if (!t) return yf(e);
	let n = t.current === null ? e === "building.footprint_area" ? "требует уточнения" : "по отдельной раскладке" : U(t.current, 8) + " " + vf(t.unit);
	return t.scope === "restored_original_assembly" ? n : t.scope === "slab_footprint" ? V(t.previous) + " " + vf(t.unit) + ` · <strong class="updated" title="${V(t.basis)}">${n} в пятне плиты</strong>` : `<del>${V(t.previous)} ${vf(t.unit)}</del> <strong class="updated" title="${V(t.basis)}">${n}</strong>`;
}
function up() {
	for (let e of document.querySelectorAll(".summary-strip [data-fact]")) {
		let t = e.dataset.fact, n = I.foundation.quantity_changes[t];
		e.querySelector("strong").innerHTML = `<del>${V(n.previous)}</del> <b class="updated">${U(n.current, 3)}</b> <em>${vf(n.unit)}</em>`;
	}
}
var dp = {
	rows: [],
	inputs: null,
	selected: 1
};
function fp({ length: e, blockLength: t = 625, blockHeight: n = 250, joint: r = 2, bed: i = 20, base: a = -130, top: o = 3020 }) {
	let s = (e) => Math.round(e * 1e3), c = s(e), l = s(t), u = s(n), d = s(r), f = s(i), p = s(a), m = s(o);
	if (c <= 0 || l <= 0 || u <= 0 || d < 0 || f < 0 || m <= p + f) throw Error("Проверьте параметры сценария.");
	let h = [], g = p + f, _ = 1;
	for (; g < m && _ <= 100;) {
		let e = Math.min(u, m - g), t = [], n = 0, r = !0;
		for (; n < c && t.length < 1e3;) {
			let e = r && _ % 2 == 0 ? l / 2 : l, i = Math.min(e, c - n);
			if (i <= 0) break;
			if (t.push({
				x_mm: n / 1e3,
				length_mm: i / 1e3,
				cut: i < l
			}), n += i, n < c) {
				let e = Math.min(d, c - n);
				n += e;
			}
			r = !1;
		}
		h.push({
			index: _,
			z_mm: g / 1e3,
			height_mm: e / 1e3,
			top_mm: (g + e) / 1e3,
			pieces: t,
			reinforced: _ === 1 || _ % 4 == 0,
			partial: e < u,
			closed_mm: (t.reduce((e, t) => e + s(t.length_mm), 0) + Math.max(0, t.length - 1) * d) / 1e3
		}), g += e + d, _++;
	}
	return h;
}
var pp;
function mp() {
	let e = ff.facts.filter((e) => e.entity.startsWith("room.") && e.source.pdf_page === 4 && e.property.startsWith("plan_segment_"));
	pp = v({
		wallChoices: e,
		reference: I.external_references[0].url
	}), tt();
	try {
		Uf = new d(B("masonry-canvas"), (e) => {
			e.startsWith("row:") && (B("row-select").value = e.slice(4), hp(!1));
		}), Uf.yaw = -.3, Uf.pitch = 1.12;
	} catch (e) {
		B("masonry-view").insertAdjacentHTML("beforeend", `<div class="render-error">${V(e.message)}</div>`);
	}
	Uf && cf(B("masonry-view"), B("masonry-fullscreen"), Uf, B("masonry-row-controls"));
	for (let e of [
		"wall-choice",
		"block-height",
		"block-joint",
		"block-bed"
	]) B(e).oninput = () => hp(!0);
	B("row-select").oninput = () => hp(!1), hp(!0);
}
function hp(e) {
	let t = B("block-height"), n = B("block-joint"), r = B("block-bed");
	if ([
		t,
		n,
		r
	].some((e) => e.value === "" || !e.validity.valid)) {
		pp(null);
		return;
	}
	let i = B("wall-choice").value, a = {
		length: H(i),
		blockLength: 625,
		blockHeight: +t.value,
		joint: +n.value,
		bed: +r.value,
		base: -130,
		top: 3020,
		width: 400,
		source_length_fact_id: i,
		status: "scenario",
		pattern: "alternating_half_block_straight_segment"
	}, o = fp(a);
	dp.inputs = a, dp.rows = o;
	let s = Math.min(o.length, +B("row-select").value);
	if (e && (s = 1), B("row-select").max = o.length, B("row-select").value = s, dp.selected = s, B("row-current").textContent = s + " / " + o.length, pp(o, s, (e) => {
		B("row-select").value = e, hp(!1);
	}, U), !Uf) return;
	let c = Uf;
	c.clear();
	let l = c.addLayer("otherRows", [
		.77,
		.8,
		.65
	], {
		opacity: .2,
		order: 4
	}), u = c.addLayer("chosenRow", [
		.69,
		.75,
		.52
	]), d = c.addLayer("cutBlocks", [
		.83,
		.65,
		.4
	]), f = c.addLayer("reinforcement", [
		.64,
		.33,
		.15
	]);
	for (let e of o) for (let t of e.pieces) {
		let n = e.index === s ? t.cut || e.partial ? d : u : l;
		c.box(n, t.x_mm - a.length / 2, -200, e.z_mm, t.x_mm + t.length_mm - a.length / 2, 200, e.top_mm, "row:" + e.index, e.index === s);
	}
	for (let e of o) e.reinforced && c.line(f, [
		-a.length / 2,
		-205,
		e.top_mm + 3
	], [
		a.length / 2,
		-205,
		e.top_mm + 3
	]);
	c.commit(), e && (c.span = Math.max(5e3, a.length * .75), c.target = [
		0,
		0,
		1400
	], c.pan = [0, 0]), c.request();
}
function gp(e) {
	return e === "В1-1" && (N.selectedServices && Pc(!1), Lc("corner-E")), $("model", "foundation", () => {
		q.yaw = 0, q.pitch = 1e-5, q.request(), op("service:" + e);
	});
}
var _p = {
	work: [[], () => {}],
	materials: [[
		"facts",
		"foundation",
		"materials-ui"
	], () => m({
		MODEL: I,
		fmt: U,
		unit: vf,
		revisedQuantity: lp,
		foundationBalanceCard: Hp,
		loadComparisonHTML: yu,
		FACTS: R
	})],
	services: [[
		"facts",
		"foundation",
		"services",
		"service-details",
		"services-ui"
	], () => h({
		MODEL: I,
		fmt: U,
		core: pf,
		servicePlacement: Gl,
		showServiceInModel: gp
	})],
	masonry: [[
		"masonry-ui",
		"renderer",
		"facts",
		"floor1",
		"floor2",
		"structure",
		"roof",
		"floor"
	], mp],
	roof: [[
		"facts",
		"roof",
		"roof-index",
		"roof-ui"
	], () => g({
		DATA: ff,
		MODEL: I,
		FACTS: R,
		unit: vf,
		roofGeometryCard: Bt
	})],
	sheets: [["sheets-ui", "thumbs"], () => _({
		data: ff,
		mount: B("page-sheets"),
		initialStage: location.hash.split("/")[1] || ""
	})]
}, vp = /* @__PURE__ */ new Set(), yp = 0, bp = !1, xp = !0, Sp = document.querySelector("#page-model .model-layout"), { constructionStages: Cp } = window.HouseUI, wp = "model", Tp = null, Ep = null;
function Dp(e) {
	let t = Cp[wp] || (Wf === "roof" ? Cp.roof : null);
	if (Cp.roof.scenes.includes(e) && (Wf === "roof" || wp === "model" ? j.coverHidden = e === "frame" : xp = e === "frame"), wp !== "model" && t && !t.scenes.includes(e)) {
		let t = Object.keys(Cp).find((t) => Cp[t].scenes.includes(e));
		if (t) return $(t === "model" ? "model" : "stage/" + t, e);
	}
	return Z(e);
}
var Op = B("stage-menu");
function kp(e, t) {
	let n = B("resume-stage");
	n.hidden = !Tp || Tp === "model", Tp && (n.href = "#" + Tp, n.textContent = "Вернуться · " + (Cp[Tp.replace(/^stage\//, "")]?.title || "Модель дома"));
	let r = B("stage-documents"), i = (Cp[e]?.materials || []).map(([e, t]) => W(e, t)), a = Pp(e) + i.join("");
	r.innerHTML = a ? "<details><summary>Ведомости этапа</summary>" + a + "</details>" : "", B("load-roof-reference")?.addEventListener("click", Ip), window.HouseUI.navigate({
		stage: e,
		route: t,
		previous: Tp
	});
}
function Ap() {
	let e = wp || (Wf === "roof" ? "roof" : null);
	if (e) return Fp(e, Cp[e]);
}
for (let [e, t] of [["home-tour", !1], ["home-flight", !0]]) B(e).onclick = () => {
	q?.walk ? t ? il() : al() : J === "house" && q ? rl("entry", t) : Z("house", () => rl("entry", t));
};
for (let e of [
	Op,
	B("catalog-menu"),
	B("tour-menu")
]) e.addEventListener("click", (t) => {
	t.target.closest("a,button") && e.hidePopover();
});
function jp() {
	let e = Sp.querySelector(".scene-column"), t = document.createElement("div");
	t.id = "construction-overlay", t.innerHTML = "<div id=\"stage-dock\">\n  <details id=\"construction-controls\" name=\"stage-panel\"><summary>Инструменты</summary>\n   <div id=\"stage-primary\"><div id=\"construction-scenes\"><label>Вид <select aria-label=\"Вид\"></select></label></div>\n    <div id=\"stage-actions\"></div></div>\n   <details id=\"stage-more\"><summary>Ещё</summary><div id=\"construction-controls-body\"><div id=\"construction-layers\"></div></div></details>\n  </details>\n  <details id=\"construction-inspector\" name=\"stage-panel\"><summary>Размеры детали</summary><label id=\"stage-object-picker\" hidden>Деталь в сцене<select id=\"stage-object\"></select></label></details>\n </div>", e.append(t);
	let n = B("construction-controls-body");
	n.prepend(e.querySelector(".scene-header"));
	let r = document.createElement("button");
	r.id = "open-stage-files", r.textContent = "Узлы и варианты этапа", r.onclick = Ap, n.prepend(r), B("stage-object").onchange = (e) => {
		e.target.value && sp(e.target.value);
	};
	for (let e of [
		"frame-tools",
		"foundation-study",
		"experience-tools",
		"combined-courses",
		"rebar-tools",
		"stair-tools"
	]) n.append(B(e));
	n.append(Sp.querySelector(".layer-settings")), B("construction-inspector").append(B("inspector"));
	let i = matchMedia("(min-width: 960px)");
	function a() {
		for (let e of [B("construction-controls"), B("construction-inspector")]) e.name = i.matches ? "" : "stage-panel";
		B("construction-controls").open = i.matches;
	}
	a(), i.addEventListener("change", a);
	let o = B("construction-scenes").querySelector("select");
	o.onchange = () => Dp(o.value);
}
function Mp() {
	let e = B("construction-inspector");
	e && (B("stage-more").open = !1, e.open = !0, B("construction-overlay").scrollTop = 0);
}
function Np(e) {
	B("construction-overlay") || jp(), B("construction-inspector").open = !1, B("construction-controls").open = matchMedia("(min-width: 960px)").matches, B("stage-more").open = !1;
	let t = Cp[e];
	uf(B("construction-scenes").querySelector("select"), e === "model" ? null : t?.scenes);
	let n = "<button id=\"stage-measure\">Измерить</button>", r = {
		foundation: "<button data-study-shortcut=\"foundation-stack\">Слои в разрезе</button><button data-study-shortcut=\"bottom\">Нижняя сетка</button><button data-foundation-passages>Проходки</button>",
		masonry: "<button data-floor-lintels>Перемычки</button><button data-floor-shafts>Вентканалы</button>",
		slab: "<button data-slab-trim>Обрамление проёмов</button><button data-stair-landing>Площадка</button>",
		roof: "<button data-roof-takeoff>Слои покрытия</button><button data-roof-drainage>Сток воды</button>",
		networks: n + "<button data-service-takeoff>Трубы и проходки</button>",
		interiors: n + "<button data-floor-finishes>Ведомость полов</button>",
		facade: "<button data-opening-takeoff>Проёмы</button><button data-facade-takeoff>Облицовка</button>"
	};
	B("stage-actions").innerHTML = (r[e] || "") + (t?.sheets ? "<button id=\"choose-stage-object\">Выбрать из списка</button>" : ""), B("stage-measure")?.addEventListener("click", () => {
		B("scene-measure").click();
	}), B("open-stage-files").hidden = !t?.sheets, B("stage-object-picker").hidden = !0, t?.sheets && (B("choose-stage-object").onclick = () => {
		let e = B("stage-object"), t = J === "frame" ? B("frame-member") : J === "rebar" ? B("rebar-element") : null, n = J === "frame" ? "frame-member:" : "rebar:", r = t ? Array.from(t.options).filter((e) => e.value).map((e) => new Option(e.text, n + e.value)) : [...q?.sceneObjects?.values() || []].filter((e) => q.layers.get(e.layer)?.visible).map((e) => new Option(e.title, e.id));
		e.replaceChildren(new Option("Выберите деталь", ""), ...r), e.value = t?.value ? n + t.value : N.selected || "", e.selectedIndex < 0 && (e.selectedIndex = 0), B("stage-object-picker").hidden = !1, Mp(), e.focus();
	});
	for (let e of B("stage-actions").querySelectorAll("[data-study-shortcut]")) e.onclick = () => {
		e.dataset.studyShortcut === "bottom" ? (Cn.family = "1", Z("rebar")) : Z(e.dataset.studyShortcut);
	};
	Lp();
}
function Pp(e) {
	return {
		foundation: "<div class=\"buttons-row\"><button data-service-takeoff>Обмер труб и проходок</button><button data-foundation-apron>Утепление цоколя и отмостки</button></div>",
		networks: "<button data-service-takeoff>Обмер труб и проходок</button>",
		facade: "<button data-facade-takeoff>Обмер наружных слоёв</button><button data-opening-takeoff>Окна, двери и ворота</button><button data-material-ledger=\"openings\">Ведомость заполнения проёмов</button>",
		interiors: "<button data-floor-finishes>Ведомость полов</button>",
		masonry: "<details><summary>Стены и арматура</summary><button data-floor-masonry>Ведомость кладки первого этажа</button><button data-upper-masonry>Ведомость кладки мансарды</button><button data-upper-rebar>Арматура мансарды</button><button data-masonry-rebar>Арматура кладки</button></details><details><summary>Перемычки, каналы и пояс</summary><button data-floor-lintels>Перемычки первого этажа</button><button data-upper-lintels>Перемычки мансарды</button><button data-floor-shafts>Вентблоки и каналы</button><button data-mp2-materials>Пояс Мп 2</button></details><details><summary>Проёмы и отделка</summary><button data-facade-takeoff>Обмер наружных слоёв</button><button data-opening-takeoff>Окна, двери и ворота</button><button data-floor-finishes>Ведомость полов</button></details>",
		slab: "<button data-intermediate-materials>Ведомость Пм 1 и Мп 1</button><button data-slab-trim>Обрамление проёмов</button><button data-slab-hoops>Хомуты Пм 1</button><button data-slab-chairs>Фиксаторы Пм 1</button><button data-slab-splices>Нахлёсты сеток</button><button data-stair-reinforcement>Арматура Лм 1</button><button data-stair-landing>Промежуточная площадка Лм 1</button><button data-stair-head>Верхнее примыкание Лм 1</button><button data-service-takeoff>Обмер труб и проходок</button><button data-floor-finishes>Ведомость полов</button>",
		roof: "<button data-roof-takeoff>Ведомость кровельного пирога</button><button data-roof-drainage>Сток к кромкам кровли</button><button data-roof-batten-takeoff>Обмер обрешётки и контробрешётки</button><button data-roof-tie-materials>Крепёж затяжек гаража</button><button data-roof-bed-takeoff>Лежни на Пм 1</button><button data-post14-takeoff>Крепёж стойки № 14</button><button data-purlin10-screws>Крепёж прогона № 10</button><button data-shaft-finishes>Утепление шахт и пояса Д-8/Д-9</button><button id=\"load-roof-reference\">Ведомость древесины и узлы в 3D</button><button data-mp2-materials>Пояс Мп 2</button>"
	}[e] || "";
}
function Fp(e, t) {
	return z({
		foundation: [
			"facts",
			"foundation",
			"services",
			"experience"
		],
		masonry: [
			"facts",
			"floor",
			"floor1",
			"floor2",
			"structure"
		],
		slab: np("stairs"),
		roof: ["facts", "roof-index"]
	}[e] || (Iu[e] ? np(t.scenes[0]) : ["facts"]), () => {
		history.state?.stageFiles || history.pushState({
			...history.state,
			stageFiles: !0
		}, ""), Mf = !0, e === "foundation" ? wu() : e === "masonry" ? td() : e === "slab" ? ld() : e === "roof" ? ud() : e === "networks" ? Ku() : (e === "interiors" || e === "facade") && Wu(e);
	});
}
function Ip() {
	let [e, t] = _p.roof;
	return z(e, () => {
		vp.has("roof") || (t(), vp.add("roof")), K("Крыша", "Ведомость и узлы", B("roof-reference").innerHTML), B("dialog-body").querySelector("#show-roof-model").onclick = () => B("source-dialog").close();
	});
}
function Lp() {
	B("stage-object-picker") && (B("stage-object-picker").hidden = !0);
	let e = B("construction-scenes")?.querySelector("select");
	e && (e.value = J);
}
function $(e, t, n) {
	B("camera-angles").open = !1, q?.resetInput();
	let r = e.startsWith("sheets/") && Cp[e.slice(7)]?.sheets ? e : null;
	r && (e = "sheets"), Object.hasOwn(_p, e) || Object.hasOwn(Cp, e) || e.startsWith("stage/") && Object.hasOwn(Cp, e.slice(6)) || (e = "model");
	let i = e.startsWith("stage/") ? e.slice(6) : null, a = i || e, o = (i || L || !Object.hasOwn(_p, e)) && Object.hasOwn(Cp, a) ? a : null, s = r || e;
	wp = o, e = o ? o === "roof" ? "roof" : "model" : e;
	let c = e === "model" || e === "roof";
	document.body.classList.toggle("construction-viewer", L || c);
	let l = q && Wf !== e && c && s === Tp && !t && !n;
	if (e !== Wf && nf?.(), c) {
		let t = B(e === "roof" ? "roof-scene-mount" : "page-model");
		Sp.parentElement !== t && (e === "roof" ? (bp = j.coverHidden, j.coverHidden = xp) : (xp = j.coverHidden, j.coverHidden = bp), t.append(Sp));
	}
	let u = ++yp;
	gf++, e !== "model" && rp++, Wf = e, document.querySelectorAll(".tabs [data-tab]").forEach((e) => {
		let t = e.dataset.tab === s;
		e.classList.toggle("active", t), e.setAttribute("aria-current", t ? "page" : "false");
	});
	let d = B("page-" + e);
	document.querySelectorAll(".page").forEach((e) => e.classList.toggle("active", e === d));
	let f = n === Ut ? "#entry-valley" : "#" + s;
	if (Ep = f, location.hash !== f && history[location.hash ? "pushState" : "replaceState"](null, "", f), kp(o, r ? "sheets" : s), document.body.dataset.stage = wp || s, c) {
		if (l || (Tp = null), l) return q.request(), !0;
		if (Np(wp || (e === "roof" ? "roof" : "model")), B("roof-reference").hidden = L || !!i, o) {
			let e = Cp[o].scenes[0];
			return Z(t || e, () => {
				Tp = s, n?.();
			});
		}
	}
	let [p, m] = _p[e];
	return hf(p, () => u === yp && (e !== "sheets" && vp.has(e) || (m(), vp.add(e)), e === "roof" ? Z("frame", n) : (e === "masonry" && (Uf?.request(), E?.request()), !0)));
}
async function Rp() {
	if (!Cp[wp]?.sheets) return;
	let e = history.state;
	if (!e?.stageSheet && Pf.open && Pf.close(), !e?.stageFiles) Mf && B("source-dialog").open && B("source-dialog").close();
	else if (wp === "foundation" && e.foundationCompare ? B("source-dialog").open && B("water-plan") || await Ou() : wp === "foundation" && e.foundationLedger !== void 0 ? (Mf = !0, Cu || (Cu = !0, await Fu("foundation", e.foundationLedger))) : Iu[wp] && (!B("source-dialog").open || !B("crew-" + wp)) ? await Fp(wp, Cp[wp]) : wp === "roof" && e.roofCatalogNode ? yt?.detail.id !== e.roofCatalogNode && await Ct(e.roofCatalogNode) : wp === "roof" && !B("roof-desk") ? await Fp("roof", Cp.roof) : wp === "slab" && e.slabLedger ? B("ledger-section") || (await Fp(wp, Cp.slab), await cd()) : wp === "slab" && !B("slab-desk") ? await Fp(wp, Cp.slab) : wp === "masonry" && e.masonryCard ? Mf && Ju === e.masonryCard || (await Fp(wp, Cp[wp]), history.state?.masonryCard === e.masonryCard && await Zu(e.masonryCard)) : (!Mf || Cu || wp === "masonry" && Ju) && await Fp(wp, Cp[wp]), e.stageSheet && history.state?.stageSheet) {
		let { s: t, p: n, version: r, regionId: i } = e.stageSheet;
		Af(t, n, r, i);
	}
}
async function zp() {
	location.hash === "#audit" && history.replaceState(null, "", "#work"), history.state?.crewLayout && Object.assign(N, history.state.crewLayout);
	let e = history.state?.crewView, t = location.hash === "#entry-valley" ? Ht() : $(location.hash.slice(1) || "work", e?.scene, e ? () => Vu(e) : void 0);
	history.state?.stageFiles && (await t, await Rp());
}
window.addEventListener("popstate", () => {
	if (location.hash === Ep) {
		if (Pf.open && !history.state?.stageSheet && (B("ledger-table") || B("ledger-detail"))) Pf.close();
		else if (history.state?.crewView && !history.state.stageFiles) {
			B("source-dialog").open && B("source-dialog").close();
			let e = history.state.crewView;
			(J !== e.scene || N.selected !== e.object) && Z(e.scene, () => Vu(e));
		} else Rp();
	}
}), L && (j.advanced = !1), document.querySelectorAll(".tabs button[data-tab]").forEach((e) => e.onclick = () => $(e.dataset.tab)), window.addEventListener("hashchange", () => {
	for (let e of document.querySelectorAll("dialog[open]")) e.close();
	zp();
}), zp(), window.HouseApp = {
	experience: N,
	startTour: rl,
	exitTour: ol,
	selectSceneObject: Gc,
	toggleOpening: jc,
	ensureCombinedCourses: qc,
	get sceneObjects() {
		return q?.sceneObjects;
	},
	get roofFrameState() {
		return j;
	},
	framePieces: ya,
	get stairState() {
		return k;
	},
	activeStair: Mr,
	activeSlab: A,
	get serviceDetailRenderer() {
		return or;
	},
	get serviceDetailState() {
		return sr;
	},
	get foundationRebarState() {
		return Cn;
	},
	get roofDetailRenderer() {
		return vt;
	},
	get roofDetailState() {
		return yt;
	},
	get floorRenderer() {
		return E;
	},
	get floorScenario() {
		return D;
	},
	get floorCourseLevel() {
		return ee;
	},
	get renderer() {
		return q;
	},
	get masonryRenderer() {
		return Uf;
	},
	get mode() {
		return J;
	},
	get tab() {
		return Wf;
	},
	get masonryState() {
		return dp;
	},
	get activeSheetRuler() {
		return b;
	},
	data: ff,
	rulerPerpendicular: i,
	layoutWall: fp,
	activateTab: $,
	buildScene: Z,
	openFact: zf,
	openSheet: Af,
	openNode: Vf
};
function Bp() {
	let e = I.foundation, t = e.slab.render_polygon_mm.map((e) => e.map(Number));
	return `<svg class="plan-svg geometry-plan" viewBox="-1800 -17800 20600 19600" role="img" aria-label="Восстановленный вариант контура Фм 1 с ростверками и прямым восточным краем"><g transform="scale(1,-1)"><polygon points="${t.map((e) => e.join(",")).join(" ")}" fill="var(--drawing-foundation-slab)" stroke="var(--drawing-foundation-edge)" stroke-width="34"/>${e.plinth.disjoint_rectangles_mm.map((e) => `<rect x="${e[0]}" y="${e[1]}" width="${+e[2] - e[0]}" height="${+e[3] - e[1]}" fill="var(--drawing-foundation-beam)"/>`).join("")}${Object.entries(I.axis_view_variant.x).map(([e, t]) => `<path d="M${t},-900V16800" stroke="var(--drawing-foundation-grid)" stroke-width="10" stroke-dasharray="110 160"/>`).join("")}<path d="M${e.slab.front_x_start_mm},${e.slab.front_y_mm} H${e.slab.front_extension_start_mm} V${e.slab.east_return_y_mm} H${e.slab.edge_x_mm} v${e.slab.edge_length_mm}" stroke="var(--drawing-foundation-end)" stroke-width="55"/></g>${e.points.slice(0, t.length).map((e, t) => `<text x="${+e.x_mm + 120}" y="${-e.y_mm - 100}" font-size="190" fill="var(--drawing-axis-text)">P${t + 1}</text>`).join("")}<text x="4500" y="900" font-size="225" fill="var(--drawing-axis-text)">Фм 1 · размерный вариант по осям</text></svg>`;
}
function Vp() {
	return `<div class="table-wrap"><table><thead><tr><th>Показатель</th><th>Геометрия варианта, ≈</th><th>Ведомость КЖ-4</th><th>Разница, ≈</th></tr></thead><tbody>${I.foundation.calculations.filter((e) => [
		"foundation.geometry.area",
		"foundation.geometry.plinth_area",
		"foundation.geometry.slab_volume",
		"foundation.geometry.plinth_volume",
		"foundation.geometry.total_volume"
	].includes(e.id)).map((e) => `<tr><td>${V(e.label)}</td><td class="number updated">${U(e.value, 8)} ${vf(e.unit)}</td><td class="number">${e.printed ? "<del>" + V(e.printed) + " " + vf(e.unit) + "</del>" : "—"}</td><td class="number ${e.difference ? "check-bad" : ""}">${e.difference ? U(e.difference, 4) : "—"}</td></tr>`).join("")}</tbody></table></div>`;
}
function Hp() {
	let e = I.foundation;
	return `<div class="card" id="foundation-balance"><h3>Край параллельно фасаду</h3><p>Параллельно оси 6 проложен край длиной ${U(e.slab.edge_length_mm)} мм по наружной грани выступа стены. Передний край площадки проходит на ${U(e.slab.front_y_mm)} мм от оси А. По решению владельца от 26.11.2026 справа от ступеней убрано ${U(e.revision.removed_front_m2)} м² плиты. Ростверки проходят внутри этого края.</p>${Vp()}<p>КЖ-4 относится к исходной форме. Ещё у варианта с дугой оставалось расхождение по объёму В25.</p><div class="buttons-row"><button data-foundation-geometry>Координаты и формулы ↗</button><button data-print-foundation>↓ План для печати · А3</button>${G("house_2", 7, "КЖ-2 · контур", "revision")}${G("house_2", 9, "КЖ-4 · ведомость")}</div></div>`;
}
function Up() {
	let e = I.foundation, t = e.plinth.cuts.find((e) => e.id === "garage_gate");
	K("КЖ-2 / Восстановленный вариант", "Геометрия фундамента", `<p>Редакция от 26 ноября 2026. Восточный край плиты проходит по прямой X = ${U(e.slab.edge_x_mm)} мм от Y = ${U(e.slab.east_return_y_mm)} до Y = ${U(+e.slab.east_return_y_mm + +e.slab.edge_length_mm)} мм. У ворот восточный торец ростверка продлён с X = ${U(t.source_bounds_mm[2])} до X = ${U(t.bounds_mm[2])} мм по грани проёма Д-3. Оси X рассчитаны по сумме частей. Прежняя дуга R12190 и её расхождения доступны на исходном листе.</p>${Bp()}${Vp()}<h3 class="space-before-table">Координаты и формулы привязок</h3><p class="tiny muted">P1…P${e.slab.point_ids.length} — внешний контур плиты. Остальные точки — внешний контур ростверка. Нулевые координаты — условное начало (1,А), не геодезическая привязка.</p><div class="table-wrap"><table><thead><tr><th>Точка</th><th>X / Y, мм</th><th>Связь с записями источника</th></tr></thead><tbody>${e.points.map((e, t) => `<tr><td class="number">P${t + 1}<br><small>${V(e.id)}</small></td><td class="number">${e.x_mm} / ${e.y_mm}</td><td><details><summary>Формулы и ${e.input_fact_ids.length} входов</summary><div class="formula">X = ${V(e.x_formula)}<br>Y = ${V(e.y_formula)}</div>${e.input_fact_ids.map((e) => W(e, R.get(e)?.label)).join("<br>")}</details></td></tr>`).join("")}</tbody></table></div><h3 class="space-before-table">Разрывы ростверков</h3><table><thead><tr><th>Участок</th><th>Границы [X0,Y0,X1,Y1], мм</th></tr></thead><tbody>${e.plinth.cuts.map((e) => `<tr><td>${V(e.purpose)}</td><td class="number">${e.bounds_mm.join(" / ")}</td></tr>`).join("")}</tbody></table><p class="tiny muted">Разрывы убраны только из ростверков над плитой. Тело плиты под воротами и дверями сохраняется. Положение арматурных стыков, анкеров и местных усилений этими границами не задаётся.</p>${G("house_2", 7, "Открыть исходный лист КЖ-2", "source")}`);
}
export { c as n, u as t };
