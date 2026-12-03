import { t as e } from "./shared-CrnPn5M3.js";
// web/ui/page-parts.tsx
function t({ kicker: t, title: n, subtitle: r, status: i = "Из исходных PDF", tone: a = "green" }) {
	return /* @__PURE__ */ e("div", {
		class: "page-heading",
		children: [/* @__PURE__ */ e("div", { children: [
			/* @__PURE__ */ e("div", {
				class: "eyebrow",
				children: t
			}),
			/* @__PURE__ */ e("h2", { children: n }),
			/* @__PURE__ */ e("p", { children: r })
		] }), /* @__PURE__ */ e("span", {
			class: "status " + a,
			children: i
		})]
	});
}
function n(t, n, r, i) {
	return /* @__PURE__ */ e("button", {
		class: "source-button",
		"data-sheet": t + ":" + n,
		"data-edition": i,
		children: [
			r,
			i === "revision" ? " · редакция" : "",
			" ",
			/* @__PURE__ */ e("span", { children: "↗" })
		]
	});
}
function r(t, n) {
	return /* @__PURE__ */ e("button", {
		class: "link-button",
		"data-fact": t,
		children: [n, " ↗"]
	});
}
export { r as n, n as r, t };
