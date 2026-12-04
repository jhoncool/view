import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { n as r, r as i, t as a } from "./shared-DfvfUo-h.js";
// web/ui/Services.tsx
function o({ MODEL: t, fmt: o, core: s, servicePlacement: c, showServiceInModel: l }) {
	let u = t.services.map((e) => c(e, !0)), { x: d, y: f } = t.axis_view_variant;
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n(a, {
			kicker: "03 / ВОДА · КАНАЛИЗАЦИЯ · ЭЛЕКТРИЧЕСТВО",
			title: "Закладные до бетонирования",
			subtitle: "Редакция ВК-1 от 18.11.2026. Ввод воды В1-1 перенесён к оси Е. Привязки остальных гильз взяты из исходного ВК-1 от 06.26. Абсолютные высоты труб, длины гильз и полный монтажный маршрут не назначены."
		}),
		/* @__PURE__ */ n("div", {
			class: "callout",
			children: [/* @__PURE__ */ n("b", { children: "Размеры на КЖ-2 и ВК-1" }), "На КЖ-2 выноска воды Ø63, размер над трубой 65; на ВК-1 — Ø32. Отметку −0.500 в рамке нельзя считать осью каждой трубы. Лист ВК-1 пользователь назвал примерным."]
		}),
		/* @__PURE__ */ n("div", {
			class: "buttons-row",
			children: [/* @__PURE__ */ n("button", {
				"data-anchor-plan": "К1-1",
				children: "Измерить между гильзами на плане ↗"
			}), /* @__PURE__ */ n("button", {
				"data-service-takeoff": !0,
				children: "Обмер труб и проходок"
			})]
		}),
		/* @__PURE__ */ n("div", {
			class: "service-layout space-before-heading",
			children: [/* @__PURE__ */ n("div", { children: [
				/* @__PURE__ */ n("svg", {
					class: "plan-svg",
					viewBox: "-1900 -18500 20500 20500",
					role: "img",
					"aria-label": "Координаты закладных по осям в плане. Сетка X условна: сумма частей 13870, общий размер 13865.",
					children: [
						/* @__PURE__ */ n("g", {
							transform: "scale(1,-1)",
							children: [
								Object.entries(d).map(([e, t]) => /* @__PURE__ */ n("path", {
									d: `M${t},-1000V17000`,
									stroke: "var(--drawing-axis-x)",
									"stroke-width": "15",
									"stroke-dasharray": "160 130"
								}, e)),
								Object.entries(f).map(([e, t]) => /* @__PURE__ */ n("path", {
									d: `M-1100,${t}H18000`,
									stroke: "var(--drawing-axis-y)",
									"stroke-width": "15",
									"stroke-dasharray": "160 130"
								}, e)),
								/* @__PURE__ */ n("polygon", {
									points: s.map((e) => e.join(",")).join(" "),
									fill: "var(--drawing-service-slab)",
									stroke: "var(--drawing-service-slab-edge)",
									"stroke-width": "40"
								}),
								u.map((e) => /* @__PURE__ */ n("g", {
									onClick: () => l(e.id),
									onKeyDown: (t) => {
										(t.key === "Enter" || t.key === " ") && (t.preventDefault(), l(e.id));
									},
									tabIndex: 0,
									role: "button",
									"aria-label": e.label,
									"data-service": e.id,
									class: "selectable-site",
									children: [/* @__PURE__ */ n("circle", {
										cx: e.x_mm,
										cy: e.y_mm,
										r: "210",
										fill: e.id === "electric" ? "var(--drawing-electric)" : e.id === "В1-1" ? "var(--drawing-water)" : "var(--drawing-sewer)",
										stroke: "var(--sheet-paper)",
										"stroke-width": "45"
									}), /* @__PURE__ */ n("circle", {
										cx: e.x_mm,
										cy: e.y_mm,
										r: "390",
										fill: "transparent"
									})]
								}, e.id))
							]
						}),
						Object.entries(d).map(([e, t]) => /* @__PURE__ */ n("text", {
							x: t,
							y: "900",
							"font-size": "250",
							"text-anchor": "middle",
							fill: "var(--drawing-service-symbol)",
							children: e
						}, e)),
						Object.entries(f).map(([e, t]) => /* @__PURE__ */ n("text", {
							x: "-1250",
							y: -t + 80,
							"font-size": "240",
							fill: "var(--drawing-service-symbol)",
							children: e
						}, e)),
						u.map((e, t) => /* @__PURE__ */ n("text", {
							x: +e.x_mm + 330,
							y: -Number(e.y_mm) + (t === 2 ? -200 : 160),
							"font-size": "230",
							fill: "var(--drawing-service-axis-text)",
							children: e.id === "electric" ? "Эл." : e.label
						}, e.id)),
						/* @__PURE__ */ n("text", {
							x: "7000",
							y: "-17400",
							"font-size": "225",
							fill: "var(--drawing-service-dimension)",
							children: "XY по сумме частей X"
						})
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "legend",
					children: [
						/* @__PURE__ */ n("span", { children: [/* @__PURE__ */ n("i", { class: "legend-sewer" }), "Канализация Ø110"] }),
						/* @__PURE__ */ n("span", { children: [/* @__PURE__ */ n("i", { class: "legend-water" }), "Вода Ø32"] }),
						/* @__PURE__ */ n("span", { children: [/* @__PURE__ */ n("i", { class: "legend-electric" }), "Предполагаемый эл. ввод"] })
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "card",
					children: [
						/* @__PURE__ */ n("h3", { children: "Что означают координаты" }),
						/* @__PURE__ */ n("p", { children: "Начало для просмотра — пересечение осей 1 и А. X вправо, Y к И. X рассчитан суммой подписанных частей 1065 + 5470 + 2595 + 3140 + 1600 = 13870 мм; общий размер 13865 сохранён отдельно." }),
						/* @__PURE__ */ n("p", { children: "Прямоугольный маркер в 3D — обозначение точки, не фактическая длина прохода." }),
						i("embeds", 1, "ВК-1 · принятая редакция", "revision"),
						i("embeds", 1, "ВК-1 · исходный лист"),
						i("house_2", 7, "КЖ-2 · детали вводов и выпуска")
					]
				})
			] }), /* @__PURE__ */ n("div", { children: u.map((e) => /* @__PURE__ */ n("div", {
				class: "service-card",
				children: [
					/* @__PURE__ */ n("h3", { children: [e.label, /* @__PURE__ */ n("span", {
						class: "status amber",
						children: "Z не задан"
					})] }),
					/* @__PURE__ */ n("p", { children: [
						e.diameter ? "Труба Ø" + e.diameter + " мм · " : "",
						"стальная гильза Ø",
						e.sleeve,
						" мм",
						e.id === "electric" ? " · место предполагаемого ввода кабеля" : ""
					] }),
					/* @__PURE__ */ n("p", { children: [
						"Ось ",
						e.anchor_x,
						": ",
						o(Math.abs(+e.offset_x_mm)),
						" мм",
						" ",
						+e.offset_x_mm >= 0 ? "вправо" : "влево",
						" · ось ",
						e.anchor_y,
						":",
						" ",
						o(Math.abs(+e.offset_y_mm)),
						" мм",
						" ",
						+e.offset_y_mm >= 0 ? "к И" : "к А"
					] }),
					/* @__PURE__ */ n("div", {
						class: "coords",
						children: [
							"derived: X=",
							e.x_mm,
							"; Y=",
							e.y_mm,
							" мм"
						]
					}),
					/* @__PURE__ */ n("div", {
						class: "buttons-row",
						children: [/* @__PURE__ */ n("button", {
							"data-service-open": e.id,
							onClick: () => l(e.id),
							children: "Показать в 3D"
						}), r("service." + e.id + ".steel_sleeve_diameter", "Источник")]
					})
				]
			}, e.id)) })]
		}),
		/* @__PURE__ */ n("div", {
			class: "card",
			children: [
				/* @__PURE__ */ n("h3", { children: "Выпуск под фундаментом" }),
				/* @__PURE__ */ n("p", { children: "На КЖ-2 показаны труба ПП Ø110, гильза Ø200×4, колено 45° и уклон i=0,02. Это детали проекта 04.23. Они не задают полную высотную трассу примерной схемы 06.26. Длину канализационных труб и уклон каждого участка по этой 3D-схеме не считаем." }),
				r("service.legacy_outlet.slope", "Уклон в детали КЖ-2")
			]
		}),
		/* @__PURE__ */ n("div", {
			class: "card",
			children: [
				/* @__PURE__ */ n("div", {
					class: "eyebrow",
					children: "ЛОКАЛЬНЫЕ РАЗРЕЗЫ"
				}),
				/* @__PURE__ */ n("h3", { children: "Посмотреть проход изнутри" }),
				/* @__PURE__ */ n("p", { children: "Полые гильзы, плита и основание. Известные размеры отделены от условных длин фрагментов." }),
				/* @__PURE__ */ n("div", {
					class: "buttons-row",
					children: t.service_details.map((e) => /* @__PURE__ */ n("button", {
						"data-service-detail": e.id,
						children: [e.title, " ↗"]
					}, e.id))
				})
			]
		})
	] });
}
function s(e) {
	t(/* @__PURE__ */ n(o, { ...e }), document.getElementById("page-services"));
}
export { s as renderServicesPage };
