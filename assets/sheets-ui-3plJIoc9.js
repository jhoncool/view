import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { a as r, i, r as a, s as o, t as s } from "./shared-CdSCXFmH.js";
// web/ui/Sheets.tsx
function c({ small: e, large: t, alt: r }) {
	let i = a(null);
	return s(() => {
		if (!e || !i.current) return;
		let n = i.current, r = !1, a = new IntersectionObserver(async (i) => {
			if (!i.some((e) => e.isIntersecting) || (a.unobserve(n), n.src = e, await n.decode().catch(() => {}), await new Promise(requestAnimationFrame), r)) return;
			if (!n.closest(".page.active")) {
				a.observe(n);
				return;
			}
			let o = new Image();
			o.fetchPriority = "low", o.src = t;
			try {
				await o.decode(), r || (n.src = t);
			} catch {}
		});
		return a.observe(n), () => {
			r = !0, a.disconnect();
		};
	}, [e, t]), /* @__PURE__ */ n("img", {
		ref: i,
		loading: e ? void 0 : "lazy",
		src: e ? void 0 : t,
		"data-preview": e,
		"data-src": e ? t : void 0,
		decoding: "async",
		alt: r
	});
}
var l = (e) => e.toLocaleLowerCase("ru").replace(/[‐‑‒–—−]/g, "-"), u = (e) => e.source_id + ":" + e.pdf_page;
function d({ data: t, initialStage: a }) {
	let [s, d] = i(""), f = a, [p, m] = i(""), [h, g] = i(!1), _ = r[f]?.sheets?.map(([e, t]) => e + ":" + t), v = l(s.trim()).split(/\s+/), y = t.sheets.filter((e) => {
		let t = u(e), n = l([
			e.sheet,
			e.title,
			e.filename
		].join(" "));
		return (!_ || _.includes(t)) && (!p || e.sheet?.startsWith(p)) && v.every((e) => n.includes(e));
	}), b = y.filter((e) => t.revisions[u(e)]), x = h ? b : y, S = t.print_album;
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n("div", {
			class: "page-heading sheets-heading",
			children: [/* @__PURE__ */ n("h2", { children: o.sheets }), /* @__PURE__ */ n("output", {
				id: "sheet-hits",
				"aria-live": "polite",
				children: ["Листов · ", x.length]
			})]
		}),
		/* @__PURE__ */ n("div", {
			class: "sheet-filters",
			children: [
				/* @__PURE__ */ n("input", {
					type: "search",
					id: "sheet-search",
					placeholder: f === "roof" ? "КД-2 или план кровли" : "Например, план этажа",
					"aria-label": "Поиск листов",
					value: s,
					onInput: (e) => d(e.currentTarget.value)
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
									value: f,
									onChange: (e) => location.hash = "sheets" + (e.currentTarget.value ? "/" + e.currentTarget.value : ""),
									children: [/* @__PURE__ */ n("option", {
										value: "",
										children: "Весь дом"
									}), Object.entries(r).filter(([, e]) => e.sheets).map(([e, t]) => /* @__PURE__ */ n("option", {
										value: e,
										children: t.title
									}, e))]
								})
							] }),
							/* @__PURE__ */ n("label", { children: ["Дисциплина ", /* @__PURE__ */ n("select", {
								value: p,
								onChange: (e) => m(e.currentTarget.value),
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
										checked: h,
										onChange: (e) => g(e.currentTarget.checked)
									}),
									" ",
									"С редакцией · ",
									b.length,
									" из ",
									y.length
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
							/* @__PURE__ */ n("a", {
								class: "sheet-pdf",
								href: S.file,
								download: !0,
								children: [
									"Скачать комплект А3 · ",
									S.pages,
									" стр. ·",
									" ",
									(S.bytes / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 }),
									" ",
									"МБ"
								]
							}),
							/* @__PURE__ */ n("a", {
								class: "sheet-pdf",
								href: t.coordination_appendix.file,
								download: !0,
								children: "Скачать приложение · решения по узлам"
							}),
							(!f || f === "foundation") && /* @__PURE__ */ n("button", {
								"data-print-foundation": !0,
								children: "Комплект Фм 1 · PDF"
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
			children: [x.map((e) => {
				let r = u(e), i = t.revisions[r], a = t.thumbs?.[r];
				return /* @__PURE__ */ n("article", {
					class: "sheet-group",
					children: [/* @__PURE__ */ n("button", {
						class: "sheet-card",
						"data-sheet": r,
						children: [/* @__PURE__ */ n(c, {
							small: a?.small,
							large: a?.large ?? i?.image ?? t.images[r],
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
			}), !x.length && /* @__PURE__ */ n("p", {
				class: "no-results",
				children: "Лист не найден."
			})]
		})
	] });
}
function f({ data: e, mount: r, initialStage: i = "" }) {
	t(/* @__PURE__ */ n(d, {
		data: e,
		initialStage: i
	}, i), r);
}
export { f as renderSheetsPage };
