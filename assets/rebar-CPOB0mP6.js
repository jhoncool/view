// \0virtual:house/rebar
var e = (() => {
	let e = 1e-7;
	function t(e, t) {
		let n = "foundation.Фм1." + t, r = e.find((e) => e.id === n);
		if (!r) throw Error("Нет исходного значения " + n);
		return r.value;
	}
	let n = (e, t) => Math.hypot(...e.map((e, n) => e - t[n])), r = (e, t) => {
		let n = !1;
		for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
			let a = t[r], o = t[i];
			a[1] > e[1] != o[1] > e[1] && e[0] < (o[0] - a[0]) * (e[1] - a[1]) / (o[1] - a[1]) + a[0] && (n = !n);
		}
		return n;
	}, i = (e, t, r) => {
		let i = r.map((e, n) => e - t[n]), a = i.reduce((e, t) => e + t * t, 0), o = a ? Math.max(0, Math.min(1, i.reduce((n, r, i) => n + r * (e[i] - t[i]), 0) / a)) : 0;
		return n(e, t.map((e, t) => e + o * i[t]));
	};
	class a {
		polygon;
		lines;
		min;
		max;
		constructor(e) {
			this.polygon = e.slab.render_polygon_mm.map((e) => e.map(Number)), this.lines = this.polygon.map((e, t) => [e, this.polygon[(t + 1) % this.polygon.length]]), this.min = [0, 1].map((e) => Math.min(...this.polygon.map((t) => t[e]))), this.max = [0, 1].map((e) => Math.max(...this.polygon.map((t) => t[e])));
		}
		contains(e) {
			return r(e, this.polygon);
		}
		boundaryDistance(e) {
			return Math.min(...this.lines.map(([t, n]) => i(e, t, n)));
		}
		intervals(t, n, r) {
			let i = 1 - t, a = [this.min[t] - 1, this.max[t] + 1], o = (e) => t === 0 ? [e, n] : [n, e], s = (e, r) => {
				let o = n - e[i], s = r * r - o * o;
				if (s >= 0) {
					let n = Math.sqrt(s);
					a.push(e[t] - n, e[t] + n);
				}
			};
			for (let [e, n] of this.lines) a.push(e[t], n[t]), e[t] === n[t] && a.push(e[t] - r, e[t] + r), s(e, r), s(n, r);
			let c = a.filter(Number.isFinite).sort((e, t) => e - t), l = c.filter((t, n) => !n || t - c[n - 1] > e), u = [];
			for (let t = 1; t < l.length; t++) {
				let n = l[t - 1], i = l[t], a = o((n + i) / 2);
				if (i - n > e && this.contains(a) && this.boundaryDistance(a) >= r - e) {
					let t = u.at(-1);
					t && Math.abs(t[1] - n) < e ? t[1] = i : u.push([n, i]);
				}
			}
			return u;
		}
		segmentFits(t, n, r) {
			let i = [n[0] - t[0], n[1] - t[1]], a = i[0] * i[0] + i[1] * i[1], o = (n) => {
				let a = [t[0] + i[0] * n, t[1] + i[1] * n];
				return this.contains(a) && this.boundaryDistance(a) >= r - e;
			};
			if (!o(0) || !o(1)) return !1;
			if (a < e) return !0;
			let s = [0, 1], c = (t) => {
				t > e && t < .9999999 && Number.isFinite(t) && s.push(t);
			}, l = (e, n) => {
				let r = t[0] - e[0], o = t[1] - e[1], s = 2 * (r * i[0] + o * i[1]), l = r * r + o * o - n * n, u = s * s - 4 * a * l;
				if (u >= 0) {
					let e = Math.sqrt(u);
					c((-s - e) / (2 * a)), c((-s + e) / (2 * a));
				}
			};
			for (let [n, a] of this.lines) {
				let o = a[0] - n[0], s = a[1] - n[1], u = Math.hypot(o, s), d = (-s * i[0] + o * i[1]) / u, f = (-s * (t[0] - n[0]) + o * (t[1] - n[1])) / u;
				if (Math.abs(d) > e) for (let e of [
					-r,
					0,
					r
				]) c((e - f) / d);
				l(n, r), l(a, r);
			}
			s.sort((e, t) => e - t);
			for (let t = 1; t < s.length; t++) if (s[t] - s[t - 1] > e && !o((s[t] + s[t - 1]) / 2)) return !1;
			return !0;
		}
		boundaryAt(t) {
			for (let [r, [i, a]] of this.lines.entries()) {
				let o = n(i, a);
				if (t <= o + e) {
					let e = Math.min(1, t / o), n = a[0] - i[0], s = a[1] - i[1];
					return {
						p: [i[0] + e * n, i[1] + e * s],
						inward: [-s / o, n / o],
						edge: r
					};
				}
				t -= o;
			}
			return this.boundaryAt(0);
		}
		get perimeter() {
			return this.lines.reduce((e, [t, r]) => e + n(t, r), 0);
		}
	}
	function o(t, n, r, i, a, o) {
		let s = [];
		for (let c = 0, l = i; l < t.perimeter - e; c++, l = i + c * r) {
			let e = t.boundaryAt(l), r = e.p.map((t, n) => t + e.inward[n] * a), i = r.map((t, n) => t + e.inward[n] * o);
			s.push({
				s: l,
				at: e,
				p: r,
				innerP: i,
				free: !n(r),
				fits: t.segmentFits(r, i, a)
			});
		}
		return s;
	}
	function s(n, r, i) {
		let s = new a(n), c = n.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)), l = (t) => c.some((n) => t[0] >= n[0] - e && t[0] <= n[2] + e && t[1] >= n[1] - e && t[1] <= n[3] + e), u = (e) => Number(t(r, e)), d = u("edge_link_spacing"), f = u("rebar.7.sketch_long");
		return Array.from({ length: d }, (e, t) => {
			let n = o(s, l, d, t, i.axis_inset_mm, f), r = n.filter((e) => e.fits);
			return {
				phase_mm: t,
				nominal: n.length,
				full_edge: r.length,
				free_edge: r.filter((e) => e.free).length
			};
		});
	}
	function* c(t, n, i, a, o, s, c, l, u) {
		let [d, f] = t.b.map((e, n) => Math.sign(e - t.a[n])), p = [-f, d], m = +(d === 0), h = Math.min(t.a[m], t.b[m]), g = Math.max(t.a[m], t.b[m]);
		for (let d = Math.ceil((h - n) / i); n + d * i < g - e; d++) {
			let f = n + d * i;
			if (f <= h + e) continue;
			let g = [...t.a];
			if (g[m] = f, !s(g) || t.kind === "internal" && !r(g, c)) continue;
			let _ = [-1, 1].map((e) => {
				let n = g.map((n, r) => n + e * p[r] * (t.width / 2 - a)), r = t.kind === "external" ? p : p.map((t) => t * e), i = n.map((e, t) => e + r[t] * o);
				return {
					stem: n,
					foot: i,
					sign: e,
					fits: s(n) && l.segmentFits(i, n, u)
				};
			});
			yield {
				index: d,
				coordinate: f,
				p: g,
				legs: _
			};
		}
	}
	function l(n, r, i, o) {
		let s = new a(n), l = n.plinth.inner_polygon_mm.map((e) => e.map(Number)), u = n.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)), d = (t) => u.some((n) => t[0] >= n[0] - e && t[0] <= n[2] + e && t[1] >= n[1] - e && t[1] <= n[3] + e), f = (e) => Number(t(r, e)), p = f("beam_vertical_spacing"), m = f("beam_side_bar_offset"), h = f("rebar.4.sketch_short"), g = i.z_convention.bottom_mm, _ = f("rebar.4.sketch_long"), v = f("rebar.4.diameter"), y = Math.min(m, i.parameters.axis_inset_mm), b = [], x = Array.from({ length: p }, (e, t) => {
			let n = {
				phase_mm: t,
				external: 0,
				internal: 0
			};
			for (let e of i.beam_runs) for (let { legs: r } of c(e, t, p, m, h, d, l, s, y)) for (let { stem: i, foot: a, sign: s, fits: c } of r) c && (n[e.kind]++, t === o && b.push({
				id: "trial-p4-" + String(b.length + 1).padStart(4, "0"),
				position: 4,
				run_id: e.id,
				run_kind: e.kind,
				side: s,
				diameter_mm: v,
				points_mm: [
					[...a, g],
					[...i, g],
					[...i, g + _]
				]
			}));
			return n;
		}), S = {
			external: f("external_pin_spacing"),
			internal: f("internal_pin_spacing")
		};
		return {
			rows: x,
			trial_phase_mm: o,
			trial: b,
			pin_rows: Array.from({ length: Math.max(...Object.values(S)) }, (e, t) => {
				let n = {
					phase_mm: t,
					external: 0,
					internal: 0
				};
				for (let e of i.beam_runs) {
					let r = S[e.kind];
					for (let { legs: i } of c(e, t % r, r, m, h, d, l, s, y)) i.every((e) => e.fits) && (n[e.kind] += 2);
				}
				return n;
			})
		};
	}
	function u(t, i, s = {}) {
		let l = new Map((i instanceof Map ? [...i.values()] : i).map((e) => [e.id, e])), u = (e) => {
			let t = l.get(e);
			if (!t) throw Error("Нет исходного значения " + e);
			return t;
		}, d = (e) => Number(u(e).value), f = (e) => "foundation.Фм1." + e, p = {
			phase_x_mm: 0,
			phase_y_mm: 0,
			axis_inset_mm: 50,
			chair_phase_x_mm: 400,
			chair_phase_y_mm: 400,
			chair_base_lift_mm: 10,
			beam_station_phase_mm: 100,
			beam_end_inset_mm: 60,
			edge_station_phase_mm: 100,
			edge_scope: "entire_perimeter_hypothesis",
			...s
		};
		for (let e of [
			"phase_x_mm",
			"phase_y_mm",
			"axis_inset_mm",
			"chair_phase_x_mm",
			"chair_phase_y_mm",
			"chair_base_lift_mm",
			"beam_station_phase_mm",
			"beam_end_inset_mm",
			"edge_station_phase_mm"
		]) if (!Number.isFinite(p[e]) || p[e] < 0 || p[e] > 1e3) throw Error("Некорректный параметр арматурной схемы: " + e);
		if (!["entire_perimeter_hypothesis", "free_edge_hypothesis"].includes(p.edge_scope)) throw Error("Неизвестный вариант позиции7");
		let m = new a(t), h = [], g = [], _ = [], v = Array(9).fill(0), y = d(f("lower_mesh_spacing")), b = d(f("bottom_elevation")) * 1e3 + d(f("rebar_cover")), x = d(f("top_elevation")) * 1e3 - d(f("rebar_cover")), S = t.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)), C = (t) => S.some((n) => t[0] >= n[0] - e && t[0] <= n[2] + e && t[1] >= n[1] - e && t[1] <= n[3] + e), w = (e) => e.slice(1).reduce((t, r, i) => t + n(r, e[i]), 0), T = (e, t, n = {}) => {
			if (t.length < 2 || t.some((e) => e.length !== 3 || e.some((e) => !Number.isFinite(e)))) throw Error("Invalid rod coordinates");
			let r = f("rebar." + e), i = [
				r + ".diameter",
				r + ".grade",
				r + ".quantity",
				...l.has(r + ".length") ? [r + ".length"] : []
			];
			h.push({
				id: "p" + e + "-" + String(++v[e]).padStart(4, "0"),
				position: e,
				geometry_rule_id: [
					"",
					"mesh_grid",
					"mesh_grid",
					"chair_stagger",
					"beam_L",
					"pin_span",
					"beam_longitudinal",
					"edge_U",
					"pin_span"
				][e],
				points_mm: t,
				visible_axis_length_mm: w(t),
				diameter_mm: d(r + ".diameter"),
				source_blank_length_mm: l.get(r + ".length")?.value ?? null,
				source_issue_ids: [u(r + ".grade").issue_id].filter((e) => e !== null),
				status: "derived_layout_scenario",
				...n,
				input_fact_ids: [.../* @__PURE__ */ new Set([...i, ...n.input_fact_ids || []])]
			});
		}, E = [
			f("rebar_cover"),
			f("bottom_elevation"),
			f("top_elevation")
		];
		for (let t of [1, 2]) for (let n of [0, 1]) {
			let r = 1 - n, i = r === 0 ? p.phase_x_mm : p.phase_y_mm, a = t === 1 ? b : x, o = t === 1 ? y : d(f("upper_mesh_field_spacing"));
			for (let s = Math.ceil((m.min[r] - i) / o); i + s * o <= m.max[r] + e; s++) {
				let e = i + s * o;
				for (let [r, i] of m.intervals(n, e, p.axis_inset_mm)) {
					let o = (t) => n === 0 ? [
						t,
						e,
						a
					] : [
						e,
						t,
						a
					];
					T(t, [o(r), o(i)], {
						axis: n === 0 ? "X" : "Y",
						grid_index: s,
						fixed_mm: e,
						length_status: "continuous_axis_without_stock_laps_or_bend_allowances",
						input_fact_ids: [
							...E,
							f(t === 1 ? "lower_mesh_spacing" : "upper_mesh_field_spacing"),
							f("rebar." + t + ".diameter"),
							f("rebar." + t + ".quantity")
						],
						parameter_ids: [
							"phase_x_mm",
							"phase_y_mm",
							"axis_inset_mm"
						],
						geometry_input_ids: ["foundation.slab.render_polygon_mm"]
					});
				}
			}
		}
		let D = d(f("chair_spacing")), O = d(f("rebar.3.sketch_top")), k = d(f("rebar.3.sketch_height")), A = d(f("rebar.3.sketch_foot")), j = b + p.chair_base_lift_mm;
		for (let t = Math.ceil((m.min[1] - p.chair_phase_y_mm) / D); p.chair_phase_y_mm + t * D <= m.max[1] + e; t++) {
			let n = p.chair_phase_y_mm + t * D, r = p.chair_phase_x_mm + (t % 2 + 2) % 2 * D / 2;
			for (let i = Math.ceil((m.min[0] - r) / D); r + i * D <= m.max[0] + e; i++) {
				let e = r + i * D;
				if (!m.contains([e, n])) continue;
				let a = [
					[
						e - O / 2,
						n - A,
						j
					],
					[
						e - O / 2,
						n,
						j
					],
					[
						e - O / 2,
						n,
						j + k
					],
					[
						e + O / 2,
						n,
						j + k
					],
					[
						e + O / 2,
						n,
						j
					],
					[
						e + O / 2,
						n + A,
						j
					]
				];
				a.slice(1).some((e, t) => !m.segmentFits(a[t], e, p.axis_inset_mm)) ? g.push({
					position: 3,
					at_mm: [e, n],
					reason: "chair_footprint_does_not_fit_scenario_inset"
				}) : T(3, a, {
					grid_row: t,
					grid_column: i,
					stagger_shift_mm: (t % 2 + 2) % 2 * D / 2,
					grid_origin_x_mm: r,
					axis: "chair_profile",
					length_status: "sharp_profile_950_not_a_bending_schedule",
					input_fact_ids: [
						...E,
						f("chair_spacing"),
						f("rebar.3.sketch_top"),
						f("rebar.3.sketch_height"),
						f("rebar.3.sketch_foot"),
						f("rebar.3.length")
					],
					parameter_ids: [
						"chair_phase_x_mm",
						"chair_phase_y_mm",
						"chair_base_lift_mm",
						"axis_inset_mm"
					],
					vertical_placement_status: "schematic_support_contacts_not_resolved"
				});
			}
		}
		let M = t.plinth.outer_polygon_mm.map((e) => e.map(Number)), N = t.plinth.inner_polygon_mm.map((e) => e.map(Number)), P = M.map((e, t) => e.map((e, n) => (e + N[t][n]) / 2)), F = [], I = [...new Set(t.points.filter((e) => e.id.startsWith("plinth_")).flatMap((e) => e.input_fact_ids))];
		for (let e = 0; e < P.length; e++) F.push({
			id: "outer-" + e,
			a: P[e],
			b: P[(e + 1) % P.length],
			width: d(f("external_beam_width")),
			kind: "external",
			input_fact_ids: [...I, f("external_beam_width")]
		});
		for (let e of t.plinth.additions.filter((e) => e.id.startsWith("internal_"))) {
			let [t, n, r, i] = e.bounds_mm.map(Number), a = i - n > r - t;
			F.push({
				id: e.id,
				a: a ? [(t + r) / 2, n] : [t, (n + i) / 2],
				b: a ? [(t + r) / 2, i] : [r, (n + i) / 2],
				width: d(f("internal_beam_width")),
				kind: "internal",
				input_fact_ids: e.input_fact_ids
			});
		}
		let L = (t, n, r = 0) => {
			let i = Math.abs(t[0] - n[0]) > e ? 0 : 1, a = 1 - i, o = t[a], s = Math.min(t[i], n[i]), c = Math.max(t[i], n[i]), l = [];
			for (let t of S) if (o >= t[a] - e && o <= t[a + 2] + e) {
				let n = Math.max(s, t[i]), r = Math.min(c, t[i + 2]);
				r - n > e && l.push([n, r]);
			}
			l.sort((e, t) => e[0] - t[0]);
			let u = [];
			for (let t of l) {
				let n = u.at(-1);
				n && t[0] <= n[1] + e ? n[1] = Math.max(n[1], t[1]) : u.push([...t]);
			}
			return u.map(([t, n]) => [t + (t > s + e ? r : 0), n - (n < c - e ? r : 0)]).filter(([t, n]) => n - t > e);
		}, R = d(f("beam_top_elevation")) * 1e3 - d(f("beam_top_bar_offset")), z = R - d(f("beam_longitudinal_vertical_distance")), B = d(f("beam_side_bar_offset")), V = d(f("rebar.4.sketch_short")), H = d(f("rebar.4.sketch_long")), U = d(f("beam_vertical_spacing"));
		for (let t of F) {
			let n = t.b.map((e, n) => e - t.a[n]), i = Math.hypot(...n), a = n.map((e) => e / i), o = [-a[1], a[0]], s = Math.abs(a[0]) > .5 ? 0 : 1;
			for (let { index: n, coordinate: r, p: i, legs: a } of c(t, p.beam_station_phase_mm, U, B, V, C, N, m, Math.min(B, p.axis_inset_mm))) {
				let s = [];
				for (let { sign: e, stem: r, foot: i, fits: o } of a) o ? (s.push({
					stem: r,
					foot: i,
					sign: e
				}), T(4, [
					[...i, b],
					[...r, b],
					[...r, b + H]
				], {
					run_id: t.id,
					run_kind: t.kind,
					station_index: n,
					side: e,
					foot_direction: t.kind === "external" ? "towards_plate_field" : "away_from_band_axis",
					length_status: "sharp_L_profile_not_bend_allowance",
					input_fact_ids: [
						...E,
						...t.input_fact_ids,
						f("beam_vertical_spacing"),
						f("beam_side_bar_offset"),
						f("rebar.4.sketch_short"),
						f("rebar.4.sketch_long"),
						f("rebar.4.length"),
						f("rebar.4.foot_direction_" + t.kind)
					],
					parameter_ids: ["beam_station_phase_mm", "axis_inset_mm"],
					vertical_placement_status: "schematic_net_contact_not_resolved"
				})) : g.push({
					position: 4,
					run_id: t.id,
					at_mm: r,
					reason: "L_profile_needs_corner_or_end_detail"
				});
				let c = d(f(t.kind + "_pin_spacing")), l = p.beam_station_phase_mm;
				if (Math.abs((r - l) / c - Math.round((r - l) / c)) < e && s.length === 2) {
					let e = t.kind === "external" ? 5 : 8, r = d(f("rebar." + e + ".sketch_span"));
					for (let a of [R, z]) T(e, [-1, 1].map((e) => [
						i[0] + e * o[0] * r / 2,
						i[1] + e * o[1] * r / 2,
						a
					]), {
						run_id: t.id,
						run_kind: t.kind,
						station_index: n,
						height_level: a === R ? "upper" : "lower",
						length_status: "visible_span_only_hooks_not_modelled",
						input_fact_ids: [
							f("beam_top_elevation"),
							f("beam_top_bar_offset"),
							f("beam_longitudinal_vertical_distance"),
							...t.input_fact_ids,
							f(t.kind + "_pin_spacing"),
							f("rebar." + e + ".sketch_span"),
							f("rebar." + e + ".length")
						],
						parameter_ids: ["beam_station_phase_mm"]
					});
				}
			}
			for (let n of [-1, 1]) for (let i of [R, z]) {
				let a = t.a.map((e, r) => e + n * o[r] * (t.width / 2 - B)), c = t.b.map((e, r) => e + n * o[r] * (t.width / 2 - B));
				for (let [o, l] of L(a, c, p.beam_end_inset_mm)) {
					let c = (e) => {
						let t = [...a];
						return t[s] = e, t;
					}, u = [[o, l]];
					if (t.kind === "internal") {
						let e = [
							o,
							l,
							...N.map((e) => e[s]).filter((e) => e > o && e < l)
						].sort((e, t) => e - t);
						u.length = 0;
						for (let t = 1; t < e.length; t++) r(c((e[t - 1] + e[t]) / 2), N) && u.push([e[t - 1], e[t]]);
					}
					for (let [r, a] of u) a - r > e && T(6, [[...c(r), i], [...c(a), i]], {
						run_id: t.id,
						run_kind: t.kind,
						side: n,
						height_level: i === R ? "upper" : "lower",
						length_status: "longitudinal_trace_no_laps_anchors_or_corner_bending",
						input_fact_ids: [
							...t.input_fact_ids,
							f("beam_longitudinal_count"),
							f("beam_side_bar_offset"),
							f("beam_top_bar_offset"),
							f("beam_longitudinal_vertical_distance"),
							f("beam_top_elevation")
						],
						parameter_ids: ["beam_end_inset_mm"]
					});
				}
			}
		}
		let W = d(f("edge_link_spacing")), G = d(f("rebar.7.sketch_long")), K = d(f("rebar.7.sketch_height"));
		for (let { s: e, at: t, p: n, innerP: r, free: i, fits: a } of o(m, C, W, p.edge_station_phase_mm, p.axis_inset_mm, G)) (p.edge_scope !== "free_edge_hypothesis" || i) && (a ? T(7, [
			[...r, b],
			[...n, b],
			[...n, b + K],
			[...r, b + K]
		], {
			station_mm: e,
			boundary_edge: t.edge,
			inward_normal: t.inward,
			scope_hypothesis: p.edge_scope,
			length_status: "sharp_U_profile_not_bend_allowance",
			input_fact_ids: [
				...E,
				f("edge_link_spacing"),
				f("rebar.7.sketch_long"),
				f("rebar.7.sketch_height"),
				f("rebar.7.length")
			],
			parameter_ids: [
				"edge_station_phase_mm",
				"edge_scope",
				"axis_inset_mm"
			]
		}) : g.push({
			position: 7,
			at_mm: n,
			reason: "U_profile_at_corner_needs_working_detail"
		}));
		for (let e = 1; e <= 8; e++) {
			let t = h.filter((t) => t.position === e), n = f("rebar." + e);
			_.push({
				position: e,
				count: t.length,
				visible_axis_length_m: t.reduce((e, t) => e + t.visible_axis_length_mm / 1e3, 0),
				source_quantity: d(n + ".quantity"),
				source_quantity_unit: u(n + ".quantity").unit,
				source_blank_length_mm: l.get(n + ".length")?.value ?? null,
				source_mass_kg_per_unit: d(n + ".unit_mass"),
				source_grade: u(n + ".grade").value,
				source_issue_ids: [u(n + ".grade").issue_id].filter((e) => e !== null),
				input_fact_ids: [
					n + ".quantity",
					n + ".grade",
					n + ".diameter",
					n + ".unit_mass",
					...l.has(n + ".length") ? [n + ".length"] : []
				],
				comparison_status: [5, 8].includes(e) ? "count_only_hooks_not_modelled" : "scenario_only_no_procurement_override"
			});
		}
		return {
			status: "global_reinforcement_diagram_with_unresolved_routing",
			accepted_for_construction: !1,
			cut_list_available: !1,
			parameters: p,
			coordinate_rules: {
				mesh_grid: {
					formula: "fixed = phase[cross] + grid_index * step; Zbottom = 1000 * bottom_elevation + rebar_cover; Ztop = 1000 * top_elevation - rebar_cover. Variable endpoints delimit inside(plate) AND distance(analytic_boundary) >= axis_inset. Offset segments and endpoint circles are solved in binary64.",
					input_geometry_ids: ["foundation.slab.render_polygon_mm"],
					status: "derived_scenario_axis_convention_not_physical_cover"
				},
				chair_stagger: {
					formula: "Y = chair_phase_y + row * 800; X = chair_phase_x + parity(row) * 400 + column * 800. Zfoot = Zbottom + chair_base_lift. Profile vertices use top130 / height160 / foot250; centre-line sum = 2*250 + 2*160 + 130 = 950.",
					input_geometry_ids: ["foundation.slab.render_polygon_mm"],
					status: "source_profile_conditional_phase_and_vertical_contacts"
				},
				beam_L: {
					formula: "C lies on the band centre line; N is its left unit normal; stem = C + side*N*(width/2 - 60). External foot = stem + N*200; internal foot = stem + side*N*200. Zstem_base = Zbottom; Zhead = Zbottom + 590. Centre-line sum590+200=790; bend radius is not assigned.",
					input_geometry_ids: [
						"foundation.plinth.outer_polygon_mm",
						"foundation.plinth.inner_polygon_mm",
						"foundation.plinth.additions",
						"foundation.plinth.disjoint_rectangles_mm"
					],
					status: "source_section_direction_interpretation_conditional_stations"
				},
				pin_span: {
					formula: "Gauge endpoints = C +/- N*span/2, span530 externally or330 internally. Reference Z levels match the longitudinal bar centres. Stations repeat400. This is the transverse sketch dimension between the extreme points of the bends; blanks680/480 include the returns.",
					input_geometry_ids: ["foundation.plinth.disjoint_rectangles_mm"],
					status: "partial_visible_profile_hooks_unknown"
				},
				beam_longitudinal: {
					formula: "Trace = band centre line + side*N*(width/2 - 60), at the two source Z levels. Intersect with concrete interval union and trim gap endings by beam_end_inset. Internal portions already in the outer ring are omitted. Stock lengths, laps, anchors and corner radii are not assigned.",
					input_geometry_ids: [
						"foundation.plinth.outer_polygon_mm",
						"foundation.plinth.inner_polygon_mm",
						"foundation.plinth.additions",
						"foundation.plinth.disjoint_rectangles_mm"
					],
					status: "continuous_trace_not_stock_bar_cutting"
				},
				edge_U: {
					formula: "s = edge_station_phase + index*200 on the analytic plate boundary; P = boundary(s) + inward(s)*axis_inset; Q = P + inward(s)*400. U vertices = Q/Zbottom, P/Zbottom, P/(Zbottom+220), Q/(Zbottom+220). Scope is a hypothesis. Sum400+220+400=1020; no bending allowance.",
					input_geometry_ids: ["foundation.slab.render_polygon_mm", "foundation.plinth.disjoint_rectangles_mm"],
					status: "conditional_edge_scope_and_stations"
				}
			},
			parameter_status: "phases_and_axis_offsets_are_scenario_choices_not_printed_bindings",
			z_convention: {
				bottom_mm: b,
				top_mm: x,
				chair_foot_mm: j,
				note: "Схема осевых линий.50 мм применены к линии; два направления одной сетки не разнесены на физические диаметры. Контакты с фиксаторами не назначены рабочими узлами."
			},
			families: _,
			rods: h,
			omissions: g,
			beam_runs: F,
			analytic_plate_perimeter_mm: m.perimeter,
			issue_ids: [
				"I002",
				"I012",
				"I013",
				"I015",
				"I017",
				"I018"
			],
			limitations: [
				"Общий шаг поля 200 подтверждён. Область и направление локального верхнего шага 150 требуют решения I015; этот сценарий не распространяет 150 на всю сетку.",
				"Фазы сеток, фиксаторов и поперечных деталей — параметры сценария, не подписанные привязки.",
				"Линии сеток не разнесены по диаметрам; высоты и контакты здесь схемные. Защитный слой 50 хранится отдельно как подпись проекта.",
				"Продольные трассы показаны без раскроя на мерные стержни, реальных мест нахлёстов, анкеров и радиусов углов.",
				"В базовой схеме поз. 5 и 8 показаны линиями поперечного габарита 530 и 330 мм.",
				"Позиция 7 по всему периметру — явно выбранная гипотеза. Можно переключить на свободный край; ни один вариант не принят для строительства.",
				"Пропущенные у углов/окончаний детали перечислены отдельно. Количества сцены не заменяют ведомость КЖ-4."
			]
		};
	}
	return {
		build: u,
		edgeLinkPhaseAudit: s,
		beamLPhaseAudit: l,
		PlateDomain: a,
		segmentDistance: i
	};
})();
typeof module < "u" && (module.exports = e);
export { e as RebarLayout };
