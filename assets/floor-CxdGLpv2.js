// \0virtual:house/floor
var e = (() => {
	let e = (e) => Math.round(e * 1e3) / 1e3, t = (e) => e.map(Number), n = (e) => e.every(Number.isFinite) && e[2] > e[0] + 1e-4 && e[3] > e[1] + 1e-4;
	function r(e, t) {
		let r = Math.max(e[0], t[0]), i = Math.max(e[1], t[1]), a = Math.min(e[2], t[2]), o = Math.min(e[3], t[3]);
		return a <= r || o <= i ? [e] : [
			[
				e[0],
				e[1],
				r,
				e[3]
			],
			[
				a,
				e[1],
				e[2],
				e[3]
			],
			[
				r,
				e[1],
				a,
				i
			],
			[
				r,
				o,
				a,
				e[3]
			]
		].filter(n);
	}
	function i(e, t) {
		let n = Math.max(e[0], t[0]), r = Math.max(e[1], t[1]), i = Math.max(e[2], t[2]), a = Math.min(e[3], t[3]), o = Math.min(e[4], t[4]), s = Math.min(e[5], t[5]);
		return a <= n || o <= r || s <= i ? [e] : [
			[
				e[0],
				e[1],
				e[2],
				n,
				e[4],
				e[5]
			],
			[
				a,
				e[1],
				e[2],
				e[3],
				e[4],
				e[5]
			],
			[
				n,
				e[1],
				e[2],
				a,
				r,
				e[5]
			],
			[
				n,
				o,
				e[2],
				a,
				e[4],
				e[5]
			],
			[
				n,
				r,
				e[2],
				a,
				o,
				i
			],
			[
				n,
				r,
				s,
				a,
				o,
				e[5]
			]
		].filter((e) => e[3] > e[0] + 1e-4 && e[4] > e[1] + 1e-4 && e[5] > e[2] + 1e-4);
	}
	function a(e, n = 1) {
		let i = [...e.walls].sort((e, r) => {
			let i = t(e.bounds_mm), a = t(r.bounds_mm), o = i[e.axis === 0 ? 3 : 2] - i[+(e.axis === 0)], s = a[r.axis === 0 ? 3 : 2] - a[+(r.axis === 0)];
			return Number(e.material === "frame") - Number(r.material === "frame") || s - o || (e.axis === (n % 2 ? 0 : 1) ? -1 : 1) - (r.axis === (n % 2 ? 0 : 1) ? -1 : 1) || e.id.localeCompare(r.id);
		}), a = [], o = [];
		for (let n of i) {
			let i = [t(n.bounds_mm)];
			for (let e of a) i = i.flatMap((t) => r(t, e));
			a.push(t(n.bounds_mm));
			for (let n of e.brick_envelopes) i = i.flatMap((e) => r(e, t(n.bounds_mm)));
			for (let e of i) o.push({
				wall: n,
				rect: e
			});
		}
		return o;
	}
	let o = (e) => (e[3] - e[0]) * (e[4] - e[1]) * (e[5] - e[2]) / 1e9, s = (e, t, n, r) => [
		[e, t],
		[n, t],
		[n, r],
		[e, r]
	];
	function c(e, n, r) {
		let i = n / r, a = e.flights.map((e) => {
			let r = e.geometry_rule, a = +r.origin_x_mm, o = a + r.direction_x * Number(e.plan_run_mm), c = i / r.direction_x, l = +r.base_mm - n - c * a - Number(r.normal_thickness_mm) * Math.sqrt(1 + i * i), [u, d] = t(e.y_bounds_mm);
			return {
				foot: s(Math.min(a, o), u, Math.max(a, o), d),
				plane: [
					c,
					0,
					l
				]
			};
		});
		for (let n of e.landing.disjoint_boxes_mm ?? [e.landing.bounds_mm]) {
			let [e, r, i, o, c] = t(n);
			a.push({
				foot: s(e, r, o, c),
				plane: [
					0,
					0,
					i
				]
			});
		}
		return a;
	}
	function l(e, t) {
		if (t !== "boiler") return e;
		let [n, r] = e, i = Math.min(n.foot[0][0], r.foot[0][0]), a = s(i, n.foot[2][1], r.foot[1][0], r.foot[0][1]);
		return [...e, {
			foot: a,
			plane: r.plane
		}];
	}
	function u(e, t, n) {
		let r = window.HouseShapes, [i, a, o, c, u, d] = e, f = [{
			polygon_mm: s(i, a, c, u),
			bottom_plane: [
				0,
				0,
				o
			],
			top_plane: [
				0,
				0,
				d
			]
		}];
		if (t === "wc2-frame") return f[0].top_plane = n[1].plane, f;
		let m = l(n, t);
		for (let { foot: e, plane: t } of m) {
			let n = [];
			for (let i of f) {
				for (let t of r.subtract(i.polygon_mm, e)) n.push({
					...i,
					polygon_mm: t
				});
				let a = p(i.polygon_mm, e), s = t.map((e, t) => e - i.top_plane[t]), c = s.every((e) => e === 0) ? [[a, i.top_plane]] : [[r.clip(a, s), i.top_plane], [r.clip(a, s.map((e) => -e)), t]];
				for (let [e, t] of c) {
					let a = r.clip(e, t.map((e, t) => e - i.bottom_plane[t]));
					a.length >= 3 && r.area(a) > 1e-5 && a.some((e) => r.z(t, e) > o + 1e-5) && n.push({
						...i,
						polygon_mm: a,
						top_plane: t
					});
				}
			}
			f = n;
		}
		return f;
	}
	function d(e) {
		let t = window.HouseShapes, n = e.polygon_mm, r = 0;
		for (let i = 1; i < n.length - 1; i++) {
			let a = [
				n[0],
				n[i],
				n[i + 1]
			], o = a.reduce((n, r) => n + t.z(e.top_plane, r) - t.z(e.bottom_plane, r), 0) / 3;
			r += t.area(a) * o / 1e9;
		}
		return r;
	}
	function f(e, t, n) {
		return t !== "bearing3" && t !== "boiler" ? o(e) : u(e, t, n).reduce((e, t) => e + d(t), 0);
	}
	function p(e, t) {
		let n = window.HouseShapes;
		for (let r = 0; r < t.length && e.length; r++) {
			let [i, a] = t[r], o = t[(r + 1) % t.length], s = o[0] - i, c = o[1] - a;
			(s || c) && (e = n.clip(e, [
				-c,
				s,
				c * i - s * a
			]));
		}
		return e;
	}
	function m(e, t, n) {
		let r = e.bounds_mm;
		if (e.wall_id !== "bearing3" && e.wall_id !== "boiler") return [s(r[0], r[1], r[3], r[4])];
		let i = window.HouseShapes;
		return u(r, e.wall_id, n).map((e) => i.clip(e.polygon_mm, [...e.top_plane.slice(0, 2), e.top_plane[2] - t])).filter((e) => e.length >= 3 && i.area(e) > 1e-5);
	}
	function h(e, n, r, i = []) {
		let a = window.HouseShapes, c = n.parameters, l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = [], h = i.map(t), g = {
			net_blocks_m3: 0,
			bed_m3: 0,
			horizontal_glue_m3: 0,
			vertical_glue_m3: 0
		};
		function v(e, t, n) {
			if (t === "boiler") for (let i of h) {
				let a = e.slice(0, 3).map((e, t) => Math.max(e, i[t])), o = e.slice(3).map((e, t) => Math.min(e, i[t + 3]));
				a.every((e, t) => e < o[t]) && (g[n] += f([...a, ...o], t, r));
			}
			return f(e, t, r);
		}
		for (let t of e.walls.filter((e) => e.material === "aac")) {
			let e = 1 - t.axis, n = +t.bounds_mm[e + 2] - Number(t.bounds_mm[e]), r = t.material_status === "unconfirmed" ? "unconfirmed" : t.outside_sign ? "external" : t.id.startsWith("bearing") ? "internal" : "partition";
			l.set(t.id, {
				wall_id: t.id,
				axis: t.axis,
				role: r,
				thickness_mm: n,
				placed_pieces: 0,
				stair_cut_pieces: 0,
				net_blocks_m3: 0,
				bed_m3: 0,
				horizontal_glue_m3: 0,
				vertical_glue_m3: 0
			});
		}
		let y = c.base + c.bed;
		for (let t of _(e)) {
			let e = l.get(t.wall_id);
			if (!e) continue;
			let n = t.bounds.slice();
			n[2] = Math.max(n[2], c.base), n[5] = Math.min(n[5], y), n[5] > n[2] && (e.bed_m3 += v(n, t.wall_id, "bed_m3"));
		}
		let b = [];
		for (let e of n.rows) {
			let t = 0, n = 0;
			for (let i of e.pieces) {
				let u = i.bounds_mm, d = l.get(i.wall_id), f = v(u, i.wall_id, "net_blocks_m3");
				if (!d) throw Error("Нет стены для блока " + i.wall_id);
				if (f <= 1e-10 || (d.placed_pieces++, d.net_blocks_m3 += f, f < o(u) - 1e-10 && d.stair_cut_pieces++, t++, n += f, u[2] !== e.z_mm)) continue;
				let _;
				for (let { below: e, faces: t } of b) if (!(e[0] >= u[3] || e[3] <= u[0] || e[1] >= u[4] || e[4] <= u[1])) {
					_ ??= m(i, u[2], r);
					for (let e of _) for (let n of t) {
						let t = p(e, n);
						if (d.horizontal_glue_m3 += a.area(t) * c.joint / 1e9, i.wall_id === "boiler") for (let [e, n, r, i, o, l] of h) {
							let d = Math.min(u[2], l) - Math.max(u[2] - c.joint, r);
							d > 0 && (g.horizontal_glue_m3 += a.area(p(t, s(e, n, i, o))) * d / 1e9);
						}
					}
				}
			}
			b = e.pieces.filter((t) => t.bounds_mm[5] === e.top_mm).map((t) => ({
				below: t.bounds_mm,
				faces: m(t, e.top_mm, r)
			}));
			for (let t of e.joints) {
				let e = t.at_mm - c.joint / 2, n = t.at_mm + c.joint / 2, r = t.cross0_mm, i = t.cross1_mm, a = t.bottom_mm, o = t.top_mm, s = l.get(t.wall_id);
				if (!s) throw Error("Нет стены для шва " + t.wall_id);
				let u = s.axis === 0 ? [
					e,
					r,
					a,
					n,
					i,
					o
				] : [
					r,
					e,
					a,
					i,
					n,
					o
				];
				s.vertical_glue_m3 += v(u, t.wall_id, "vertical_glue_m3");
			}
			d.push({
				row: e.index,
				placed_pieces: t,
				net_blocks_m3: n
			});
		}
		let x = [
			"placed_pieces",
			"stair_cut_pieces",
			"net_blocks_m3",
			"bed_m3",
			"horizontal_glue_m3",
			"vertical_glue_m3"
		], S = () => ({
			placed_pieces: 0,
			stair_cut_pieces: 0,
			net_blocks_m3: 0,
			bed_m3: 0,
			horizontal_glue_m3: 0,
			vertical_glue_m3: 0
		}), C = S();
		for (let e of l.values()) {
			let t = e.role + "-" + e.thickness_mm, n = u.get(t) ?? {
				...S(),
				role: e.role,
				thickness_mm: e.thickness_mm,
				block_volume_equivalent: null
			};
			u.set(t, n);
			for (let t of x) n[t] += e[t], C[t] += e[t];
		}
		for (let e of u.values()) {
			let t = c.length * c.height * e.thickness_mm / 1e9;
			e.block_volume_equivalent = e.role === "unconfirmed" ? null : Math.ceil(e.net_blocks_m3 / t - 1e-9);
		}
		let w = h.length ? {
			envelope_m3: h.reduce((e, t) => e + o(t), 0),
			accounted_m3: g
		} : null;
		return {
			total: C,
			groups: [...u.values()],
			walls: [...l.values()],
			row_counts: d,
			landing_shared_masonry: w,
			untrimmed_pieces: n.fragment_count,
			untrimmed_block_volume_m3: n.net_block_geometry_m3
		};
	}
	function g(e) {
		return [
			...e.openings.map((e) => {
				let n = t(e.bounds_mm);
				return e.frame_cut_bottom_mm != null && (n[2] = +e.frame_cut_bottom_mm), n;
			}),
			...e.lintel_envelopes.map((e) => e.bounds_mm),
			...e.entrance_arch ? [e.entrance_arch.replacement_bounds_mm] : [],
			...e.belt1?.concrete_boxes_mm || [],
			...e.belt1?.xps_boxes_mm || []
		].map(t);
	}
	function _(e) {
		let t = g(e), n = [];
		for (let { wall: r, rect: o } of a(e)) {
			let e = [[
				o[0],
				o[1],
				+r.base_mm,
				o[2],
				o[3],
				+r.top_mm
			]];
			for (let n of t) e = e.flatMap((e) => i(e, n));
			for (let t of e) n.push({
				wall_id: r.id,
				material: r.material,
				bounds: t
			});
		}
		return n;
	}
	function v(e, t) {
		return _(e).filter((e) => e.material === "aac" && e.bounds[2] < t).map((e) => {
			let n = [...e.bounds];
			return n[5] = Math.min(n[5], t), {
				...e,
				bounds: n
			};
		});
	}
	function y(e, { length: t = 625, joint: n = 2, preferred: r = 625, minEnd: i = 100, bond: a = 100, previous: o = [], start: s = 0 } = {}) {
		let c = (e) => Math.round(e * 1e3), l = c(e), u = c(t), d = c(n), f = c(a), p = c(s), m = Math.max(1, Math.ceil((l + d) / (u + d))), h = Math.min(c(i), Math.floor((l - (m - 1) * d) / m)), g = Math.max(m, Math.floor((l + d) / (h + d)));
		if (m === 1) return {
			lengths: [l / 1e3],
			joints: [],
			closure_mm: l / 1e3,
			bond_violations: [],
			minimum_joint_shift_mm: null
		};
		let _ = o.map(c).filter((e) => e > p && e < p + l), v = (e) => {
			let t = [];
			for (let [n, r] of e.sort((e, t) => e[0] - t[0])) {
				if (r < n) continue;
				let e = t.at(-1);
				e && n <= e[1] ? e[1] = Math.max(e[1], r) : t.push([n, r]);
			}
			return t;
		}, y = (e, t) => {
			let n = [], r = 0, i = 0;
			for (; r < e.length && i < t.length;) {
				let a = Math.max(e[r][0], t[i][0]), o = Math.min(e[r][1], t[i][1]);
				o >= a && n.push([a, o]), e[r][1] < t[i][1] ? r++ : i++;
			}
			return n;
		}, b = (e, t) => e.map(([e, n]) => Math.max(e, Math.min(n, t))).sort((e, n) => Math.abs(e - t) - Math.abs(n - t) || n - e)[0];
		function x(e) {
			let t = [[p + h + d / 2, p + l - h - d / 2]];
			for (let n of _) {
				let r = [];
				for (let [i, a] of t) n + e <= i || n - e >= a ? r.push([i, a]) : (n - e >= i && r.push([i, Math.min(a, n - e)]), n + e <= a && r.push([Math.max(i, n + e), a]));
				t = r;
			}
			if (!t.length) return null;
			for (let e = m; e <= g; e++) {
				let n = Array(e - 1);
				n[e - 2] = y(t, [[p + l - u - d / 2, p + l - h - d / 2]]);
				for (let r = e - 3; r >= 0 && n[r + 1].length; r--) n[r] = y(t, v(n[r + 1].map(([e, t]) => [e - u - d, t - h - d])));
				if (!n[0]?.length) continue;
				let i = y(n[0], [[p + h + d / 2, p + u + d / 2]]);
				if (!i.length) continue;
				let a = [b(i, p + c(r) + d / 2)];
				for (let t = 1; t < e - 1; t++) {
					let e = a[a.length - 1], r = y(n[t], [[e + h + d, e + u + d]]);
					a.push(b(r, e + u + d));
				}
				return a;
			}
			return null;
		}
		let S = x(f);
		if (!S) {
			let e = 0, t = f;
			for (let n = 0; n < 18 && t - e > 1; n++) {
				let n = Math.floor((e + t) / 2);
				x(n) ? e = n : t = n;
			}
			S = x(e) || x(0);
		}
		if (!S) throw Error("Не удалось замкнуть участок кладки.");
		let C = [
			S[0] - p - d / 2,
			...S.slice(1).map((e, t) => e - S[t] - d),
			p + l - S[S.length - 1] - d / 2
		], w = [], T = Infinity;
		for (let e of S) {
			let t = Infinity, n = null;
			for (let r of _) Math.abs(e - r) < t && (t = Math.abs(e - r), n = r);
			T = Math.min(T, t), n !== null && t < f - .1 && w.push({
				at_mm: e / 1e3,
				previous_at_mm: n / 1e3,
				shift_mm: t / 1e3
			});
		}
		return {
			lengths: C.map((e) => e / 1e3),
			joints: S.map((e) => e / 1e3),
			closure_mm: (C.reduce((e, t) => e + t, 0) + (C.length - 1) * d) / 1e3,
			bond_violations: w,
			minimum_joint_shift_mm: Number.isFinite(T) ? T / 1e3 : null
		};
	}
	function b(t, { height: n = 250, length: r = 625, joint: s = 2, bed: c = 20 } = {}) {
		if (![
			n,
			r,
			s,
			c
		].every(Number.isFinite) || n < 50 || n > 500 || r < 100 || s < 1 || s > 3 || c < 0 || c > 100) throw Error("Проверьте параметры блока и шва.");
		let l = [], u = g(t), d = [a(t, 2), a(t, 1)], f = Number(t.course_rules?.minimum_joint_shift_mm || 100), p = e(-130 + c), m = 1, h = [], _ = NaN;
		for (; p < 3019.9999 && m <= 100;) {
			let t = Math.min(3020, e(p + n)), a = [], o = [], c = [], g = [], v = 0;
			for (let { wall: l, rect: b } of d[m % 2]) {
				if (l.material !== "aac") continue;
				let d = l.axis, x = 1 - d, S = [[
					b[0],
					b[1],
					p,
					b[2],
					b[3],
					t
				]];
				for (let e of u) S = S.flatMap((t) => i(t, e));
				for (let t of S) {
					let i = Math.abs(t[2] - p) < .001 ? h.filter((e) => e.wall_id === l.id && e.axis === d && e.cross0_mm < t[x + 3] && e.cross1_mm > t[x] && Math.abs(e.top_mm - _) < .001).map((e) => e.at_mm) : [], u = y(t[d + 3] - t[d], {
						length: r,
						joint: s,
						preferred: m % 2 ? r : r / 2,
						minEnd: 100,
						bond: f,
						previous: i,
						start: t[d]
					}), S = `${m}:${l.id}:run${o.length}`, C = [], w = t[d];
					for (let i of u.lengths) {
						let o = [...t];
						o[d] = e(w), o[d + 3] = e(w + i);
						let c = `${m}:${l.id}:${v++}`, u = {
							id: c,
							stock_key: c,
							wall_id: l.id,
							run_id: S,
							axis: d,
							bounds_mm: o.map(e),
							cut: i < r - 1e-4 || t[5] - t[2] < n - 1e-4 || t[x + 3] - t[x] < Number(l.bounds_mm[x + 2]) - Number(l.bounds_mm[x]) - 1e-4,
							junction_cut: b[3] - b[1] !== +l.bounds_mm[3] - Number(l.bounds_mm[1]) || b[2] - b[0] !== +l.bounds_mm[2] - Number(l.bounds_mm[0])
						};
						a.push(u), C.push(c), w = e(w + i + s);
					}
					o.push({
						id: S,
						wall_id: l.id,
						axis: d,
						bounds_mm: t.map(e),
						piece_ids: C,
						lengths_mm: u.lengths,
						joint_count: Math.max(0, u.lengths.length - 1),
						closure_mm: u.closure_mm,
						minimum_joint_shift_mm: u.minimum_joint_shift_mm
					});
					for (let e of u.joints) c.push({
						wall_id: l.id,
						axis: d,
						at_mm: e,
						cross0_mm: t[x],
						cross1_mm: t[x + 3],
						bottom_mm: t[2],
						top_mm: t[5],
						run_id: S
					});
					for (let e of u.bond_violations) g.push({
						...e,
						wall_id: l.id,
						run_id: S,
						row: m
					});
				}
			}
			l.push({
				index: m,
				z_mm: p,
				top_mm: t,
				height_mm: e(t - p),
				reinforced: m === 1 || m % 4 == 0,
				pieces: a,
				runs: o,
				joints: c,
				bond_violations: g
			}), h = c, _ = t, p = e(t + s), m++;
		}
		let v = l.flatMap((e) => e.pieces), b = v.reduce((e, t) => e + o(t.bounds_mm), 0), x = l.flatMap((e) => e.bond_violations), S = l.flatMap((e) => e.runs).map((e) => e.minimum_joint_shift_mm).filter((e) => e !== null);
		return {
			status: "scenario_not_construction_layout",
			algorithm: "carve_first_balanced_ends_joint_shift_solver_v2",
			parameters: {
				length: r,
				height: n,
				joint: s,
				bed: c,
				base: -130,
				top: 3020
			},
			rows: l,
			net_block_geometry_m3: b,
			fragment_count: v.length,
			stock_positions: v.length,
			bond_audit: {
				scope: "Смещение центров внутренних вертикальных швов соседних рядов одного участка стены; пространственные углы/Т-узлы требуют отдельной проверки.",
				minimum_required_mm: f,
				source_fact_id: t.course_rules?.minimum_joint_shift_source_fact_id || null,
				minimum_observed_mm: S.length ? Math.min(...S) : null,
				violations: x
			},
			small_fragment_audit: {
				threshold_mm: 100,
				threshold_status: "interface_review_threshold_not_a_design_rule",
				count: v.filter((e) => Math.min(e.bounds_mm[e.axis + 3] - e.bounds_mm[e.axis], e.bounds_mm[5] - e.bounds_mm[2]) < 100).length,
				min_length_mm: Math.min(...v.map((e) => e.bounds_mm[e.axis + 3] - e.bounds_mm[e.axis])),
				min_height_mm: Math.min(...v.map((e) => e.bounds_mm[5] - e.bounds_mm[2]))
			},
			scope: t.course_scope,
			limitations: t.limitations
		};
	}
	function x(e, n, r, i) {
		let a = (e) => Number(i[e].value), o = a("diameter"), c = a("groove"), u = c / 2, d = o / 2, f = a("interval"), m = a("extension"), h = a("mass"), g = new Map(e.walls.filter((e) => e.material === "aac" && (e.outside_sign || e.id.startsWith("bearing")) && Math.abs(Number(e.bounds_mm[3 - e.axis]) - Number(e.bounds_mm[1 - e.axis])) === 400).map((e) => [e.id, e]));
		if (a("grooves") !== 2 || o >= c) throw Error("Проверьте сечение арматуры кладки.");
		let _ = (e) => e.index === a("first") || e.index % f === 0, v = window.HouseShapes;
		function y(e, t, n, i, a) {
			if (e !== "bearing3" && e !== "boiler") return [n];
			let o = t === 0 ? s(n[0], i - u, n[1], i + u) : s(i - u, n[0], i + u, n[1]), c = [n];
			for (let { foot: n, plane: [i, s, u] } of l(r, e)) {
				let e = v.clip(p(o, n), [
					-i,
					-s,
					a - u
				]);
				if (v.area(e) < 1e-6) continue;
				let r = e.map((e) => e[t]), l = Math.min(...r), d = Math.max(...r);
				c = c.flatMap(([e, t]) => d <= e || t <= l ? [[e, t]] : [[e, Math.min(t, l)], [Math.max(e, d), t]]).filter(([e, t]) => t - e > 1e-6);
			}
			return c;
		}
		function b(e, t, n) {
			let r = t.axis, i = 1 - r, a = Number(t.bounds_mm[i]), o = [];
			for (let s of [a + 100, a + 300]) {
				let a = /* @__PURE__ */ new Map();
				for (let o of e.runs.filter((e) => e.wall_id === t.id)) {
					let l = o.bounds_mm, d = l[5];
					if (d - l[2] < c || l[i] > s - u || l[i + 3] < s + u || n && d !== e.top_mm) continue;
					let f = a.get(d) || [];
					f.push(...y(t.id, r, [l[r], l[r + 3]], s, d)), a.set(d, f);
				}
				for (let [e, t] of a) {
					let n = [];
					for (let [e, r] of t.sort((e, t) => e[0] - t[0])) {
						let t = n.at(-1);
						t && e <= t[1] + 1e-6 ? t[1] = Math.max(t[1], r) : n.push([e, r]);
					}
					for (let [t, r] of n) r - t > c && o.push({
						cross: s,
						top: e,
						lo: t + u,
						hi: r - u
					});
				}
			}
			return o;
		}
		let x = [];
		function S(e, t, n, r, i, a = null) {
			let { cross: o, top: s } = n, l = e.axis, d = s - u, f = (e, t, n) => l === 0 ? [
				e,
				t,
				n
			] : [
				t,
				e,
				n
			], p = [...f(r, o - u, s - c), ...f(i, o + u, s)], m = i - r, h = t.pieces.filter((t) => t.wall_id === e.id).reduce((e, t) => {
				let n = 1;
				for (let e = 0; e < 3; e++) n *= Math.max(0, Math.min(p[e + 3], t.bounds_mm[e + 3]) - Math.max(p[e], t.bounds_mm[e]));
				return e + n / 1e9;
			}, 0);
			x.push({
				id: "masonry-bar-" + (x.length + 1),
				wall_id: e.id,
				row: t.index,
				window_id: a,
				a_mm: f(r, o, d),
				b_mm: f(i, o, d),
				groove_bounds_mm: p,
				length_m: m / 1e3,
				removed_aac_m3: h
			});
		}
		let C = n.rows.filter(_);
		for (let e of C) for (let t of g.values()) for (let n of b(e, t, !1)) S(t, e, n, n.lo, n.hi);
		let w = [];
		for (let r of e.openings.filter((e) => e.id.startsWith("w-") && g.get(e.wall_id)?.outside_sign)) {
			let e = g.get(r.wall_id);
			if (!e) continue;
			let i = e.axis, a = t(r.bounds_mm), o = a[i] - m, s = a[i + 3] + m, c = n.rows.findLast((e) => e.top_mm <= a[2] && !_(e)), l = c ? b(c, e, !0).filter((e) => e.lo <= o + 1e-6 && e.hi >= s - 1e-6) : [], u = r.id === "w-balcony" ? "door_window_unit" : c ? l.length === 2 ? "fits" : "short_seat" : "no_separate_course", d = {
				opening_id: r.id,
				wall_id: e.id,
				sill_mm: a[2],
				row: c?.index ?? null,
				course_top_mm: c?.top_mm ?? null,
				requested_limits_mm: [o, s],
				status: u,
				bar_ids: []
			};
			if (c && u === "fits") for (let t of l) S(e, c, t, o, s, r.id), d.bar_ids.push(x[x.length - 1].id);
			w.push(d);
		}
		let T = (e) => {
			let t = e.reduce((e, t) => e + t.length_m, 0), n = t * c * c / 1e6, r = e.reduce((e, t) => e + t.removed_aac_m3, 0);
			return {
				segments: e.length,
				length_m: t,
				mass_kg: t * h,
				groove_m3: n,
				removed_aac_m3: r,
				displaced_joint_m3: Math.max(0, n - r),
				fill_m3: n - t * Math.PI * d * d / 1e6
			};
		}, E = {
			regular: T(x.filter((e) => !e.window_id)),
			under_windows: T(x.filter((e) => e.window_id)),
			total: T(x)
		};
		return {
			status: "straight_groove_trial",
			accepted_for_construction: !1,
			purchase_quantities: null,
			groove_mm: c,
			axis_from_side_mm: 100,
			straight_end_inset_mm: u,
			regular_rows: C.map((e) => e.index),
			bars: x,
			windows: w,
			...E,
			by_wall: [...g.keys()].map((e) => ({
				wall_id: e,
				...T(x.filter((t) => t.wall_id === e))
			}))
		};
	}
	return {
		subtract2: r,
		subtract3: i,
		ownerRegions: a,
		solids: _,
		masonryBelowCourses: v,
		courses: b,
		runLayout: y,
		volume: o,
		stairEnvelopes: c,
		stairCuts: l,
		stairPatches: u,
		installedVolume: f,
		prismVolume: d,
		masonryTakeoff: h,
		masonryReinforcement: x
	};
})();
window.FloorGeometry = e;
export { e as FloorGeometry };
