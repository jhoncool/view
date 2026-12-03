import { i as e } from "./shared-Cph2KoHp.js";
import { n as t, r as n, t as r } from "./shared-CrnPn5M3.js";
import { n as i, r as a, t as o } from "./shared-DfvfUo-h.js";
// web/ui/Materials.tsx
function s({ concrete: n, blinding: i, fmt: a }) {
	let [o, s] = e(null), [c, l] = e(null), [u, d] = e(!1);
	return /* @__PURE__ */ r(t, { children: [/* @__PURE__ */ r("div", {
		class: "input-grid",
		children: ["В25", "В10"].map((e, t) => /* @__PURE__ */ r("label", { children: [
			e,
			": цемент, кг/м³",
			/* @__PURE__ */ r("input", {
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
	}), /* @__PURE__ */ r("div", {
		class: "calc-result",
		id: "cement-result",
		children: o !== null && c !== null ? /* @__PURE__ */ r(t, { children: [
			a(n * o + i * c, 3),
			" кг",
			/* @__PURE__ */ r("small", { children: "Сценарий пользователя · не проектный расход. Только Фм 1 и подготовка, без Крм 1/2." })
		] }) : /* @__PURE__ */ r(t, { children: ["Не задано", /* @__PURE__ */ r("small", { children: u ? "Введите обе дозировки из рецептур." : "Проектный расход цемента отсутствует." })] })
	})] });
}
function c({ MODEL: e, FACTS: n, fmt: c, unit: l, revisedQuantity: u, foundationBalanceCard: d, loadComparisonHTML: f }) {
	let p = (e) => /* @__PURE__ */ r("span", { dangerouslySetInnerHTML: { __html: u(e) } }), m = (e) => n.get(e)?.raw_value ?? n.get(e)?.value ?? "—", h = (e, t) => i(e, t || n.get(e)?.source.sheet || "Источник"), g = e.foundation.material_register, _ = g.rows.filter((e) => e.issued_quantity && !e.id.startsWith("rebar-")), v = g.rows.filter((e) => !e.issued_quantity && ![
		"counted_plan_symbols",
		"plan_reserve",
		"reference_sleeve_section"
	].includes(e.model_scope)), y = [
		"foundation.Фм1.steel_kg_А240_8",
		"foundation.Фм1.steel_kg_А500С_8",
		"foundation.Фм1.steel_kg_А500С_12"
	], b = Array.from({ length: 8 }, (e, t) => {
		let i = "foundation.Фм1.rebar." + (t + 1);
		return /* @__PURE__ */ r("tr", { children: [
			/* @__PURE__ */ r("td", {
				class: "number",
				children: t + 1
			}),
			/* @__PURE__ */ r("td", { children: [
				"Ø",
				m(i + ".diameter"),
				" ",
				m(i + ".grade")
			] }),
			/* @__PURE__ */ r("td", {
				class: "number",
				children: n.has(i + ".length") ? m(i + ".length") : "погонный расход"
			}),
			/* @__PURE__ */ r("td", {
				class: "number",
				children: p(i + ".quantity")
			}),
			/* @__PURE__ */ r("td", {
				class: "number",
				children: [
					m(i + ".unit_mass"),
					" ",
					l(n.get(i + ".unit_mass").unit)
				]
			}),
			/* @__PURE__ */ r("td", { children: h(i + ".quantity", "КЖ-4") })
		] }, i);
	}), x = Object.fromEntries(e.foundation.calculations.map((e) => [e.id.split(".").at(-1), Number(e.value)])), S = e.foundation.steel_takeoff, C = x.total_volume, w = x.blinding, T = g.mesh_crossings, E = Object.fromEntries(g.issued_layer_equivalents.map((e) => [e.id, e.area_m2]));
	return /* @__PURE__ */ r(t, { children: [
		/* @__PURE__ */ r(o, {
			kicker: "02 / ФУНДАМЕНТ / РАСЧЁТНЫЙ ВАРИАНТ",
			title: "Материалы фундамента без дуги",
			subtitle: "Количество по модели с прямым восточным краем. Расчётные объёмы показаны без закупочного запаса.",
			status: "По новой геометрии"
		}),
		/* @__PURE__ */ r("p", { children: [/* @__PURE__ */ r("button", {
			"data-material-ledger": "foundation",
			children: "Сводная ведомость материалов"
		}), " "] }),
		/* @__PURE__ */ r("div", {
			class: "metric-grid",
			children: [
				[
					"БЕТОН В25",
					C,
					"м³",
					"Плита и ростверки"
				],
				[
					"ПОДГОТОВКА В10",
					w,
					"м³",
					"В пределах плиты"
				],
				[
					"АРМАТУРА",
					S.net_mass_kg,
					"кг",
					"Оценка по базовой раскладке"
				],
				[
					"ПЛОЩАДЬ ПЛИТЫ",
					x.area,
					"м²",
					"Край параллельно фасаду"
				]
			].map(([e, t, n, i]) => /* @__PURE__ */ r("div", {
				class: "metric",
				children: [
					/* @__PURE__ */ r("div", {
						class: "eyebrow",
						children: e
					}),
					/* @__PURE__ */ r("strong", { children: [
						c(Number(t), 3),
						" ",
						/* @__PURE__ */ r("em", { children: n })
					] }),
					/* @__PURE__ */ r("small", { children: i })
				]
			}, String(e)))
		}),
		/* @__PURE__ */ r("div", { dangerouslySetInnerHTML: { __html: d() + f() } }),
		/* @__PURE__ */ r("div", {
			class: "section-grid",
			children: [/* @__PURE__ */ r("div", {
				class: "card",
				id: "foundation-accessory-materials",
				children: [
					/* @__PURE__ */ r("h3", { children: "Гидроизоляция и сопутствующие материалы" }),
					/* @__PURE__ */ r("div", {
						class: "table-wrap",
						children: /* @__PURE__ */ r("table", { children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ r("tr", { children: [
							/* @__PURE__ */ r("th", { children: "Материал" }),
							/* @__PURE__ */ r("th", { children: "Расчёт" }),
							/* @__PURE__ */ r("th", { children: "Источник" })
						] }) }), /* @__PURE__ */ r("tbody", { children: v.map((e) => /* @__PURE__ */ r("tr", {
							"data-material": e.id,
							children: [
								/* @__PURE__ */ r("td", { children: [e.label, /* @__PURE__ */ r("small", {
									class: "block-note",
									children: e.application
								})] }),
								/* @__PURE__ */ r("td", { children: [e.model_quantity === null ? "Уточняется" : c(e.model_quantity, 8) + " " + l(e.unit), /* @__PURE__ */ r("small", {
									class: "block-note",
									children: e.explanation
								})] }),
								/* @__PURE__ */ r("td", { children: h(e.source_fact_ids[0]) })
							]
						}, e.id)) })] })
					}),
					/* @__PURE__ */ r("p", { children: [
						"В базовой раскладке по ",
						c(T.lower),
						" пересечений в плане нижней сетки и ",
						c(T.upper),
						" в верхней. Расход проволоки зависит от схемы вязки."
					] }),
					/* @__PURE__ */ r("div", {
						class: "buttons-row",
						children: [
							/* @__PURE__ */ r("button", {
								"data-foundation-waterproofing": !0,
								children: "Обмер вертикальных граней"
							}),
							/* @__PURE__ */ r("button", {
								"data-foundation-passages": !0,
								children: "Вырезы в бетоне и полотнищах"
							}),
							a("house_2", 8, "КЖ-3 · сечения")
						]
					})
				]
			}), /* @__PURE__ */ r("div", {
				class: "card",
				children: [
					/* @__PURE__ */ r("h3", { children: "Арматура по новой форме" }),
					/* @__PURE__ */ r("table", { children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ r("tr", { children: [
						/* @__PURE__ */ r("th", { children: "Поз." }),
						/* @__PURE__ */ r("th", { children: "Раскладка" }),
						/* @__PURE__ */ r("th", { children: "Масса, кг" })
					] }) }), /* @__PURE__ */ r("tbody", { children: S.rows.map((e) => /* @__PURE__ */ r("tr", { children: [
						/* @__PURE__ */ r("td", { children: e.position }),
						/* @__PURE__ */ r("td", { children: [
							c(e.quantity, 3),
							" ",
							l(e.unit)
						] }),
						/* @__PURE__ */ r("td", { children: c(e.net_mass_kg, 3) })
					] }, e.position)) })] }),
					/* @__PURE__ */ r("p", { children: S.note }),
					" "
				]
			})]
		}),
		/* @__PURE__ */ r("div", {
			class: "section-grid",
			children: [/* @__PURE__ */ r("div", { children: [/* @__PURE__ */ r("div", {
				class: "card",
				id: "foundation-material-quantities",
				children: [
					/* @__PURE__ */ r("h3", { children: "Материалы КЖ-4" }),
					/* @__PURE__ */ r("div", {
						class: "table-wrap",
						children: /* @__PURE__ */ r("table", { children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ r("tr", { children: [
							/* @__PURE__ */ r("th", { children: "Материал" }),
							/* @__PURE__ */ r("th", { children: "Исходная ведомость" }),
							/* @__PURE__ */ r("th", { children: "Расчёт по модели" })
						] }) }), /* @__PURE__ */ r("tbody", { children: _.map((e) => {
							let t = l(e.unit), i = e.issued_quantity.fact_id, a = e.model_scope === "slab_footprint" ? /* @__PURE__ */ r("small", {
								class: "block-note",
								children: "В пятне плиты"
							}) : "", o = e.scenario_input ? /* @__PURE__ */ r("button", {
								"data-foundation-apron": !0,
								children: "Три варианта XPS"
							}) : e.model_quantity === null ? "По отдельной раскладке" : c(e.model_quantity, 8) + " " + t;
							return /* @__PURE__ */ r("tr", { children: [
								/* @__PURE__ */ r("td", { children: e.label }),
								/* @__PURE__ */ r("td", {
									class: "number",
									children: h(i, n.get(i).raw_value + " " + t)
								}),
								/* @__PURE__ */ r("td", {
									class: "number",
									children: [o, a]
								})
							] }, e.id);
						}) })] })
					}),
					/* @__PURE__ */ r("p", { children: [
						"В КЖ-4 объём В10 соответствует ",
						c(E.blinding),
						" м² при толщине 50 мм, а объём каждой фракции щебня —",
						" ",
						c(E.gravel_5_10),
						" м² при толщине 200 мм. Границы этих площадей и выносы под отмостку требуют уточнения."
					] }),
					/* @__PURE__ */ r("p", { children: _.find((e) => e.id === "xps")?.explanation }),
					/* @__PURE__ */ r("button", {
						"data-foundation-base": !0,
						children: "Обмер основания"
					}),
					" ",
					a("house_2", 9, "КЖ-4", "revision")
				]
			}), /* @__PURE__ */ r("div", {
				class: "card",
				children: [
					/* @__PURE__ */ r("h3", { children: "Сталь Фм 1 · с надбавкой 5 %" }),
					/* @__PURE__ */ r("table", { children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ r("tr", { children: [
						/* @__PURE__ */ r("th", { children: "Арматура" }),
						/* @__PURE__ */ r("th", { children: "Масса" }),
						/* @__PURE__ */ r("th", { children: "Источник" })
					] }) }), /* @__PURE__ */ r("tbody", { children: [y.map((e, t) => /* @__PURE__ */ r("tr", { children: [
						/* @__PURE__ */ r("td", { children: [
							"А240 · Ø8",
							"А500С · Ø8",
							"А500С · Ø12"
						][t] }),
						/* @__PURE__ */ r("td", {
							class: "number",
							children: p(e)
						}),
						/* @__PURE__ */ r("td", { children: h(e) })
					] }, e)), /* @__PURE__ */ r("tr", { children: [
						/* @__PURE__ */ r("td", { children: /* @__PURE__ */ r("b", { children: "Всего" }) }),
						/* @__PURE__ */ r("td", {
							class: "number",
							children: p("foundation.Фм1.steel_kg_total")
						}),
						/* @__PURE__ */ r("td", { children: h("foundation.Фм1.steel_kg_total") })
					] })] })] }),
					/* @__PURE__ */ r("div", {
						class: "formula",
						children: [
							c(S.net_mass_kg),
							" × 1,05 =",
							" ",
							c(e.foundation.quantity_changes["foundation.Фм1.steel_kg_total"].current),
							" ",
							"кг"
						]
					}),
					/* @__PURE__ */ r("p", { children: "Зачёркнуты итоги исходной ведомости с её надбавкой 5 %. Новые массы получены из текущих длин и количества деталей с той же надбавкой." })
				]
			})] }), /* @__PURE__ */ r("div", { children: [
				/* @__PURE__ */ r("div", {
					class: "card",
					children: [
						/* @__PURE__ */ r("h3", { children: "Бетон и цемент — разные количества" }),
						/* @__PURE__ */ r("p", { children: [
							"Для нового контура учтены ",
							c(C),
							" м³ В25 и ",
							c(w),
							" ",
							"м³ В10 в пятне плиты. Расход цемента на м³ смеси в этих листах не найден. Без рецептуры нельзя перевести это в точное количество мешков."
						] }),
						/* @__PURE__ */ r("div", {
							class: "callout",
							children: [/* @__PURE__ */ r("b", { children: "Расход цемента по проекту не определён" }), "Нужны составы В25 W6 F150 и В10. Калькулятор ниже считает только введённый сценарий; справочных норм по умолчанию нет."]
						}),
						/* @__PURE__ */ r(s, {
							concrete: C,
							blinding: w,
							fmt: c
						}),
						/* @__PURE__ */ r("div", {
							class: "formula",
							children: [
								"m = ",
								c(C),
								" × C",
								/* @__PURE__ */ r("sub", { children: "В25" }),
								" + ",
								c(w),
								" × C",
								/* @__PURE__ */ r("sub", { children: "В10" }),
								", кг"
							]
						})
					]
				}),
				/* @__PURE__ */ r("div", {
					class: "card",
					id: "porch-materials",
					children: [
						/* @__PURE__ */ r("h3", { children: "Крыльца Крм 1 и Крм 2" }),
						/* @__PURE__ */ r("p", { children: "Крм 1 восстановлено по КЖ-5. Количество изделий и материалов входного крыльца приведено по КЖ-6." }),
						/* @__PURE__ */ r("table", { children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ r("tr", { children: [
							/* @__PURE__ */ r("th", { children: "Элемент" }),
							/* @__PURE__ */ r("th", { children: "В25" }),
							/* @__PURE__ */ r("th", { children: "Сталь" })
						] }) }), /* @__PURE__ */ r("tbody", { children: [1, 2].map((e) => {
							let t = `porch.Крм${e}`;
							return /* @__PURE__ */ r("tr", { children: [
								/* @__PURE__ */ r("td", { children: h(t + ".concrete.quantity", "Крм " + e) }),
								/* @__PURE__ */ r("td", {
									class: "number",
									children: p(t + ".concrete.quantity")
								}),
								/* @__PURE__ */ r("td", {
									class: "number",
									children: p(t + ".steel_kg_total")
								})
							] }, t);
						}) })] }),
						a("house_2", 10, "КЖ-5", "revision"),
						" ",
						a("house_2", 11, "КЖ-6", "revision")
					]
				}),
				/* @__PURE__ */ r("div", {
					class: "card",
					children: [
						/* @__PURE__ */ r("h3", { children: "Плита и ростверки Фм 1" }),
						/* @__PURE__ */ r("div", {
							class: "formula",
							children: [
								/* @__PURE__ */ r("del", { children: "246,4 × 0,300 = 73,92 м³" }),
								/* @__PURE__ */ r("br", {}),
								/* @__PURE__ */ r("strong", {
									class: "updated",
									children: [
										c(x.area),
										" × 0,300 = ",
										c(x.slab_volume, 8),
										" м³"
									]
								}),
								/* @__PURE__ */ r("br", {}),
								"Ростверки над плитой · ",
								c(x.plinth_volume, 8),
								" м³",
								/* @__PURE__ */ r("br", {}),
								"Всего В25 · ",
								p("foundation.concrete.quantity")
							]
						}),
						/* @__PURE__ */ r("p", { children: [
							"Покрытие входной площадки № 12 в плане ·",
							" ",
							p("building.terrace_porch_area"),
							". Восточная терраса снята. Для заказа плитки требуется раскладка."
						] }),
						a("house_1", 8, "АР-7 · экспликация площадок")
					]
				})
			] })]
		}),
		/* @__PURE__ */ r("div", {
			class: "card",
			children: [
				/* @__PURE__ */ r("div", {
					class: "page-heading",
					children: /* @__PURE__ */ r("div", { children: [/* @__PURE__ */ r("h3", { children: "Восемь позиций КЖ-4 · пересчёт количества" }), /* @__PURE__ */ r("p", { children: "Погонные метры и штуки сохранены разными единицами. Длина — заготовка из спецификации." })] })
				}),
				/* @__PURE__ */ r("div", {
					class: "table-wrap",
					children: /* @__PURE__ */ r("table", { children: [/* @__PURE__ */ r("thead", { children: /* @__PURE__ */ r("tr", { children: [
						/* @__PURE__ */ r("th", { children: "Поз." }),
						/* @__PURE__ */ r("th", { children: "Диаметр / класс" }),
						/* @__PURE__ */ r("th", { children: "Длина, мм" }),
						/* @__PURE__ */ r("th", { children: "Количество" }),
						/* @__PURE__ */ r("th", { children: "Масса единицы" }),
						/* @__PURE__ */ r("th", { children: "Источник" })
					] }) }), /* @__PURE__ */ r("tbody", { children: b })] })
				}),
				a("house_2", 9, "КЖ-4 · исходная ведомость и формы деталей")
			]
		})
	] });
}
function l(e) {
	n(/* @__PURE__ */ r(c, { ...e }), document.getElementById("page-materials"));
}
export { l as renderMaterialsPage };
