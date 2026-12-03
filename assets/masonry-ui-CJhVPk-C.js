import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { n as r, r as i, t as a } from "./shared-DfvfUo-h.js";
// web/ui/Masonry.tsx
function o({ wallChoices: t, reference: o }) {
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n(a, {
			kicker: "04 / ОБА ЭТАЖА / ПО РЯДАМ",
			title: "Газоблок: первый этаж и мансарда",
			subtitle: "Выберите этаж, ряд и способ отображения. План, 3D и детали мансарды подрезаны по скатам; формат блока, шов и постель — параметры сценария.",
			status: "Сценарий / внешняя справка",
			tone: "amber"
		}),
		/* @__PURE__ */ n("div", {
			class: "callout",
			children: [/* @__PURE__ */ n("b", { children: "Сценарий прямого участка · не монтажная порядовка этажа" }), "Длина 625 мм есть в информационном приложении. Высота 250 мм — из каталога ЛСР; шов 2 мм и постель 20 мм — явно выбранные параметры сценария. Выбранный подписанный отрезок не считается стеной без проёмов автоматически. Углы, проёмы, перемычки и перевязка примыканий в этом расчёте отсутствуют."]
		}),
		/* @__PURE__ */ n("div", {
			class: "card space-before-section",
			children: [
				/* @__PURE__ */ n("div", {
					class: "row-controls",
					children: [
						/* @__PURE__ */ n("label", { children: ["Подписанный участок АР-3", /* @__PURE__ */ n("select", {
							id: "wall-choice",
							children: t.map((e) => /* @__PURE__ */ n("option", {
								value: e.id,
								selected: e.value === "5070",
								children: [
									e.label,
									" · ",
									e.value,
									" мм"
								]
							}, e.id))
						})] }),
						/* @__PURE__ */ n("label", { children: ["Высота блока, мм", /* @__PURE__ */ n("input", {
							id: "block-height",
							type: "number",
							value: "250",
							min: "50",
							max: "500",
							step: "0.1"
						})] }),
						/* @__PURE__ */ n("label", { children: ["Клеевой шов, мм", /* @__PURE__ */ n("input", {
							id: "block-joint",
							type: "number",
							value: "2",
							min: "1",
							max: "3",
							step: "0.1"
						})] }),
						/* @__PURE__ */ n("label", { children: ["Первая постель, мм", /* @__PURE__ */ n("input", {
							id: "block-bed",
							type: "number",
							value: "20",
							min: "0",
							max: "100",
							step: "0.1"
						})] })
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "viewport",
					id: "masonry-view",
					children: [
						/* @__PURE__ */ n("canvas", {
							id: "masonry-canvas",
							tabIndex: 0,
							"aria-label": "3D-раскладка прямого участка кладки, сценарий"
						}),
						/* @__PURE__ */ n("div", {
							class: "viewport-top",
							children: /* @__PURE__ */ n("span", {
								class: "status amber",
								children: "Сценарий · углы и проёмы не включены"
							})
						}),
						/* @__PURE__ */ n("div", {
							class: "view-tools",
							children: /* @__PURE__ */ n("button", {
								id: "masonry-fullscreen",
								type: "button",
								title: "На весь экран",
								"aria-label": "На весь экран",
								"aria-pressed": "false",
								children: "⛶"
							})
						}),
						/* @__PURE__ */ n("div", {
							class: "scene-help",
							children: "ЛКМ — вращать · колесо — масштаб · выбранный ряд выделен"
						})
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "row-slider scene-course-controls",
					id: "masonry-row-controls",
					children: [
						/* @__PURE__ */ n("label", {
							for: "row-select",
							children: "Выбрать ряд"
						}),
						/* @__PURE__ */ n("input", {
							id: "row-select",
							type: "range",
							min: "1",
							max: "13",
							value: "1"
						}),
						/* @__PURE__ */ n("output", {
							id: "row-current",
							for: "row-select",
							children: "1 / 13"
						})
					]
				}),
				/* @__PURE__ */ n("div", {
					id: "row-summary",
					class: "formula"
				}),
				/* @__PURE__ */ n("div", {
					class: "buttons-row",
					children: [
						i("house_1", 4, "АР-3 · исходный план"),
						i("house_2", 1, "Приложение · перевязка"),
						i("house_2", 5, "Приложение · швы и первый ряд")
					]
				}),
				/* @__PURE__ */ n("div", { id: "row-layouts" })
			]
		}),
		/* @__PURE__ */ n("div", {
			class: "section-grid",
			children: [/* @__PURE__ */ n("div", {
				class: "card",
				children: [
					/* @__PURE__ */ n("h3", { children: "Армирование кладки по проекту" }),
					/* @__PURE__ */ n("table", { children: /* @__PURE__ */ n("tbody", { children: [
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Первый ряд на ж/б основании" }), /* @__PURE__ */ n("td", { children: r("masonry.reinforcement.first_row", "предусмотрено") })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Каждый 4-й ряд" }), /* @__PURE__ */ n("td", { children: r("masonry.reinforcement.row_interval", "Ø8 А500С") })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Под оконными проёмами" }), /* @__PURE__ */ n("td", { children: r("masonry.reinforcement.under_windows", "дополнительный ряд") })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Кладочная арматура, ведомость АР-1" }), /* @__PURE__ */ n("td", { children: r("material.masonry_rebar.quantity", "280,00 кг") })] })
					] }) }),
					/* @__PURE__ */ n("p", {
						class: "space-before-paragraph",
						children: "280 кг относится к ведомости кладки дома; это не масса для одного выбранного участка или только первого этажа. Арматура показана цветной линией как отметка ряда, не как утверждённая раскладка штраб."
					})
				]
			}), /* @__PURE__ */ n("div", {
				class: "card",
				children: [
					/* @__PURE__ */ n("h3", { children: "Откуда взят формат блока" }),
					/* @__PURE__ */ n("p", { children: "В приложении к проекту: 625 мм в плане. В рабочем АР-2: ЛСР, плотность не менее 500 кг/м³, несущие стены 400 мм." }),
					/* @__PURE__ */ n("p", { children: [
						"Таблица 1.1",
						" ",
						/* @__PURE__ */ n("a", {
							href: o,
							target: "_blank",
							rel: "noopener",
							children: "официального альбома ЛСР 2022"
						}),
						", печатная страница 10: D500, длина 625, высота 250, толщина 400 мм. Справка проверена 15.11.2026, хранится отдельно от подписей проекта."
					] }),
					/* @__PURE__ */ n("div", {
						class: "status amber",
						children: "Внешняя справка + сценарий"
					}),
					/* @__PURE__ */ n("p", {
						class: "space-before-note",
						children: "Для законченной порядовки остаются: все привязки проёмов и простенков, решения углов, стыков несущих стен, отметки перемычек и фактическая толщина выравнивающей постели. Они не заменены средними значениями."
					})
				]
			})]
		})
	] });
}
function s(r) {
	return t(/* @__PURE__ */ n(o, { ...r }), document.getElementById("page-masonry")), (r, i, a, o) => {
		if (!r) {
			t(/* @__PURE__ */ n(e, { children: "Проверьте высоту блока, шов 1–3 мм и первую постель. Результат не рассчитан." }), document.getElementById("row-summary"));
			return;
		}
		let s = r[i - 1], c = s.pieces.filter((e) => e.cut), l = r.reduce((e, t) => e + t.pieces.length, 0);
		t(/* @__PURE__ */ n(e, { children: [
			"Ряд ",
			i,
			": низ ",
			(s.z_mm / 1e3).toFixed(3),
			" м · верх",
			" ",
			(s.top_mm / 1e3).toFixed(3),
			" м · высота ",
			o(s.height_mm),
			" ",
			"мм",
			/* @__PURE__ */ n("br", {}),
			s.pieces.length,
			" деталей · доборы:",
			" ",
			c.length ? c.map((e) => o(e.length_mm) + " мм").join(", ") : "нет",
			s.reinforced ? " · армируемый ряд по кратности АР-2" : "",
			/* @__PURE__ */ n("br", {}),
			/* @__PURE__ */ n("small", { children: [
				"В сценарии ",
				r.length,
				" рядов, ",
				l,
				" уложенных деталей, включая доборы. Это не количество закупаемых целых блоков: повторное использование обрезков не рассчитано."
			] })
		] }), document.getElementById("row-summary")), t(/* @__PURE__ */ n(e, { children: r.map((e) => /* @__PURE__ */ n("div", {
			class: [
				"row-tile",
				e.reinforced && "reinforced",
				e.index === i && "selected"
			].filter(Boolean).join(" "),
			"data-row-number": e.index,
			role: "button",
			tabIndex: 0,
			"aria-label": "Выбрать ряд " + e.index,
			onClick: () => a(e.index),
			onKeyDown: (t) => {
				(t.key === "Enter" || t.key === " ") && (t.preventDefault(), a(e.index));
			},
			children: [
				/* @__PURE__ */ n("strong", { children: String(e.index).padStart(2, "0") }),
				/* @__PURE__ */ n("div", {
					class: "row-diagram",
					children: e.pieces.map((t, r) => /* @__PURE__ */ n("span", {
						class: t.cut ? "cut" : "",
						style: { "--piece-length": t.length_mm },
						title: o(t.length_mm) + " × " + o(e.height_mm) + " × 400 мм",
						children: t.length_mm > 130 ? o(t.length_mm) : ""
					}, r))
				}),
				/* @__PURE__ */ n("span", {
					class: "row-note",
					children: e.partial ? "подрезка " + o(e.height_mm) : e.reinforced ? "Ø8 А500С" : o(e.height_mm) + " мм"
				})
			]
		}, e.index)) }), document.getElementById("row-layouts"));
	};
}
export { s as renderMasonryPage };
