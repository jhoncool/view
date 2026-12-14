import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { a as r, n as i, r as a } from "./shared-Ca3XCtgi.js";
// web/ui/Sheets.tsx
var o = (e) => e.toLocaleLowerCase("ru").replace(/[‐‑‒–—−]/g, "-"), s = (e) => e.source_id + ":" + e.pdf_page;
function c({ data: t, initialStage: c }) {
	let [l, u] = i(""), d = c, [f, p] = i(""), [m, h] = i(!1), g = a[d]?.sheets?.map(([e, t]) => e + ":" + t), _ = o(l.trim()).split(/\s+/), v = t.sheets.filter((e) => {
		let t = s(e), n = o([
			e.sheet,
			e.title,
			e.filename
		].join(" "));
		return (!g || g.includes(t)) && (!f || e.sheet?.startsWith(f)) && _.every((e) => n.includes(e));
	}), y = v.filter((e) => t.revisions[s(e)]), b = m ? y : v, x = t.print_album;
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n("div", {
			class: "page-heading sheets-heading",
			children: [/* @__PURE__ */ n("h2", { children: r.sheets }), /* @__PURE__ */ n("output", {
				id: "sheet-hits",
				"aria-live": "polite",
				children: ["Листов · ", b.length]
			})]
		}),
		/* @__PURE__ */ n("div", {
			class: "sheet-filters",
			children: [
				/* @__PURE__ */ n("input", {
					type: "search",
					id: "sheet-search",
					placeholder: d === "roof" ? "КД-2 или план кровли" : "Например, план этажа",
					"aria-label": "Поиск листов",
					value: l,
					onInput: (e) => u(e.currentTarget.value)
				}),
				/* @__PURE__ */ n("details", {
					class: "sheet-filter-options",
					name: "sheet-catalog-tools",
					children: [/* @__PURE__ */ n("summary", { children: "Фильтры" }), /* @__PURE__ */ n("div", {
						class: "sheet-filter-fields",
						children: [
							/* @__PURE__ */ n("label", { children: [
								"Этап",
								" ",
								/* @__PURE__ */ n("select", {
									id: "sheet-stage",
									value: d,
									onChange: (e) => location.hash = "sheets" + (e.currentTarget.value ? "/" + e.currentTarget.value : ""),
									children: [/* @__PURE__ */ n("option", {
										value: "",
										children: "Весь дом"
									}), Object.entries(a).filter(([, e]) => e.sheets).map(([e, t]) => /* @__PURE__ */ n("option", {
										value: e,
										children: t.title
									}, e))]
								})
							] }),
							/* @__PURE__ */ n("label", { children: ["Дисциплина ", /* @__PURE__ */ n("select", {
								value: f,
								onChange: (e) => p(e.currentTarget.value),
								children: [/* @__PURE__ */ n("option", {
									value: "",
									children: "Все"
								}), [
									"АР",
									"КЖ",
									"ВК",
									"КД"
								].map((e) => /* @__PURE__ */ n("option", { children: e }, e))]
							})] }),
							/* @__PURE__ */ n("label", {
								class: "sheet-revised-filter",
								children: [
									/* @__PURE__ */ n("input", {
										type: "checkbox",
										id: "revised-only",
										checked: m,
										onChange: (e) => h(e.currentTarget.checked)
									}),
									" ",
									"С редакцией · ",
									y.length,
									" из ",
									v.length
								]
							})
						]
					})]
				}),
				/* @__PURE__ */ n("details", {
					class: "sheet-download-options",
					name: "sheet-catalog-tools",
					children: [/* @__PURE__ */ n("summary", { children: "Скачать" }), /* @__PURE__ */ n("div", {
						class: "print-set",
						children: [
							d !== "foundation" && /* @__PURE__ */ n(e, { children: [/* @__PURE__ */ n("a", {
								class: "sheet-pdf",
								href: x.file,
								download: !0,
								children: [
									"Скачать комплект А3 · ",
									x.pages,
									" стр. ·",
									" ",
									(x.bytes / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 }),
									" ",
									"МБ"
								]
							}), /* @__PURE__ */ n("a", {
								class: "sheet-pdf",
								href: t.coordination_appendix.file,
								download: !0,
								children: "Скачать приложение · решения по узлам"
							})] }),
							(!d || d === "foundation") && /* @__PURE__ */ n("button", {
								"data-print-foundation": !0,
								children: "Комплект Фм 1 · PDF · 3 листа А3"
							}),
							/* @__PURE__ */ n("small", { children: "Печать на А3, альбомная ориентация, масштаб 100 %." })
						]
					})]
				})
			]
		}),
		/* @__PURE__ */ n("div", {
			class: "sheets-grid",
			id: "sheets-grid",
			children: [b.map((e) => {
				let r = s(e), i = t.revisions[r], a = t.thumbs?.[r];
				return /* @__PURE__ */ n("article", {
					class: "sheet-group",
					children: [/* @__PURE__ */ n("button", {
						class: "sheet-card",
						"data-sheet": r,
						children: [(a || !location.protocol.startsWith("http") || d !== "foundation") && /* @__PURE__ */ n("img", {
							src: a ?? i?.image ?? t.images[r],
							onError: (e) => {
								e.currentTarget.hidden = !0;
							},
							loading: "lazy",
							decoding: "async",
							alt: "Оцифрованный лист · " + (e.sheet || e.title)
						}), /* @__PURE__ */ n("span", {
							class: "sheet-body",
							children: [
								/* @__PURE__ */ n("b", { children: e.title }),
								/* @__PURE__ */ n("span", {
									class: "sheet-mark",
									children: [
										e.sheet || "Приложение",
										" / PDF ",
										e.pdf_page
									]
								}),
								/* @__PURE__ */ n("small", { children: [
									t.print_sheets[r].typeset ? "Чертёж с наборным текстом" : "Контурная копия",
									" ",
									"· стр. ",
									t.print_sheets[r].folio,
									" комплекта"
								] })
							]
						})]
					}), i && /* @__PURE__ */ n("button", {
						class: "revision-card",
						"data-sheet": r,
						"data-edition": "scan",
						children: [/* @__PURE__ */ n("strong", { children: [
							e.scan_reissue ? "Скан проектировщика" : "Исходный скан",
							" ",
							"↗"
						] }), /* @__PURE__ */ n("small", { children: e.scan_reissue ? "Исправленный АР-10 · 26.11.2026" : "До изменений проекта" })]
					})]
				}, r);
			}), !b.length && /* @__PURE__ */ n("p", {
				class: "no-results",
				children: "Лист не найден."
			})]
		})
	] });
}
function l({ data: e, mount: r, initialStage: i = "" }) {
	t(/* @__PURE__ */ n(c, {
		data: e,
		initialStage: i
	}, i), r);
}
export { l as renderSheetsPage };
