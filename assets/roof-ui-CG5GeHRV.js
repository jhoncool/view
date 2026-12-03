import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { n as r, r as i, t as a } from "./shared-DfvfUo-h.js";
// web/ui/Roof.tsx
function o({ DATA: t, MODEL: o, FACTS: s, unit: c, roofGeometryCard: l }) {
	let u = t.facts.filter((e) => e.entity.startsWith("timber.") && e.property === "name");
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n(a, {
			kicker: "КД-2–4 · АР-8, 11, 22",
			title: "Чертежи и узлы кровли",
			subtitle: "Локальные 3D-разрезы, оригиналы и ведомость древесины."
		}),
		/* @__PURE__ */ n("div", {
			class: "metric-grid",
			children: [
				/* @__PURE__ */ n("div", {
					class: "metric",
					children: [
						/* @__PURE__ */ n("div", {
							class: "eyebrow",
							children: "ПОДПИСАННЫЙ УКЛОН"
						}),
						/* @__PURE__ */ n("strong", { children: ["38 ", /* @__PURE__ */ n("em", { children: "°" })] }),
						r("roof.pitch", "АР-8")
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "metric",
					children: [
						/* @__PURE__ */ n("div", {
							class: "eyebrow",
							children: "ПЛОЩАДЬ ПО ПРОЕКТУ"
						}),
						/* @__PURE__ */ n("strong", { children: ["300,00 ", /* @__PURE__ */ n("em", { children: "м²" })] }),
						r("building.roof_area", "АР-1")
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "metric",
					children: [
						/* @__PURE__ */ n("div", {
							class: "eyebrow",
							children: "СТРОПИЛЬНАЯ НОГА"
						}),
						/* @__PURE__ */ n("strong", { children: ["50 × 200 ", /* @__PURE__ */ n("em", { children: "мм" })] }),
						r("timber.1.width", "КД-4")
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "metric",
					children: [
						/* @__PURE__ */ n("div", {
							class: "eyebrow",
							children: "OSB-3"
						}),
						/* @__PURE__ */ n("strong", { children: ["12 ", /* @__PURE__ */ n("em", { children: "мм" })] }),
						r("roof.osb.thickness", "300,0 м² · КД-4")
					]
				})
			]
		}),
		/* @__PURE__ */ n("div", {
			class: "buttons-row",
			children: [
				/* @__PURE__ */ n("button", {
					id: "show-roof-model",
					onClick: () => document.getElementById("roof-scene-mount")?.scrollIntoView(),
					children: "К сцене каркаса"
				}),
				/* @__PURE__ */ n("button", {
					"data-roof-detail": "post12-shoe",
					children: "Опора стойки № 12 в 3D"
				}),
				i("house_1", 9, "АР-8 · план кровли"),
				i("house_2", 22, "КД-2 · схема элементов"),
				i("house_2", 23, "КД-3 · узлы и сечения"),
				i("house_2", 24, "КД-4 · ведомость")
			]
		}),
		/* @__PURE__ */ n("div", { dangerouslySetInnerHTML: { __html: l() } }),
		/* @__PURE__ */ n("div", {
			class: "card",
			children: [
				/* @__PURE__ */ n("h3", { children: "Общий деревянный каркас" }),
				/* @__PURE__ */ n("p", { children: "Стропила, диагонали, прогоны, стойки и опорные линии доступны в 3D." }),
				/* @__PURE__ */ n("div", {
					class: "buttons-row",
					children: /* @__PURE__ */ n("button", {
						"data-frame-open": !0,
						children: "К сцене каркаса ↑"
					})
				})
			]
		}),
		/* @__PURE__ */ n("div", {
			class: "node-grid",
			children: o.roof_nodes.map((e) => /* @__PURE__ */ n("article", {
				class: "node-card",
				children: [/* @__PURE__ */ n("img", {
					loading: "lazy",
					src: t.crops[e.id],
					alt: e.title,
					"data-node": e.id
				}), /* @__PURE__ */ n("div", {
					class: "node-body",
					children: [
						/* @__PURE__ */ n("div", {
							class: "eyebrow",
							children: e.reference
						}),
						/* @__PURE__ */ n("h3", { children: e.title }),
						/* @__PURE__ */ n("p", { children: e.note }),
						/* @__PURE__ */ n("button", {
							"data-node": e.id,
							children: "Открыть узел ↗"
						}),
						t.roof_detail_ids?.includes(e.id) ?? o.roof_details.some((t) => t.id === e.id) ? /* @__PURE__ */ n("button", {
							class: "secondary",
							"data-roof-detail": e.id,
							children: "Разобрать в 3D ↗"
						}) : ""
					]
				})]
			}, e.id))
		}),
		/* @__PURE__ */ n("div", {
			class: "section-grid",
			children: /* @__PURE__ */ n("div", {
				class: "card",
				children: [
					/* @__PURE__ */ n("h3", { children: "Слои покрытия из проекта" }),
					/* @__PURE__ */ n("table", { children: [/* @__PURE__ */ n("thead", { children: /* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("th", { children: "Слой / элемент" }), /* @__PURE__ */ n("th", { children: "Размер / название" })] }) }), /* @__PURE__ */ n("tbody", { children: [
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Покрытие" }), /* @__PURE__ */ n("td", { children: "Мягкая черепица RUFLEX" })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Настил" }), /* @__PURE__ */ n("td", { children: r("roof.osb.thickness", "OSB-3 · 12 мм") })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Обрешётка" }), /* @__PURE__ */ n("td", { children: "100 × 25 мм · КД-4" })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Контробрешётка" }), /* @__PURE__ */ n("td", { children: "50 × 50 мм · КД-4" })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Стропила" }), /* @__PURE__ */ n("td", { children: "50 × 200 мм · КД-4" })] }),
						/* @__PURE__ */ n("tr", { children: [/* @__PURE__ */ n("td", { children: "Межстропильное утепление" }), /* @__PURE__ */ n("td", { children: r("roof.insulation_thickness", "200 мм") })] })
					] })] }),
					/* @__PURE__ */ n("p", {
						class: "space-before-paragraph",
						children: "Окончательный состав покрытия КД-1 оставляет подрядчику по альбому выбранной кровли. Не превращаем информационные узлы в новое проектное решение."
					}),
					i("house_1", 12, "АР-11 · материалы и узлы")
				]
			})
		}),
		/* @__PURE__ */ n("div", {
			class: "card",
			children: [/* @__PURE__ */ n("h3", { children: "Полная ведомость деревянных позиций" }), /* @__PURE__ */ n("div", {
				class: "table-wrap",
				children: /* @__PURE__ */ n("table", { children: [/* @__PURE__ */ n("thead", { children: /* @__PURE__ */ n("tr", { children: [
					/* @__PURE__ */ n("th", { children: "Позиция" }),
					/* @__PURE__ */ n("th", { children: "Элемент" }),
					/* @__PURE__ */ n("th", { children: "Сечение, мм" }),
					/* @__PURE__ */ n("th", { children: "Длина, мм" }),
					/* @__PURE__ */ n("th", { children: "Количество" }),
					/* @__PURE__ */ n("th", { children: "Объём ведомости, м³" }),
					/* @__PURE__ */ n("th", { children: "Источник" })
				] }) }), /* @__PURE__ */ n("tbody", { children: u.map((e) => {
					let t = e.entity, i = (e) => s.get(t + "." + e)?.value ?? "—", a = s.get(t + ".quantity");
					return /* @__PURE__ */ n("tr", { children: [
						/* @__PURE__ */ n("td", { children: t.slice(7) }),
						/* @__PURE__ */ n("td", { children: e.value }),
						/* @__PURE__ */ n("td", {
							class: "number",
							children: [
								i("width"),
								" × ",
								i("height"),
								i("plies") === "2" ? " ×2" : ""
							]
						}),
						/* @__PURE__ */ n("td", {
							class: "number",
							children: i("length")
						}),
						/* @__PURE__ */ n("td", {
							class: "number",
							children: [
								i("quantity"),
								" ",
								a ? c(a.unit) : ""
							]
						}),
						/* @__PURE__ */ n("td", {
							class: "number",
							children: i("listed_volume")
						}),
						/* @__PURE__ */ n("td", { children: r(t + ".listed_volume", "КД-4") })
					] }, t);
				}) })] })
			})]
		})
	] });
}
function s(e) {
	t(/* @__PURE__ */ n(o, { ...e }), document.getElementById("roof-reference"));
}
export { s as renderRoofPage };
