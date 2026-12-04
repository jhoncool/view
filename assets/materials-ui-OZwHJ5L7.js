import { a as e, n as t } from "./shared-68e6qPtS.js";
import { n, r, t as i } from "./shared-CrnPn5M3.js";
import { n as a, r as o, t as s } from "./shared-DfvfUo-h.js";
// web/ui/Materials.tsx
function c({ concrete: e, blinding: r, fmt: a }) {
	let [o, s] = t(null), [c, l] = t(null), [u, d] = t(!1);
	return /* @__PURE__ */ i(n, { children: [/* @__PURE__ */ i("div", {
		class: "input-grid",
		children: ["В25", "В10"].map((e, t) => /* @__PURE__ */ i("label", { children: [
			e,
			": цемент, кг/м³",
			/* @__PURE__ */ i("input", {
				id: t ? "cement-b10" : "cement-b25",
				type: "number",
				min: "0",
				max: "1000",
				step: "0.1",
				placeholder: "из рецептуры",
				onInput: (e) => {
					let n = e.currentTarget;
					d(!0), (t ? l : s)(n.validity.valid && n.value !== "" ? n.valueAsNumber : null);
				}
			})
		] }, e))
	}), /* @__PURE__ */ i("div", {
		class: "calc-result",
		id: "cement-result",
		children: o !== null && c !== null ? /* @__PURE__ */ i(n, { children: [
			a(e * o + r * c, 3),
			" кг",
			/* @__PURE__ */ i("small", { children: "Сценарий пользователя · не проектный расход. Только Фм 1 и подготовка, без Крм 1/2." })
		] }) : /* @__PURE__ */ i(n, { children: ["Не задано", /* @__PURE__ */ i("small", { children: u ? "Введите обе дозировки из рецептур." : "Проектный расход цемента отсутствует." })] })
	})] });
}
function l({ MODEL: t, FACTS: r, fmt: l, unit: u, revisedQuantity: d, foundationBalanceCard: f, loadComparisonHTML: p }) {
	let m = (e) => /* @__PURE__ */ i("span", { dangerouslySetInnerHTML: { __html: d(e) } }), h = (e) => r.get(e)?.raw_value ?? r.get(e)?.value ?? "—", g = (e, t) => a(e, t || r.get(e)?.source.sheet || "Источник"), _ = t.foundation.material_register, v = _.rows.filter((e) => e.issued_quantity && !e.id.startsWith("rebar-")), y = _.rows.filter((e) => !e.issued_quantity && ![
		"counted_plan_symbols",
		"plan_reserve",
		"reference_sleeve_section"
	].includes(e.model_scope ?? "")), b = [
		"foundation.Фм1.steel_kg_А240_8",
		"foundation.Фм1.steel_kg_А500С_8",
		"foundation.Фм1.steel_kg_А500С_12"
	], x = Array.from({ length: 8 }, (e, t) => {
		let n = "foundation.Фм1.rebar." + (t + 1);
		return /* @__PURE__ */ i("tr", { children: [
			/* @__PURE__ */ i("td", {
				class: "number",
				children: t + 1
			}),
			/* @__PURE__ */ i("td", { children: [
				"Ø",
				h(n + ".diameter"),
				" ",
				h(n + ".grade")
			] }),
			/* @__PURE__ */ i("td", {
				class: "number",
				children: r.has(n + ".length") ? h(n + ".length") : "погонный расход"
			}),
			/* @__PURE__ */ i("td", {
				class: "number",
				children: m(n + ".quantity")
			}),
			/* @__PURE__ */ i("td", {
				class: "number",
				children: [
					h(n + ".unit_mass"),
					" ",
					u(r.get(n + ".unit_mass").unit)
				]
			}),
			/* @__PURE__ */ i("td", { children: g(n + ".quantity", "КЖ-4") })
		] }, n);
	}), S = Object.fromEntries(t.foundation.calculations.map((e) => [e.id.split(".").at(-1), Number(e.value)])), C = t.foundation.steel_takeoff, w = S.total_volume, T = S.blinding, E = _.mesh_crossings, D = Object.fromEntries(_.issued_layer_equivalents.map((e) => [e.id, e.area_m2]));
	return /* @__PURE__ */ i(n, { children: [
		/* @__PURE__ */ i(s, {
			kicker: "02 / ФУНДАМЕНТ / РАСЧЁТНЫЙ ВАРИАНТ",
			title: "Материалы фундамента без дуги",
			subtitle: "Количество по модели с прямым восточным краем. Расчётные объёмы показаны без закупочного запаса.",
			status: "По новой геометрии"
		}),
		/* @__PURE__ */ i("p", { children: [/* @__PURE__ */ i("button", {
			"data-material-ledger": "foundation",
			children: e.ledger
		}), " "] }),
		/* @__PURE__ */ i("div", {
			class: "metric-grid",
			children: [
				[
					"БЕТОН В25",
					w,
					"м³",
					"Плита и ростверки"
				],
				[
					"ПОДГОТОВКА В10",
					T,
					"м³",
					"В пределах плиты"
				],
				[
					"АРМАТУРА",
					C.net_mass_kg,
					"кг",
					"Оценка по базовой раскладке"
				],
				[
					"ПЛОЩАДЬ ПЛИТЫ",
					S.area,
					"м²",
					"Край параллельно фасаду"
				]
			].map(([e, t, n, r]) => /* @__PURE__ */ i("div", {
				class: "metric",
				children: [
					/* @__PURE__ */ i("div", {
						class: "eyebrow",
						children: e
					}),
					/* @__PURE__ */ i("strong", { children: [
						l(Number(t), 3),
						" ",
						/* @__PURE__ */ i("em", { children: n })
					] }),
					/* @__PURE__ */ i("small", { children: r })
				]
			}, String(e)))
		}),
		/* @__PURE__ */ i("div", { dangerouslySetInnerHTML: { __html: f() + p() } }),
		/* @__PURE__ */ i("div", {
			class: "section-grid",
			children: [/* @__PURE__ */ i("div", {
				class: "card",
				id: "foundation-accessory-materials",
				children: [
					/* @__PURE__ */ i("h3", { children: "Гидроизоляция и сопутствующие материалы" }),
					/* @__PURE__ */ i("div", {
						class: "table-wrap",
						children: /* @__PURE__ */ i("table", { children: [/* @__PURE__ */ i("thead", { children: /* @__PURE__ */ i("tr", { children: [
							/* @__PURE__ */ i("th", { children: "Материал" }),
							/* @__PURE__ */ i("th", { children: "Расчёт" }),
							/* @__PURE__ */ i("th", { children: "Источник" })
						] }) }), /* @__PURE__ */ i("tbody", { children: y.map((e) => /* @__PURE__ */ i("tr", {
							"data-material": e.id,
							children: [
								/* @__PURE__ */ i("td", { children: [e.label, /* @__PURE__ */ i("small", {
									class: "block-note",
									children: e.application
								})] }),
								/* @__PURE__ */ i("td", { children: [e.model_quantity === null ? "Уточняется" : l(e.model_quantity, 8) + " " + u(e.unit), /* @__PURE__ */ i("small", {
									class: "block-note",
									children: e.explanation
								})] }),
								/* @__PURE__ */ i("td", { children: g(e.source_fact_ids[0]) })
							]
						}, e.id)) })] })
					}),
					/* @__PURE__ */ i("p", { children: [
						"В базовой раскладке по ",
						l(E.lower),
						" пересечений в плане нижней сетки и ",
						l(E.upper),
						" в верхней. Расход проволоки зависит от схемы вязки."
					] }),
					/* @__PURE__ */ i("div", {
						class: "buttons-row",
						children: [
							/* @__PURE__ */ i("button", {
								"data-foundation-waterproofing": !0,
								children: "Обмер вертикальных граней"
							}),
							/* @__PURE__ */ i("button", {
								"data-foundation-passages": !0,
								children: "Вырезы в бетоне и полотнищах"
							}),
							o("house_2", 8, "КЖ-3 · сечения")
						]
					})
				]
			}), /* @__PURE__ */ i("div", {
				class: "card",
				children: [
					/* @__PURE__ */ i("h3", { children: "Арматура по новой форме" }),
					/* @__PURE__ */ i("table", { children: [/* @__PURE__ */ i("thead", { children: /* @__PURE__ */ i("tr", { children: [
						/* @__PURE__ */ i("th", { children: "Поз." }),
						/* @__PURE__ */ i("th", { children: "Раскладка" }),
						/* @__PURE__ */ i("th", { children: "Масса, кг" })
					] }) }), /* @__PURE__ */ i("tbody", { children: C.rows.map((e) => /* @__PURE__ */ i("tr", { children: [
						/* @__PURE__ */ i("td", { children: e.position }),
						/* @__PURE__ */ i("td", { children: [
							l(e.quantity, 3),
							" ",
							u(e.unit)
						] }),
						/* @__PURE__ */ i("td", { children: l(e.net_mass_kg, 3) })
					] }, e.position)) })] }),
					/* @__PURE__ */ i("p", { children: C.note }),
					" "
				]
			})]
		}),
		/* @__PURE__ */ i("div", {
			class: "section-grid",
			children: [/* @__PURE__ */ i("div", { children: [/* @__PURE__ */ i("div", {
				class: "card",
				id: "foundation-material-quantities",
				children: [
					/* @__PURE__ */ i("h3", { children: "Материалы КЖ-4" }),
					/* @__PURE__ */ i("div", {
						class: "table-wrap",
						children: /* @__PURE__ */ i("table", { children: [/* @__PURE__ */ i("thead", { children: /* @__PURE__ */ i("tr", { children: [
							/* @__PURE__ */ i("th", { children: "Материал" }),
							/* @__PURE__ */ i("th", { children: "Исходная ведомость" }),
							/* @__PURE__ */ i("th", { children: "Расчёт по модели" })
						] }) }), /* @__PURE__ */ i("tbody", { children: v.map((e) => {
							let t = u(e.unit), n = e.issued_quantity.fact_id, a = e.model_scope === "slab_footprint" ? /* @__PURE__ */ i("small", {
								class: "block-note",
								children: "В пятне плиты"
							}) : "", o = e.scenario_input ? /* @__PURE__ */ i("button", {
								"data-foundation-apron": !0,
								children: "Три варианта XPS"
							}) : e.model_quantity === null ? "По отдельной раскладке" : l(e.model_quantity, 8) + " " + t;
							return /* @__PURE__ */ i("tr", { children: [
								/* @__PURE__ */ i("td", { children: e.label }),
								/* @__PURE__ */ i("td", {
									class: "number",
									children: g(n, r.get(n).raw_value + " " + t)
								}),
								/* @__PURE__ */ i("td", {
									class: "number",
									children: [o, a]
								})
							] }, e.id);
						}) })] })
					}),
					/* @__PURE__ */ i("p", { children: [
						"В КЖ-4 объём В10 соответствует ",
						l(D.blinding),
						" м² при толщине 50 мм, а объём каждой фракции щебня —",
						" ",
						l(D.gravel_5_10),
						" м² при толщине 200 мм. Границы этих площадей и выносы под отмостку требуют уточнения."
					] }),
					/* @__PURE__ */ i("p", { children: v.find((e) => e.id === "xps")?.explanation }),
					/* @__PURE__ */ i("button", {
						"data-foundation-base": !0,
						children: "Обмер основания"
					}),
					" ",
					o("house_2", 9, "КЖ-4", "revision")
				]
			}), /* @__PURE__ */ i("div", {
				class: "card",
				children: [
					/* @__PURE__ */ i("h3", { children: "Сталь Фм 1 · с надбавкой 5 %" }),
					/* @__PURE__ */ i("table", { children: [/* @__PURE__ */ i("thead", { children: /* @__PURE__ */ i("tr", { children: [
						/* @__PURE__ */ i("th", { children: "Арматура" }),
						/* @__PURE__ */ i("th", { children: "Масса" }),
						/* @__PURE__ */ i("th", { children: "Источник" })
					] }) }), /* @__PURE__ */ i("tbody", { children: [b.map((e, t) => /* @__PURE__ */ i("tr", { children: [
						/* @__PURE__ */ i("td", { children: [
							"А240 · Ø8",
							"А500С · Ø8",
							"А500С · Ø12"
						][t] }),
						/* @__PURE__ */ i("td", {
							class: "number",
							children: m(e)
						}),
						/* @__PURE__ */ i("td", { children: g(e) })
					] }, e)), /* @__PURE__ */ i("tr", { children: [
						/* @__PURE__ */ i("td", { children: /* @__PURE__ */ i("b", { children: "Всего" }) }),
						/* @__PURE__ */ i("td", {
							class: "number",
							children: m("foundation.Фм1.steel_kg_total")
						}),
						/* @__PURE__ */ i("td", { children: g("foundation.Фм1.steel_kg_total") })
					] })] })] }),
					/* @__PURE__ */ i("div", {
						class: "formula",
						children: [
							l(C.net_mass_kg),
							" × 1,05 =",
							" ",
							l(t.foundation.quantity_changes["foundation.Фм1.steel_kg_total"].current ?? "—"),
							" ",
							"кг"
						]
					}),
					/* @__PURE__ */ i("p", { children: "Зачёркнуты итоги исходной ведомости с её надбавкой 5 %. Новые массы получены из текущих длин и количества деталей с той же надбавкой." })
				]
			})] }), /* @__PURE__ */ i("div", { children: [
				/* @__PURE__ */ i("div", {
					class: "card",
					children: [
						/* @__PURE__ */ i("h3", { children: "Бетон и цемент — разные количества" }),
						/* @__PURE__ */ i("p", { children: [
							"Для нового контура учтены ",
							l(w),
							" м³ В25 и ",
							l(T),
							" ",
							"м³ В10 в пятне плиты. Расход цемента на м³ смеси в этих листах не найден. Без рецептуры нельзя перевести это в точное количество мешков."
						] }),
						/* @__PURE__ */ i("div", {
							class: "callout",
							children: [/* @__PURE__ */ i("b", { children: "Расход цемента по проекту не определён" }), "Нужны составы В25 W6 F150 и В10. Калькулятор ниже считает только введённый сценарий; справочных норм по умолчанию нет."]
						}),
						/* @__PURE__ */ i(c, {
							concrete: w,
							blinding: T,
							fmt: l
						}),
						/* @__PURE__ */ i("div", {
							class: "formula",
							children: [
								"m = ",
								l(w),
								" × C",
								/* @__PURE__ */ i("sub", { children: "В25" }),
								" + ",
								l(T),
								" × C",
								/* @__PURE__ */ i("sub", { children: "В10" }),
								", кг"
							]
						})
					]
				}),
				/* @__PURE__ */ i("div", {
					class: "card",
					id: "porch-materials",
					children: [
						/* @__PURE__ */ i("h3", { children: "Крыльца Крм 1 и Крм 2" }),
						/* @__PURE__ */ i("p", { children: "Крм 1 восстановлено по КЖ-5. Количество изделий и материалов входного крыльца приведено по КЖ-6." }),
						/* @__PURE__ */ i("table", { children: [/* @__PURE__ */ i("thead", { children: /* @__PURE__ */ i("tr", { children: [
							/* @__PURE__ */ i("th", { children: "Элемент" }),
							/* @__PURE__ */ i("th", { children: "В25" }),
							/* @__PURE__ */ i("th", { children: "Сталь" })
						] }) }), /* @__PURE__ */ i("tbody", { children: [1, 2].map((e) => {
							let t = `porch.Крм${e}`;
							return /* @__PURE__ */ i("tr", { children: [
								/* @__PURE__ */ i("td", { children: g(t + ".concrete.quantity", "Крм " + e) }),
								/* @__PURE__ */ i("td", {
									class: "number",
									children: m(t + ".concrete.quantity")
								}),
								/* @__PURE__ */ i("td", {
									class: "number",
									children: m(t + ".steel_kg_total")
								})
							] }, t);
						}) })] }),
						o("house_2", 10, "КЖ-5", "revision"),
						" ",
						o("house_2", 11, "КЖ-6", "revision")
					]
				}),
				/* @__PURE__ */ i("div", {
					class: "card",
					children: [
						/* @__PURE__ */ i("h3", { children: "Плита и ростверки Фм 1" }),
						/* @__PURE__ */ i("div", {
							class: "formula",
							children: [
								/* @__PURE__ */ i("del", { children: "246,4 × 0,300 = 73,92 м³" }),
								/* @__PURE__ */ i("br", {}),
								/* @__PURE__ */ i("strong", {
									class: "updated",
									children: [
										l(S.area),
										" × 0,300 = ",
										l(S.slab_volume, 8),
										" м³"
									]
								}),
								/* @__PURE__ */ i("br", {}),
								"Ростверки над плитой · ",
								l(S.plinth_volume, 8),
								" м³",
								/* @__PURE__ */ i("br", {}),
								"Всего В25 · ",
								m("foundation.concrete.quantity")
							]
						}),
						/* @__PURE__ */ i("p", { children: [
							"Покрытие входной площадки № 12 в плане ·",
							" ",
							m("building.terrace_porch_area"),
							". Восточная терраса снята. Для заказа плитки требуется раскладка."
						] }),
						o("house_1", 8, "АР-7 · экспликация площадок")
					]
				})
			] })]
		}),
		/* @__PURE__ */ i("div", {
			class: "card",
			children: [
				/* @__PURE__ */ i("div", {
					class: "page-heading",
					children: /* @__PURE__ */ i("div", { children: [/* @__PURE__ */ i("h3", { children: "Восемь позиций КЖ-4 · пересчёт количества" }), /* @__PURE__ */ i("p", { children: "Погонные метры и штуки сохранены разными единицами. Длина — заготовка из спецификации." })] })
				}),
				/* @__PURE__ */ i("div", {
					class: "table-wrap",
					children: /* @__PURE__ */ i("table", { children: [/* @__PURE__ */ i("thead", { children: /* @__PURE__ */ i("tr", { children: [
						/* @__PURE__ */ i("th", { children: "Поз." }),
						/* @__PURE__ */ i("th", { children: "Диаметр / класс" }),
						/* @__PURE__ */ i("th", { children: "Длина, мм" }),
						/* @__PURE__ */ i("th", { children: "Количество" }),
						/* @__PURE__ */ i("th", { children: "Масса единицы" }),
						/* @__PURE__ */ i("th", { children: "Источник" })
					] }) }), /* @__PURE__ */ i("tbody", { children: x })] })
				}),
				o("house_2", 9, "КЖ-4 · исходная ведомость и формы деталей")
			]
		})
	] });
}
function u(e) {
	r(/* @__PURE__ */ i(l, { ...e }), document.getElementById("page-materials"));
}
export { u as renderMaterialsPage };
