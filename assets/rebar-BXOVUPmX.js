// \0virtual:house/rebar
var e = (() => {
	let e = 1e-7, t = (e, t) => Math.hypot(...e.map((e, n) => e - t[n])), n = (e, t) => {
		let n = !1;
		for (let r = 0, i = t.length - 1; r < t.length; i = r++) {
			let a = t[r], o = t[i];
			a[1] > e[1] != o[1] > e[1] && e[0] < (o[0] - a[0]) * (e[1] - a[1]) / (o[1] - a[1]) + a[0] && (n = !n);
		}
		return n;
	}, r = (e, n, r) => {
		let i = r.map((e, t) => e - n[t]), a = i.reduce((e, t) => e + t * t, 0), o = a ? Math.max(0, Math.min(1, i.reduce((t, r, i) => t + r * (e[i] - n[i]), 0) / a)) : 0;
		return t(e, n.map((e, t) => e + o * i[t]));
	};
	class i {
		constructor(e) {
			this.polygon = e.slab.render_polygon_mm.map((e) => e.map(Number)), this.lines = this.polygon.map((e, t) => [e, this.polygon[(t + 1) % this.polygon.length]]), this.min = [0, 1].map((e) => Math.min(...this.polygon.map((t) => t[e]))), this.max = [0, 1].map((e) => Math.max(...this.polygon.map((t) => t[e])));
		}
		contains(e) {
			return n(e, this.polygon);
		}
		boundaryDistance(e) {
			return Math.min(...this.lines.map(([t, n]) => r(e, t, n)));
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
		boundaryAt(n) {
			for (let [r, [i, a]] of this.lines.entries()) {
				let o = t(i, a);
				if (n <= o + e) {
					let e = Math.min(1, n / o), t = a[0] - i[0], s = a[1] - i[1];
					return {
						p: [i[0] + e * t, i[1] + e * s],
						inward: [-s / o, t / o],
						edge: r
					};
				}
				n -= o;
			}
			return this.boundaryAt(0);
		}
		get perimeter() {
			return this.lines.reduce((e, [n, r]) => e + t(n, r), 0);
		}
	}
	function a(t, n, r, i, a, o) {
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
	function o(t, n, r) {
		let o = new i(t), s = t.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)), c = (t) => s.some((n) => t[0] >= n[0] - e && t[0] <= n[2] + e && t[1] >= n[1] - e && t[1] <= n[3] + e), l = (e) => Number(n.find((t) => t.id === "foundation.Фм1." + e).value), u = l("edge_link_spacing"), d = l("rebar.7.sketch_long");
		return Array.from({ length: u }, (e, t) => {
			let n = a(o, c, u, t, r.axis_inset_mm, d), i = n.filter((e) => e.fits);
			return {
				phase_mm: t,
				nominal: n.length,
				full_edge: i.length,
				free_edge: i.filter((e) => e.free).length
			};
		});
	}
	function* s(t, r, i, a, o, s, c, l, u) {
		let [d, f] = t.b.map((e, n) => Math.sign(e - t.a[n])), p = [-f, d], m = +(d === 0), h = Math.min(t.a[m], t.b[m]), g = Math.max(t.a[m], t.b[m]);
		for (let d = Math.ceil((h - r) / i); r + d * i < g - e; d++) {
			let f = r + d * i;
			if (f <= h + e) continue;
			let g = [...t.a];
			if (g[m] = f, !s(g) || t.kind === "internal" && !n(g, c)) continue;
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
	function c(t, n, r, a) {
		let o = new i(t), c = t.plinth.inner_polygon_mm.map((e) => e.map(Number)), l = t.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)), u = (t) => l.some((n) => t[0] >= n[0] - e && t[0] <= n[2] + e && t[1] >= n[1] - e && t[1] <= n[3] + e), d = (e) => Number(n.find((t) => t.id === "foundation.Фм1." + e).value), f = d("beam_vertical_spacing"), p = d("beam_side_bar_offset"), m = d("rebar.4.sketch_short"), h = r.z_convention.bottom_mm, g = d("rebar.4.sketch_long"), _ = d("rebar.4.diameter"), v = Math.min(p, r.parameters.axis_inset_mm), y = [], b = Array.from({ length: f }, (e, t) => {
			let n = {
				phase_mm: t,
				external: 0,
				internal: 0
			};
			for (let e of r.beam_runs) for (let { legs: r } of s(e, t, f, p, m, u, c, o, v)) for (let { stem: i, foot: o, sign: s, fits: c } of r) c && (n[e.kind]++, t === a && y.push({
				id: "trial-p4-" + String(y.length + 1).padStart(4, "0"),
				position: 4,
				run_id: e.id,
				run_kind: e.kind,
				side: s,
				diameter_mm: _,
				points_mm: [
					[...o, h],
					[...i, h],
					[...i, h + g]
				]
			}));
			return n;
		}), x = {
			external: d("external_pin_spacing"),
			internal: d("internal_pin_spacing")
		};
		return {
			rows: b,
			trial_phase_mm: a,
			trial: y,
			pin_rows: Array.from({ length: Math.max(...Object.values(x)) }, (e, t) => {
				let n = {
					phase_mm: t,
					external: 0,
					internal: 0
				};
				for (let e of r.beam_runs) {
					let r = x[e.kind];
					for (let { legs: i } of s(e, t % r, r, p, m, u, c, o, v)) i.every((e) => e.fits) && (n[e.kind] += 2);
				}
				return n;
			})
		};
	}
	function l(r, o, c = {}) {
		let l = new Map((o instanceof Map ? [...o.values()] : o).map((e) => [e.id, e])), u = (e) => Number(l.get(e).value), d = (e) => "foundation.Фм1." + e, f = {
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
			...c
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
		]) if (!Number.isFinite(f[e]) || f[e] < 0 || f[e] > 1e3) throw Error("Некорректный параметр арматурной схемы: " + e);
		if (!["entire_perimeter_hypothesis", "free_edge_hypothesis"].includes(f.edge_scope)) throw Error("Неизвестный вариант позиции7");
		let p = new i(r), m = [], h = [], g = [], _ = Array(9).fill(0), v = u(d("lower_mesh_spacing")), y = u(d("bottom_elevation")) * 1e3 + u(d("rebar_cover")), b = u(d("top_elevation")) * 1e3 - u(d("rebar_cover")), x = r.plinth.disjoint_rectangles_mm.map((e) => e.map(Number)), S = (t) => x.some((n) => t[0] >= n[0] - e && t[0] <= n[2] + e && t[1] >= n[1] - e && t[1] <= n[3] + e), C = (e) => e.slice(1).reduce((n, r, i) => n + t(r, e[i]), 0), w = (e, t, n = {}) => {
			if (t.length < 2 || t.some((e) => e.length !== 3 || e.some((e) => !Number.isFinite(e)))) throw Error("Invalid rod coordinates");
			let r = d("rebar." + e), i = [
				r + ".diameter",
				r + ".grade",
				r + ".quantity",
				...l.has(r + ".length") ? [r + ".length"] : []
			];
			m.push({
				id: "p" + e + "-" + String(++_[e]).padStart(4, "0"),
				position: e,
				geometry_rule_id: {
					1: "mesh_grid",
					2: "mesh_grid",
					3: "chair_stagger",
					4: "beam_L",
					5: "pin_span",
					6: "beam_longitudinal",
					7: "edge_U",
					8: "pin_span"
				}[e],
				points_mm: t,
				visible_axis_length_mm: C(t),
				diameter_mm: u(r + ".diameter"),
				source_blank_length_mm: l.get(r + ".length")?.value ?? null,
				source_issue_ids: [l.get(r + ".grade").issue_id].filter(Boolean),
				status: "derived_layout_scenario",
				...n,
				input_fact_ids: [.../* @__PURE__ */ new Set([...i, ...n.input_fact_ids || []])]
			});
		}, T = [
			d("rebar_cover"),
			d("bottom_elevation"),
			d("top_elevation")
		];
		for (let t of [1, 2]) for (let n of [0, 1]) {
			let r = 1 - n, i = r === 0 ? f.phase_x_mm : f.phase_y_mm, a = t === 1 ? y : b, o = t === 1 ? v : u(d("upper_mesh_field_spacing"));
			for (let s = Math.ceil((p.min[r] - i) / o); i + s * o <= p.max[r] + e; s++) {
				let e = i + s * o;
				for (let [r, i] of p.intervals(n, e, f.axis_inset_mm)) {
					let o = (t) => n === 0 ? [
						t,
						e,
						a
					] : [
						e,
						t,
						a
					];
					w(t, [o(r), o(i)], {
						axis: n === 0 ? "X" : "Y",
						grid_index: s,
						fixed_mm: e,
						length_status: "continuous_axis_without_stock_laps_or_bend_allowances",
						input_fact_ids: [
							...T,
							d(t === 1 ? "lower_mesh_spacing" : "upper_mesh_field_spacing"),
							d("rebar." + t + ".diameter"),
							d("rebar." + t + ".quantity")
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
		let E = u(d("chair_spacing")), D = u(d("rebar.3.sketch_top")), O = u(d("rebar.3.sketch_height")), k = u(d("rebar.3.sketch_foot")), A = y + f.chair_base_lift_mm;
		for (let t = Math.ceil((p.min[1] - f.chair_phase_y_mm) / E); f.chair_phase_y_mm + t * E <= p.max[1] + e; t++) {
			let n = f.chair_phase_y_mm + t * E, r = f.chair_phase_x_mm + (t % 2 + 2) % 2 * E / 2;
			for (let i = Math.ceil((p.min[0] - r) / E); r + i * E <= p.max[0] + e; i++) {
				let e = r + i * E;
				if (!p.contains([e, n])) continue;
				let a = [
					[
						e - D / 2,
						n - k,
						A
					],
					[
						e - D / 2,
						n,
						A
					],
					[
						e - D / 2,
						n,
						A + O
					],
					[
						e + D / 2,
						n,
						A + O
					],
					[
						e + D / 2,
						n,
						A
					],
					[
						e + D / 2,
						n + k,
						A
					]
				];
				a.slice(1).some((e, t) => !p.segmentFits(a[t], e, f.axis_inset_mm)) ? h.push({
					position: 3,
					at_mm: [e, n],
					reason: "chair_footprint_does_not_fit_scenario_inset"
				}) : w(3, a, {
					grid_row: t,
					grid_column: i,
					stagger_shift_mm: (t % 2 + 2) % 2 * E / 2,
					grid_origin_x_mm: r,
					axis: "chair_profile",
					length_status: "sharp_profile_950_not_a_bending_schedule",
					input_fact_ids: [
						...T,
						d("chair_spacing"),
						d("rebar.3.sketch_top"),
						d("rebar.3.sketch_height"),
						d("rebar.3.sketch_foot"),
						d("rebar.3.length")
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
		let j = r.plinth.outer_polygon_mm.map((e) => e.map(Number)), M = r.plinth.inner_polygon_mm.map((e) => e.map(Number)), N = j.map((e, t) => e.map((e, n) => (e + M[t][n]) / 2)), P = [], F = [...new Set(r.points.filter((e) => e.id.startsWith("plinth_")).flatMap((e) => e.input_fact_ids))];
		for (let e = 0; e < N.length; e++) P.push({
			id: "outer-" + e,
			a: N[e],
			b: N[(e + 1) % N.length],
			width: u(d("external_beam_width")),
			kind: "external",
			input_fact_ids: [...F, d("external_beam_width")]
		});
		for (let e of r.plinth.additions.filter((e) => e.id.startsWith("internal_"))) {
			let [t, n, r, i] = e.bounds_mm.map(Number), a = i - n > r - t;
			P.push({
				id: e.id,
				a: a ? [(t + r) / 2, n] : [t, (n + i) / 2],
				b: a ? [(t + r) / 2, i] : [r, (n + i) / 2],
				width: u(d("internal_beam_width")),
				kind: "internal",
				input_fact_ids: e.input_fact_ids
			});
		}
		let I = (t, n, r = 0) => {
			let i = Math.abs(t[0] - n[0]) > e ? 0 : 1, a = 1 - i, o = t[a], s = Math.min(t[i], n[i]), c = Math.max(t[i], n[i]), l = [];
			for (let t of x) if (o >= t[a] - e && o <= t[a + 2] + e) {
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
		}, L = u(d("beam_top_elevation")) * 1e3 - u(d("beam_top_bar_offset")), R = L - u(d("beam_longitudinal_vertical_distance")), z = u(d("beam_side_bar_offset")), B = u(d("rebar.4.sketch_short")), V = u(d("rebar.4.sketch_long")), H = u(d("beam_vertical_spacing"));
		for (let t of P) {
			let r = t.b.map((e, n) => e - t.a[n]), i = Math.hypot(...r), a = r.map((e) => e / i), o = [-a[1], a[0]], c = Math.abs(a[0]) > .5 ? 0 : 1;
			for (let { index: n, coordinate: r, p: i, legs: a } of s(t, f.beam_station_phase_mm, H, z, B, S, M, p, Math.min(z, f.axis_inset_mm))) {
				let s = [];
				for (let { sign: e, stem: r, foot: i, fits: o } of a) o ? (s.push({
					stem: r,
					foot: i,
					sign: e
				}), w(4, [
					[...i, y],
					[...r, y],
					[...r, y + V]
				], {
					run_id: t.id,
					run_kind: t.kind,
					station_index: n,
					side: e,
					foot_direction: t.kind === "external" ? "towards_plate_field" : "away_from_band_axis",
					length_status: "sharp_L_profile_not_bend_allowance",
					input_fact_ids: [
						...T,
						...t.input_fact_ids,
						d("beam_vertical_spacing"),
						d("beam_side_bar_offset"),
						d("rebar.4.sketch_short"),
						d("rebar.4.sketch_long"),
						d("rebar.4.length"),
						d("rebar.4.foot_direction_" + t.kind)
					],
					parameter_ids: ["beam_station_phase_mm", "axis_inset_mm"],
					vertical_placement_status: "schematic_net_contact_not_resolved"
				})) : h.push({
					position: 4,
					run_id: t.id,
					at_mm: r,
					reason: "L_profile_needs_corner_or_end_detail"
				});
				let c = u(d(t.kind + "_pin_spacing")), l = f.beam_station_phase_mm;
				if (Math.abs((r - l) / c - Math.round((r - l) / c)) < e && s.length === 2) {
					let e = t.kind === "external" ? 5 : 8, r = u(d("rebar." + e + ".sketch_span"));
					for (let a of [L, R]) w(e, [-1, 1].map((e) => [
						i[0] + e * o[0] * r / 2,
						i[1] + e * o[1] * r / 2,
						a
					]), {
						run_id: t.id,
						run_kind: t.kind,
						station_index: n,
						height_level: a === L ? "upper" : "lower",
						length_status: "visible_span_only_hooks_not_modelled",
						input_fact_ids: [
							d("beam_top_elevation"),
							d("beam_top_bar_offset"),
							d("beam_longitudinal_vertical_distance"),
							...t.input_fact_ids,
							d(t.kind + "_pin_spacing"),
							d("rebar." + e + ".sketch_span"),
							d("rebar." + e + ".length")
						],
						parameter_ids: ["beam_station_phase_mm"]
					});
				}
			}
			for (let r of [-1, 1]) for (let i of [L, R]) {
				let a = t.a.map((e, n) => e + r * o[n] * (t.width / 2 - z)), s = t.b.map((e, n) => e + r * o[n] * (t.width / 2 - z));
				for (let [o, l] of I(a, s, f.beam_end_inset_mm)) {
					let s = (e) => {
						let t = [...a];
						return t[c] = e, t;
					}, u = [[o, l]];
					if (t.kind === "internal") {
						let e = [
							o,
							l,
							...M.map((e) => e[c]).filter((e) => e > o && e < l)
						].sort((e, t) => e - t);
						u.length = 0;
						for (let t = 1; t < e.length; t++) n(s((e[t - 1] + e[t]) / 2), M) && u.push([e[t - 1], e[t]]);
					}
					for (let [n, a] of u) a - n > e && w(6, [[...s(n), i], [...s(a), i]], {
						run_id: t.id,
						run_kind: t.kind,
						side: r,
						height_level: i === L ? "upper" : "lower",
						length_status: "longitudinal_trace_no_laps_anchors_or_corner_bending",
						input_fact_ids: [
							...t.input_fact_ids,
							d("beam_longitudinal_count"),
							d("beam_side_bar_offset"),
							d("beam_top_bar_offset"),
							d("beam_longitudinal_vertical_distance"),
							d("beam_top_elevation")
						],
						parameter_ids: ["beam_end_inset_mm"]
					});
				}
			}
		}
		let U = u(d("edge_link_spacing")), W = u(d("rebar.7.sketch_long")), G = u(d("rebar.7.sketch_height"));
		for (let { s: e, at: t, p: n, innerP: r, free: i, fits: o } of a(p, S, U, f.edge_station_phase_mm, f.axis_inset_mm, W)) (f.edge_scope !== "free_edge_hypothesis" || i) && (o ? w(7, [
			[...r, y],
			[...n, y],
			[...n, y + G],
			[...r, y + G]
		], {
			station_mm: e,
			boundary_edge: t.edge,
			inward_normal: t.inward,
			scope_hypothesis: f.edge_scope,
			length_status: "sharp_U_profile_not_bend_allowance",
			input_fact_ids: [
				...T,
				d("edge_link_spacing"),
				d("rebar.7.sketch_long"),
				d("rebar.7.sketch_height"),
				d("rebar.7.length")
			],
			parameter_ids: [
				"edge_station_phase_mm",
				"edge_scope",
				"axis_inset_mm"
			]
		}) : h.push({
			position: 7,
			at_mm: n,
			reason: "U_profile_at_corner_needs_working_detail"
		}));
		for (let e = 1; e <= 8; e++) {
			let t = m.filter((t) => t.position === e), n = d("rebar." + e);
			g.push({
				position: e,
				count: t.length,
				visible_axis_length_m: t.reduce((e, t) => e + t.visible_axis_length_mm / 1e3, 0),
				source_quantity: u(n + ".quantity"),
				source_quantity_unit: l.get(n + ".quantity").unit,
				source_blank_length_mm: l.get(n + ".length")?.value ?? null,
				source_mass_kg_per_unit: u(n + ".unit_mass"),
				source_grade: l.get(n + ".grade").value,
				source_issue_ids: [l.get(n + ".grade").issue_id].filter(Boolean),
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
			parameters: f,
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
				bottom_mm: y,
				top_mm: b,
				chair_foot_mm: A,
				note: "Схема осевых линий.50 мм применены к линии; два направления одной сетки не разнесены на физические диаметры. Контакты с фиксаторами не назначены рабочими узлами."
			},
			families: g,
			rods: m,
			omissions: h,
			beam_runs: P,
			analytic_plate_perimeter_mm: p.perimeter,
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
		build: l,
		edgeLinkPhaseAudit: o,
		beamLPhaseAudit: c,
		PlateDomain: i,
		segmentDistance: r
	};
})();
typeof module < "u" && (module.exports = e);
export { e as RebarLayout };
