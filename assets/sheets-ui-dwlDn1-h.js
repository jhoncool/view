import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { i as r, r as i, t as a } from "./shared-Cph2KoHp.js";
import { t as o } from "./shared-A-ns4PM4.js";
// web/ui/Sheets.tsx
function s({ small: e, large: t, alt: r }) {
	let o = i(null);
	return a(() => {
		if (!e || !o.current) return;
		let n = o.current, r = !1, i = new IntersectionObserver(async (a) => {
			if (!a.some((e) => e.isIntersecting) || (i.unobserve(n), n.src = e, await n.decode().catch(() => {}), await new Promise(requestAnimationFrame), r)) return;
			if (!n.closest(".page.active")) {
				i.observe(n);
				return;
			}
			let o = new Image();
			o.fetchPriority = "low", o.src = t;
			try {
				await o.decode(), r || (n.src = t);
			} catch {}
		});
		return i.observe(n), () => {
			r = !0, i.disconnect();
		};
	}, [e, t]), /* @__PURE__ */ n("img", {
		ref: o,
		loading: e ? void 0 : "lazy",
		src: e ? void 0 : t,
		"data-preview": e,
		"data-src": e ? t : void 0,
		decoding: "async",
		alt: r
	});
}
var c = (e) => e.toLocaleLowerCase("ru").replace(/[‐‑‒–—−]/g, "-"), l = (e) => e.source_id + ":" + e.pdf_page;
function u({ data: t }) {
	let [i, a] = r(""), [u, d] = r(""), [f, p] = r(!1), m = o[u]?.sheets?.map(([e, t]) => e + ":" + t), h = c(i.trim()), g = t.sheets.filter((e) => {
		let n = l(e);
		return (!m || m.includes(n)) && (!f || t.revisions[n]) && c([
			e.sheet,
			e.title,
			e.filename
		].join(" ")).includes(h);
	}), _ = t.print_album;
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n("div", {
			class: "page-heading",
			children: /* @__PURE__ */ n("div", { children: [/* @__PURE__ */ n("h2", { children: "Листы проекта" }), /* @__PURE__ */ n("div", {
				class: "print-set",
				children: [
					/* @__PURE__ */ n("a", {
						class: "sheet-pdf",
						href: _.file,
						download: !0,
						children: [
							"Скачать комплект А3 · ",
							_.pages,
							" стр. ·",
							" ",
							(_.bytes / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 }),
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
					/* @__PURE__ */ n("small", { children: "Печать на А3, альбомная ориентация, масштаб 100 %." })
				]
			})] })
		}),
		/* @__PURE__ */ n("div", {
			class: "sheet-filters",
			children: [
				/* @__PURE__ */ n("input", {
					type: "search",
					id: "sheet-search",
					placeholder: "Найти лист, например КЖ-2",
					"aria-label": "Поиск листов",
					value: i,
					onInput: (e) => a(e.currentTarget.value)
				}),
				/* @__PURE__ */ n("label", { children: [
					"Этап",
					" ",
					/* @__PURE__ */ n("select", {
						id: "sheet-stage",
						value: u,
						onChange: (e) => d(e.currentTarget.value),
						children: [/* @__PURE__ */ n("option", {
							value: "",
							children: "Весь дом"
						}), Object.entries(o).filter(([, e]) => e.sheets).map(([e, t]) => /* @__PURE__ */ n("option", {
							value: e,
							children: t.title
						}, e))]
					})
				] }),
				/* @__PURE__ */ n("label", { children: [
					/* @__PURE__ */ n("input", {
						type: "checkbox",
						id: "revised-only",
						checked: f,
						onChange: (e) => p(e.currentTarget.checked)
					}),
					" ",
					"Только с редакцией (",
					Object.keys(t.revisions).length,
					")"
				] }),
				/* @__PURE__ */ n("output", {
					id: "sheet-hits",
					"aria-live": "polite",
					children: ["Листов: ", g.length]
				})
			]
		}),
		/* @__PURE__ */ n("div", {
			class: "sheets-grid",
			id: "sheets-grid",
			children: [g.map((e) => {
				let r = l(e), i = t.revisions[r], a = t.thumbs?.[r];
				return /* @__PURE__ */ n("article", {
					class: "sheet-group",
					children: [/* @__PURE__ */ n("button", {
						class: "sheet-card",
						"data-sheet": r,
						children: [/* @__PURE__ */ n(s, {
							small: a?.small,
							large: a?.large ?? i?.image ?? t.images[r],
							alt: "Оцифрованный лист · " + (e.sheet || e.title)
						}), /* @__PURE__ */ n("span", {
							class: "sheet-body",
							children: [
								/* @__PURE__ */ n("span", {
									class: "eyebrow",
									children: [
										e.sheet || "Приложение",
										" / PDF ",
										e.pdf_page
									]
								}),
								/* @__PURE__ */ n("b", { children: e.title }),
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
			}), !g.length && /* @__PURE__ */ n("p", {
				class: "no-results",
				children: "Лист не найден."
			})]
		})
	] });
}
function d({ data: e, mount: r }) {
	t(/* @__PURE__ */ n(u, { data: e }), r);
}
export { d as renderSheetsPage };
