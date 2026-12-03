import { i as e } from "./shared-CrnPn5M3.js";
// web/ui/stages.ts
var t = {
	work: "Все этапы",
	sheets: "Листы проекта",
	ledger: "Материалы",
	materials: "Ведомости фундамента",
	services: "Закладные"
}, n = {
	model: {
		title: "Дом целиком",
		scenes: ["house"]
	},
	foundation: {
		title: "Фундамент и закладные",
		scenes: [
			"foundation",
			"foundation-stack",
			"rebar",
			"section-field",
			"section-external",
			"section-edge",
			"section-internal",
			"lap",
			"services3d"
		],
		sheets: [
			[
				"house_2",
				7,
				"revision"
			],
			["house_2", 8],
			[
				"house_2",
				9,
				"revision"
			],
			[
				"house_2",
				10,
				"revision"
			],
			[
				"house_2",
				11,
				"revision"
			],
			[
				"embeds",
				1,
				"revision"
			]
		],
		materials: [["foundation.concrete.quantity", "Бетон В25"], ["foundation.blinding.quantity", "Подготовка В10"]]
	},
	masonry: {
		title: "Кладка и перемычки",
		scenes: [
			"floor1",
			"floor2",
			"masonry3d"
		],
		sheets: [
			["house_1", 3],
			["house_1", 4],
			["house_1", 5],
			["house_1", 6],
			["house_1", 7],
			...[
				1,
				2,
				3,
				4,
				5,
				15,
				16,
				17,
				18,
				19
			].map((e) => ["house_2", e]),
			...[
				20,
				21,
				22
			].map((e) => ["house_1", e])
		],
		materials: [
			["masonry.appendix.block_length", "Длина блока"],
			["masonry.appendix.joint_range", "Клеевой шов"],
			["masonry.reinforcement.bar_diameter", "Кладочная арматура"]
		]
	},
	slab: {
		title: "Перекрытие и лестница",
		scenes: ["stairs"],
		sheets: [
			["house_2", 12],
			["house_2", 13],
			["house_2", 14],
			["house_2", 15],
			["house_2", 20]
		],
		materials: [["slab.Пм1.concrete.quantity", "Бетон Пм 1 по спецификации"]]
	},
	roof: {
		title: "Крыша",
		scenes: ["frame", "roof"],
		sheets: [
			...[
				9,
				10,
				11,
				12,
				23
			].map((e) => ["house_1", e]),
			["house_2", 15],
			["house_2", 21],
			["house_2", 22],
			["house_2", 23],
			["house_2", 24]
		],
		materials: [["roof.osb.thickness", "Настил OSB-3"], ["roof.insulation_thickness", "Утепление между стропилами"]]
	},
	networks: {
		title: "Инженерные сети",
		scenes: ["services3d"],
		sheets: [
			["embeds", 1],
			...[
				3,
				4,
				5,
				20,
				21,
				22
			].map((e) => ["house_1", e]),
			["house_2", 7]
		],
		materials: []
	},
	facade: {
		title: "Фасады, окна и двери",
		scenes: [
			"house",
			"floor1",
			"floor2"
		],
		sheets: [
			13,
			14,
			15,
			16,
			17,
			18,
			19
		].map((e) => ["house_1", e]),
		materials: []
	},
	interiors: {
		title: "Помещения и отделка",
		scenes: ["floor1", "floor2"],
		sheets: [
			4,
			5,
			8,
			17
		].map((e) => ["house_1", e]),
		materials: []
	}
}, r = [
	{
		title: "Дом и этажи",
		views: [
			["house", "Дом целиком"],
			["floor1", "1-й этаж с проёмами"],
			["masonry3d", "Кладка · оба этажа"],
			["floor2", "2-й этаж · мансарда"]
		]
	},
	{
		title: "Фундамент",
		views: [
			["foundation", "Фундамент"],
			["foundation-stack", "Фундамент · порядок слоёв"],
			["rebar", "Арматура · вся плита"]
		]
	},
	{
		title: "Сечения фундамента",
		views: [
			["section-field", "Плита · сечение 1–1"],
			["section-external", "Наружный ростверк · 2–2"],
			["section-edge", "Край плиты · 3–3"],
			["section-internal", "Внутренний ростверк · 4–4"],
			["lap", "Нахлёст Ø12"]
		]
	},
	{
		title: "Крыша",
		views: [["frame", "Каркас кровли"], ["roof", "Кровля по размерам"]]
	},
	{
		title: "Другие конструкции",
		views: [["stairs", "Перекрытие и лестница"], ["services3d", "Трубы · вода, канализация и газ"]]
	}
], i, a, o, s, c = Object.is, l = 0, u = [], d = [], f = e, p = f.__b, m = f.__r, h = f.diffed, g = f.__c, _ = f.unmount, v = f.__;
function y(e, t) {
	f.__h && f.__h(a, e, l || t), l = 0;
	var n = a.__H || (a.__H = {
		__: [],
		__h: []
	});
	return e >= n.__.length && n.__.push({}), n.__[e];
}
function b(e) {
	return l = 1, x(N, e);
}
function x(e, t, n) {
	var r = y(i++, 2);
	if (r.t = e, !r.__c && (r.__ = [n ? n(t) : N(void 0, t), function(e) {
		var t = (r.__N || r.__)[0], n = r.t(t, e);
		c(t, n) || (r.__N = [n, r.__[1]], r.__c.setState({}));
	}], r.__c = a, !a.__f)) {
		a.__f = !0;
		var o = a.shouldComponentUpdate;
		a.shouldComponentUpdate = function(e, t, n) {
			var r = this.__H;
			if (!r) return !0;
			var i = !1, a = this.props != e;
			if (r.__.some(function(e) {
				e.__N && (i = !0, c(e.__[0], e.__N[0]) || (a = !0));
			}), o) {
				var s = o.call(this, e, t, n);
				return i ? s || a : s;
			}
			return !i || a;
		};
	}
	return r.__;
}
function S(e, t) {
	var n = y(i++, 3);
	!f.__s && M(n.__H, t) && (n.__P = !0, n.__ = e, n.u = t, a.__H.__h.push(n));
}
function C(e, t) {
	var n = y(i++, 4);
	!f.__s && M(n.__H, t) && (n.__P = !1, n.__ = e, n.u = t, a.__h.push(n));
}
function w(e) {
	return l = 5, T(function() {
		return { current: e };
	}, []);
}
function T(e, t) {
	var n = y(i++, 7);
	return M(n.__H, t) && (n.__ = e(), n.__H = t), n.__;
}
function E() {
	var e;
	do {
		for (; e = d.shift();) try {
			A(e);
		} catch (t) {
			f.__e(t, { __: (e = e.__P) && e.__v });
		}
		for (; e = u.shift();) {
			var t = e.__H;
			if (e.__P && t) try {
				t.__h.some(A), t.__h.some(j), t.__h = [];
			} catch (n) {
				t.__h = [], f.__e(n, e.__v);
			}
		}
	} while (d.length);
}
f.__b = function(e) {
	a = null, p && p(e);
}, f.__ = function(e, t) {
	e && t.__k && t.__k.__m && (e.__m = t.__k.__m), v && v(e, t);
}, f.__r = function(e) {
	m && m(e), i = 0;
	var t = (a = e.__c).__H;
	t && (o == a ? a.__h = [] : (t.__h.some(A), t.__h.some(j), i = 0), t.__h = [], t.__.some(function(e) {
		e.__N && (e.__ = e.__N), e.u = e.__N = void 0;
	})), o = a;
}, f.diffed = function(e) {
	h && h(e);
	var t = e.__c;
	t && t.__H && (t.__H.__h.length && k(u.push(t)), t.__H.__.some(function(e) {
		e.u && (e.__H = e.u);
	})), o = a = null;
}, f.__c = function(e, t) {
	t.some(function(e) {
		try {
			e.__h.some(A), e.__h = e.__h.filter(function(e) {
				return !e.__ || j(e);
			});
		} catch (t) {
			e.__h = [function() {
				throw t;
			}];
		}
	}), g && g(e, t);
}, f.unmount = function(e) {
	_ && _(e);
	var t, n, r = e.__c;
	r && r.__H && (r.__H.__.some(function(r) {
		try {
			if (r.__P && r.__c) {
				if (n === void 0) {
					for (n = e.__; n && (!n.__c || !n.__c.__P);) n = n.__;
					n &&= n.__c;
				}
				r.__P = n, k(d.push(r));
			} else A(r);
		} catch (e) {
			t = e;
		}
	}), r.__H = void 0, t && f.__e(t, r.__v));
};
var D = typeof requestAnimationFrame == "function";
function O(e) {
	var t, n = function() {
		clearTimeout(r), D && cancelAnimationFrame(t), setTimeout(e);
	}, r = setTimeout(n, 35);
	D && (t = requestAnimationFrame(n));
}
function k(e) {
	e != 1 && s == f.requestAnimationFrame || ((s = f.requestAnimationFrame) || O)(E);
}
function A(e) {
	var t = a, n = e.__c;
	typeof n == "function" && (e.__c = void 0, n()), a = t;
}
function j(e) {
	var t = a;
	e.__c = e.__(), a = t;
}
function M(e, t) {
	return !e || e.length != t.length || t.some(function(t, n) {
		return !c(t, e[n]);
	});
}
function N(e, t) {
	return typeof t == "function" ? t(e) : t;
}
export { n as a, b as i, C as n, r as o, w as r, t as s, S as t };
