import { n as e, r as t, t as n } from "./shared-CrnPn5M3.js";
import { t as r } from "./shared-A-ns4PM4.js";
import { i, n as a } from "./shared-Cph2KoHp.js";
// web/ui/Workbar.tsx
var o;
function s(e) {
	o?.(e);
}
var c = {
	materials: "Проектные ведомости",
	services: "Закладные",
	sheets: "Все чертежи",
	masonry: "Кладка",
	roof: "Крыша"
};
function l() {
	let [{ stage: e, route: t, previous: s }, l] = i({
		stage: "model",
		route: "model",
		previous: null
	});
	a(() => (o = l, () => {
		o = void 0;
	}), []);
	let u = e ? r[e] : void 0;
	return /* @__PURE__ */ n("header", {
		class: "workbar",
		children: [
			/* @__PURE__ */ n("a", {
				class: "brand",
				href: "#work",
				children: [/* @__PURE__ */ n("b", { children: "Дом по слоям" }), /* @__PURE__ */ n("small", { children: "62–47AFL" })]
			}),
			/* @__PURE__ */ n("nav", {
				"aria-label": "Этапы строительства",
				class: "stage-nav",
				children: [/* @__PURE__ */ n("button", {
					id: "stage-picker",
					popovertarget: "stage-menu",
					children: [/* @__PURE__ */ n("small", { children: "Раздел" }), /* @__PURE__ */ n("strong", {
						id: "stage-name",
						children: u?.title ?? c[t] ?? "Дом целиком"
					})]
				}), /* @__PURE__ */ n("div", {
					id: "stage-menu",
					popover: "auto",
					children: [/* @__PURE__ */ n("a", {
						href: "#work",
						children: "Все этапы"
					}), Object.entries(r).map(([t, r]) => /* @__PURE__ */ n("a", {
						"data-stage-link": t,
						"aria-current": e === t ? "page" : void 0,
						href: t === "model" ? "#model" : "#stage/" + t,
						children: r.title
					}, t))]
				})]
			}),
			/* @__PURE__ */ n("div", {
				class: "work-actions",
				children: [
					/* @__PURE__ */ n("div", {
						id: "home-actions",
						hidden: e !== "model",
						children: [/* @__PURE__ */ n("button", {
							popovertarget: "tour-menu",
							children: "Осмотреть дом"
						}), /* @__PURE__ */ n("div", {
							id: "tour-menu",
							popover: "auto",
							children: [/* @__PURE__ */ n("button", {
								class: "button-primary",
								id: "home-tour",
								children: "Румтур"
							}), /* @__PURE__ */ n("button", {
								id: "home-flight",
								children: "Свободный полёт"
							})]
						})]
					}),
					/* @__PURE__ */ n("a", {
						id: "back-to-stage",
						href: "#" + (s || "work"),
						hidden: !!e || t === "work",
						children: s ? "К модели" : "К этапам"
					}),
					/* @__PURE__ */ n("button", {
						class: "button-primary",
						id: "open-stage-files",
						hidden: !u?.sheets,
						children: u?.action ?? "Чертежи и материалы"
					}),
					/* @__PURE__ */ n("button", {
						popovertarget: "catalog-menu",
						id: "catalog-picker",
						children: "Документы"
					}),
					/* @__PURE__ */ n("nav", {
						id: "catalog-menu",
						popover: "auto",
						"aria-label": "Каталоги проекта",
						children: [
							/* @__PURE__ */ n("button", {
								id: "stage-ledger-entry",
								hidden: !u?.sheets,
								"data-material-ledger": "stage/" + e,
								children: "Материалы этапа"
							}),
							/* @__PURE__ */ n("a", {
								href: "#sheets",
								children: "Все чертежи"
							}),
							/* @__PURE__ */ n("button", {
								"data-material-ledger": "",
								children: "Все материалы"
							}),
							/* @__PURE__ */ n("a", {
								href: "#materials",
								children: "Проектные ведомости"
							}),
							/* @__PURE__ */ n("a", {
								href: "#services",
								children: "Закладные"
							}),
							/* @__PURE__ */ n("button", {
								"data-print-foundation": !0,
								children: "Комплект Фм 1 · PDF"
							})
						]
					})
				]
			})
		]
	});
}
// web/ui/SceneSymbols.tsx
function u() {
	return /* @__PURE__ */ n("svg", {
		class: "scene-symbols",
		width: "0",
		height: "0",
		"aria-hidden": "true",
		focusable: "false",
		children: /* @__PURE__ */ n("defs", { children: [
			/* @__PURE__ */ n("symbol", {
				id: "glyph-camera",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0z" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-roof",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M2 12l10-8 10 8 M5 12v6l7 3 7-3v-6 M5 14l7 3 7-3" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-roof-off",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M2 12l10-8 10 8 M5 12v6l7 3 7-3 M3 3l18 18" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-expand",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-collapse",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M9 3v6H3 M21 9h-6V3 M15 21v-6h6 M3 15h6v6" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-measure",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 16 16 3l5 5L8 21z M13 6l3 3 M10 9l2 2 M7 12l3 3" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-labels",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 4h11l7 7-10 10-8-8z M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0z" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-iso",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-top",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 9h18v12H3z M12 2v10 M9 9l3 3 3-3" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-front",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 10l9-7 9 7v11H3z M9 21v-7h6v7" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-plus",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M4 12h16 M12 4v16" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-minus",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M4 12h16" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-reset",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M4 11a8 8 0 1 1 2 7 M4 5v6h6" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-map",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15 M15 6v15" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-exit",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M11 3H4v18h7 M9 12h13 M18 8l4 4-4 4" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-flight",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M2 14l8-3 3-8 2 1-1 7 7 3v2l-8-1-4 5-2-1 2-5-7 2z" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-walk",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M14 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0z M9 12l2-4 3 4 5 1 M12 9l-1 7-5 5 M11 16l5 5" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-door",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M6 21V3h12v18 M3 21h18 M14 12h1" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-rise",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M4 3h16 M12 21V7 M6 13l6-6 6 6" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-descend",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M4 21h16 M12 3v14 M6 11l6 6 6-6" })
			}),
			/* @__PURE__ */ n("symbol", {
				id: "glyph-speed",
				viewBox: "0 0 24 24",
				children: /* @__PURE__ */ n("path", { d: "M3 19a10 10 0 1 1 18 0H3z M12 15l5-6" })
			})
		] })
	});
}
// web/ui/ModelPage.tsx
function d() {
	return /* @__PURE__ */ n("section", {
		id: "page-model",
		class: "page",
		children: /* @__PURE__ */ n("div", {
			class: "model-layout",
			children: [
				/* @__PURE__ */ n("aside", {
					class: "layers-panel",
					children: [
						/* @__PURE__ */ n("h1", { children: "Конструкции" }),
						/* @__PURE__ */ n("div", {
							class: "preset-group",
							children: [
								/* @__PURE__ */ n("details", {
									class: "preset-family",
									children: [
										/* @__PURE__ */ n("summary", { children: "Дом и этажи" }),
										/* @__PURE__ */ n("button", {
											class: "preset active",
											"data-mode": "house",
											children: "Дом целиком"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "floor1",
											children: "1-й этаж с проёмами"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "masonry3d",
											children: "Кладка · оба этажа"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "floor2",
											children: "2-й этаж · мансарда"
										})
									]
								}),
								/* @__PURE__ */ n("details", {
									class: "preset-family",
									children: [
										/* @__PURE__ */ n("summary", { children: "Фундамент" }),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "foundation",
											children: "Фундамент"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "foundation-stack",
											children: "Фундамент · порядок слоёв"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "rebar",
											children: "Арматура · вся плита"
										})
									]
								}),
								/* @__PURE__ */ n("details", {
									class: "preset-family",
									children: [
										/* @__PURE__ */ n("summary", { children: "Сечения фундамента" }),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "section-field",
											children: "Плита · сечение 1–1"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "section-external",
											children: "Наружный ростверк · 2–2"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "section-edge",
											children: "Край плиты · 3–3"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "section-internal",
											children: "Внутренний ростверк · 4–4"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "lap",
											children: "Нахлёст Ø12"
										})
									]
								}),
								/* @__PURE__ */ n("details", {
									class: "preset-family",
									children: [
										/* @__PURE__ */ n("summary", { children: "Крыша" }),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "frame",
											children: "Каркас кровли"
										}),
										/* @__PURE__ */ n("button", {
											class: "preset",
											"data-mode": "roof",
											children: "Кровля по размерам"
										})
									]
								}),
								/* @__PURE__ */ n("button", {
									class: "preset",
									"data-mode": "stairs",
									children: "Перекрытие и лестница"
								}),
								/* @__PURE__ */ n("button", {
									class: "preset",
									"data-mode": "services3d",
									children: "Трубы · вода, канализация и газ"
								})
							]
						}),
						/* @__PURE__ */ n("details", {
							class: "desk-group layer-settings",
							children: [
								/* @__PURE__ */ n("summary", { children: "Видимость и прозрачность" }),
								/* @__PURE__ */ n("div", { id: "layers" }),
								/* @__PURE__ */ n("button", {
									id: "xray",
									class: "wide secondary",
									children: "Просветить бетон"
								}),
								/* @__PURE__ */ n("button", {
									id: "isolate-foundation",
									class: "wide quiet",
									children: "Показать только фундамент"
								}),
								/* @__PURE__ */ n("div", { class: "panel-divider" }),
								/* @__PURE__ */ n("label", {
									class: "control",
									children: [
										"Разнести слои ",
										/* @__PURE__ */ n("output", {
											id: "explode-value",
											children: "0 мм"
										}),
										/* @__PURE__ */ n("input", {
											id: "explode",
											type: "range",
											min: "0",
											max: "1500",
											value: "0",
											step: "50"
										})
									]
								}),
								/* @__PURE__ */ n("label", {
									class: "control",
									children: [
										"Горизонтальный срез ",
										/* @__PURE__ */ n("output", {
											id: "cut-value",
											children: "выкл."
										}),
										/* @__PURE__ */ n("input", {
											id: "cut",
											type: "range",
											min: "-1300",
											max: "11000",
											value: "11000",
											step: "10"
										})
									]
								}),
								/* @__PURE__ */ n("p", {
									class: "tiny muted",
									children: "Срез снимает верхние части. Разнос — только способ просмотра."
								})
							]
						})
					]
				}),
				/* @__PURE__ */ n("div", {
					class: "scene-column",
					children: [
						/* @__PURE__ */ n("div", {
							class: "compact-controls",
							children: [
								/* @__PURE__ */ n("label", {
									class: "sr-only",
									for: "compact-mode",
									children: "Режим модели"
								}),
								/* @__PURE__ */ n("select", { id: "compact-mode" }),
								/* @__PURE__ */ n("button", {
									id: "show-layers",
									"aria-haspopup": "dialog",
									children: "Слои"
								}),
								/* @__PURE__ */ n("button", {
									id: "show-inspector",
									"aria-haspopup": "dialog",
									children: "Объект"
								})
							]
						}),
						/* @__PURE__ */ n("div", {
							class: "scene-header",
							children: [/* @__PURE__ */ n("div", { children: [/* @__PURE__ */ n("div", {
								class: "eyebrow",
								id: "scene-kicker",
								children: "ФУНДАМЕНТ / Фм 1"
							}), /* @__PURE__ */ n("h2", {
								id: "scene-title",
								children: "Основа дома"
							})] }), /* @__PURE__ */ n("span", {
								class: "status amber",
								id: "scene-status",
								children: "Обзорный эскиз"
							})]
						}),
						/* @__PURE__ */ n("div", {
							id: "foundation-study",
							hidden: !0
						}),
						/* @__PURE__ */ n("div", {
							class: "viewport",
							id: "viewport",
							children: [
								/* @__PURE__ */ n("canvas", {
									id: "scene",
									tabIndex: 0,
									"aria-label": "Интерактивная 3D-модель дома"
								}),
								/* @__PURE__ */ n("div", {
									id: "world-labels",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ n("ol", {
									id: "stack-key",
									"aria-label": "Слои фундамента сверху вниз",
									hidden: !0
								}),
								/* @__PURE__ */ n("div", {
									class: "view-tools",
									"aria-label": "Инструменты сцены",
									children: [
										/* @__PURE__ */ n("button", {
											id: "roof-cover-toggle",
											type: "button",
											"aria-label": "Скрыть покрытие крыши",
											"aria-pressed": "false",
											hidden: !0,
											children: "Скрыть покрытие"
										}),
										/* @__PURE__ */ n("button", {
											id: "scene-label-toggle",
											type: "button",
											"aria-pressed": "false",
											children: "Подписи"
										}),
										/* @__PURE__ */ n("details", {
											id: "camera-angles",
											children: [/* @__PURE__ */ n("summary", { children: "Камера" }), /* @__PURE__ */ n("div", {
												id: "camera-menu",
												children: [
													/* @__PURE__ */ n("button", {
														id: "view-iso",
														title: "Аксонометрия",
														children: "3D"
													}),
													/* @__PURE__ */ n("button", {
														id: "view-top",
														children: "Сверху"
													}),
													/* @__PURE__ */ n("button", {
														id: "view-front",
														children: "Сбоку"
													})
												]
											})]
										}),
										/* @__PURE__ */ n("button", {
											id: "zoom-in",
											title: "Приблизить",
											"aria-label": "Приблизить",
											children: "+"
										}),
										/* @__PURE__ */ n("button", {
											id: "zoom-out",
											title: "Отдалить",
											"aria-label": "Отдалить",
											children: "−"
										}),
										/* @__PURE__ */ n("button", {
											id: "view-reset",
											title: "Сбросить камеру",
											"aria-label": "Сбросить камеру",
											children: "↺"
										}),
										/* @__PURE__ */ n("button", {
											id: "fullscreen",
											title: "На весь экран",
											"aria-label": "На весь экран",
											"aria-pressed": "false",
											children: "⛶"
										})
									]
								}),
								/* @__PURE__ */ n("div", {
									id: "walk-overlay",
									class: "walk-overlay",
									hidden: !0,
									children: [
										/* @__PURE__ */ n("div", {
											id: "flight-status",
											hidden: !0,
											children: [/* @__PURE__ */ n("strong", { children: "Свободный полёт" }), /* @__PURE__ */ n("span", {
												id: "flight-altitude",
												title: "Отметка камеры относительно нуля модели"
											})]
										}),
										/* @__PURE__ */ n("div", {
											class: "walk-top",
											children: [
												/* @__PURE__ */ n("label", {
													class: "sr-only",
													for: "viewport-room",
													children: "Переход к помещению"
												}),
												/* @__PURE__ */ n("select", { id: "viewport-room" }),
												/* @__PURE__ */ n("button", {
													id: "tour-plan-open",
													"aria-haspopup": "dialog",
													children: "План"
												}),
												/* @__PURE__ */ n("button", {
													id: "switch-travel",
													children: "В полёт"
												}),
												/* @__PURE__ */ n("button", {
													id: "viewport-exit-tour",
													children: "Выйти"
												})
											]
										}),
										/* @__PURE__ */ n("div", {
											class: "walk-pad",
											role: "group",
											"aria-label": "Движение по сцене",
											children: [
												/* @__PURE__ */ n("button", {
													"data-walk-key": "w",
													"aria-label": "Вперёд",
													children: "↑"
												}),
												/* @__PURE__ */ n("button", {
													"data-walk-key": "a",
													"aria-label": "Влево",
													children: "←"
												}),
												/* @__PURE__ */ n("button", {
													"data-walk-key": "s",
													"aria-label": "Назад",
													children: "↓"
												}),
												/* @__PURE__ */ n("button", {
													"data-walk-key": "d",
													"aria-label": "Вправо",
													children: "→"
												})
											]
										}),
										/* @__PURE__ */ n("div", {
											id: "flight-controls",
											hidden: !0,
											children: [
												/* @__PURE__ */ n("label", {
													"data-scene-icon": "speed",
													title: "Скорость полёта",
													children: [
														/* @__PURE__ */ n("svg", {
															"aria-hidden": "true",
															children: /* @__PURE__ */ n("use", { href: "#glyph-speed" })
														}),
														/* @__PURE__ */ n("span", {
															class: "sr-only",
															children: "Скорость полёта"
														}),
														/* @__PURE__ */ n("select", {
															id: "flight-speed",
															children: [
																/* @__PURE__ */ n("option", {
																	value: "0.5",
																	children: "×0,5"
																}),
																/* @__PURE__ */ n("option", {
																	value: "1",
																	selected: !0,
																	children: "×1"
																}),
																/* @__PURE__ */ n("option", {
																	value: "2",
																	children: "×2"
																})
															]
														})
													]
												}),
												/* @__PURE__ */ n("button", {
													"data-walk-key": "pageup",
													"aria-label": "Лететь вверх",
													title: "Лететь вверх · Page Up",
													children: "Вверх"
												}),
												/* @__PURE__ */ n("button", {
													"data-walk-key": "pagedown",
													"aria-label": "Лететь вниз",
													title: "Лететь вниз · Page Down",
													children: "Вниз"
												})
											]
										}),
										/* @__PURE__ */ n("button", {
											id: "viewport-interact",
											class: "walk-interact",
											children: "Открыть / закрыть"
										}),
										/* @__PURE__ */ n("span", {
											id: "walk-help",
											class: "walk-look-hint",
											children: "Тяните по сцене, чтобы осмотреться"
										}),
										/* @__PURE__ */ n("span", {
											id: "flight-help",
											hidden: !0
										})
									]
								}),
								/* @__PURE__ */ n("dialog", {
									id: "tour-plan",
									"aria-labelledby": "tour-plan-title",
									children: [
										/* @__PURE__ */ n("header", { children: [/* @__PURE__ */ n("h2", {
											id: "tour-plan-title",
											children: "План румтура"
										}), /* @__PURE__ */ n("button", {
											id: "tour-plan-close",
											"aria-label": "Закрыть план",
											children: "Закрыть"
										})] }),
										/* @__PURE__ */ n("div", {
											class: "tour-floor-picker",
											role: "group",
											"aria-label": "Этаж плана",
											children: [/* @__PURE__ */ n("button", {
												"data-tour-floor": "1",
												children: "Первый этаж"
											}), /* @__PURE__ */ n("button", {
												"data-tour-floor": "2",
												children: "Мансарда"
											})]
										}),
										/* @__PURE__ */ n("div", {
											class: "tour-plan-body",
											children: [/* @__PURE__ */ n("svg", {
												id: "tour-map",
												role: "group",
												"aria-label": "Выбор помещения на плане"
											}), /* @__PURE__ */ n("div", {
												id: "tour-room-list",
												"aria-label": "Помещения этажа"
											})]
										}),
										/* @__PURE__ */ n("footer", { children: /* @__PURE__ */ n("button", {
											id: "tour-entry",
											children: "Вернуться к входу"
										}) })
									]
								}),
								/* @__PURE__ */ n("div", {
									class: "viewport-top",
									children: /* @__PURE__ */ n("span", {
										class: "status pale",
										id: "scene-scale",
										children: "Геометрия — мм / отметки — м"
									})
								}),
								/* @__PURE__ */ n("div", {
									class: "axis-key",
									children: [
										/* @__PURE__ */ n("b", { children: "Z" }),
										" ↑",
										/* @__PURE__ */ n("span", { children: "X →" }),
										/* @__PURE__ */ n("span", { children: "Y ↗" }),
										/* @__PURE__ */ n("small", { children: "локальные оси / север не задан" })
									]
								}),
								/* @__PURE__ */ n("div", {
									class: "scene-help",
									id: "scene-help",
									children: "ЛКМ — вращать · Shift / ПКМ — двигать · колесо — масштаб"
								}),
								/* @__PURE__ */ n("div", {
									id: "render-error",
									class: "render-error",
									hidden: !0
								})
							]
						}),
						/* @__PURE__ */ n("div", {
							class: "scene-notice",
							id: "scene-notice"
						}),
						/* @__PURE__ */ n("div", {
							id: "experience-tools",
							class: "experience-tools"
						}),
						/* @__PURE__ */ n("div", {
							id: "combined-courses",
							class: "combined-courses scene-course-controls",
							hidden: !0
						}),
						/* @__PURE__ */ n("div", {
							id: "rebar-tools",
							class: "rebar-tools",
							hidden: !0
						}),
						/* @__PURE__ */ n("div", {
							id: "stair-tools",
							class: "rebar-tools stair-tools",
							hidden: !0
						}),
						/* @__PURE__ */ n("div", {
							id: "frame-tools",
							class: "rebar-tools stair-tools",
							hidden: !0
						}),
						/* @__PURE__ */ n("div", {
							class: "summary-strip",
							children: [
								/* @__PURE__ */ n("button", {
									"data-fact": "foundation.concrete.quantity",
									children: [
										/* @__PURE__ */ n("small", { children: "Бетон В25 W6 F150" }),
										/* @__PURE__ */ n("strong", {}),
										/* @__PURE__ */ n("span", { children: "Фм 1 · КЖ-4 ↗" })
									]
								}),
								/* @__PURE__ */ n("button", {
									"data-fact": "foundation.blinding.quantity",
									children: [
										/* @__PURE__ */ n("small", { children: "Подготовка В10" }),
										/* @__PURE__ */ n("strong", {}),
										/* @__PURE__ */ n("span", { children: "Отдельная смесь ↗" })
									]
								}),
								/* @__PURE__ */ n("button", {
									"data-fact": "foundation.Фм1.steel_kg_total",
									children: [
										/* @__PURE__ */ n("small", { children: "Арматура Фм 1" }),
										/* @__PURE__ */ n("strong", {}),
										/* @__PURE__ */ n("span", { children: "5% уже учтены ↗" })
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ n("aside", {
					class: "inspector",
					id: "inspector"
				})
			]
		})
	});
}
// web/ui/Dialogs.tsx
function f() {
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n("dialog", {
			id: "panel-dialog",
			"aria-labelledby": "panel-title",
			children: [/* @__PURE__ */ n("div", {
				class: "dialog-head",
				children: [/* @__PURE__ */ n("h2", {
					id: "panel-title",
					children: "Слои и режимы"
				}), /* @__PURE__ */ n("button", {
					id: "panel-close",
					class: "icon-button",
					"aria-label": "Закрыть панель",
					children: "×"
				})]
			}), /* @__PURE__ */ n("div", { id: "panel-body" })]
		}),
		/* @__PURE__ */ n("dialog", {
			id: "source-dialog",
			children: [/* @__PURE__ */ n("div", {
				class: "dialog-head",
				children: [/* @__PURE__ */ n("div", { children: [/* @__PURE__ */ n("div", {
					class: "eyebrow",
					id: "dialog-kicker",
					children: "Источник"
				}), /* @__PURE__ */ n("h2", { id: "dialog-title" })] }), /* @__PURE__ */ n("button", {
					id: "dialog-close",
					class: "icon-button",
					"aria-label": "Закрыть",
					children: "×"
				})]
			}), /* @__PURE__ */ n("div", { id: "dialog-body" })]
		}),
		/* @__PURE__ */ n("dialog", {
			id: "sheet-dialog",
			"aria-labelledby": "sheet-title",
			children: [/* @__PURE__ */ n("div", {
				class: "dialog-head",
				children: [/* @__PURE__ */ n("div", { children: [/* @__PURE__ */ n("div", {
					class: "eyebrow",
					id: "sheet-kicker"
				}), /* @__PURE__ */ n("h2", { id: "sheet-title" })] }), /* @__PURE__ */ n("button", {
					class: "button-primary",
					id: "sheet-back",
					autofocus: !0,
					children: "К карточке"
				})]
			}), /* @__PURE__ */ n("div", { id: "sheet-body" })]
		}),
		/* @__PURE__ */ n("div", {
			id: "toast",
			role: "status",
			"aria-live": "polite"
		})
	] });
}
// web/ui/Workspace.tsx
function p({ offline: t }) {
	return /* @__PURE__ */ n(e, { children: [
		/* @__PURE__ */ n(l, {}),
		/* @__PURE__ */ n("main", { children: [
			/* @__PURE__ */ n(u, {}),
			/* @__PURE__ */ n("section", {
				id: "page-work",
				class: "page",
				children: /* @__PURE__ */ n("div", {
					class: "work-start",
					children: [
						/* @__PURE__ */ n("h1", { children: "Выберите этап работ" }),
						/* @__PURE__ */ n("nav", {
							id: "work-stages",
							"aria-label": "Этапы работ",
							children: Object.entries(r).filter(([e]) => e !== "model").map(([e, t]) => /* @__PURE__ */ n("a", {
								href: "#stage/" + e,
								children: t.title
							}, e))
						}),
						/* @__PURE__ */ n("div", {
							class: "work-shortcuts",
							children: [
								/* @__PURE__ */ n("a", {
									href: "#sheets",
									children: "Все чертежи"
								}),
								/* @__PURE__ */ n("button", {
									class: "link-button",
									"data-material-ledger": "",
									children: "Материалы"
								}),
								/* @__PURE__ */ n("a", {
									href: "#model",
									children: "Модель дома"
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ n(d, {}),
			/* @__PURE__ */ n("section", {
				id: "page-materials",
				class: "page content-page"
			}),
			/* @__PURE__ */ n("section", {
				id: "page-services",
				class: "page content-page"
			}),
			/* @__PURE__ */ n("section", {
				id: "page-masonry",
				class: "page content-page"
			}),
			/* @__PURE__ */ n("section", {
				id: "page-roof",
				class: "page",
				children: [/* @__PURE__ */ n("div", { id: "roof-scene-mount" }), /* @__PURE__ */ n("div", {
					id: "roof-reference",
					class: "content-page"
				})]
			}),
			/* @__PURE__ */ n("section", {
				id: "page-sheets",
				class: "page content-page"
			})
		] }),
		t && /* @__PURE__ */ n("nav", {
			class: "tabs",
			"aria-label": "Разделы проекта",
			children: [
				/* @__PURE__ */ n("button", {
					"data-tab": "model",
					class: "active",
					children: /* @__PURE__ */ n("span", { children: "3D-модель" })
				}),
				/* @__PURE__ */ n("button", {
					"data-tab": "materials",
					children: /* @__PURE__ */ n("span", { children: "Материалы" })
				}),
				/* @__PURE__ */ n("button", {
					"data-tab": "services",
					children: /* @__PURE__ */ n("span", { children: "Закладные" })
				}),
				/* @__PURE__ */ n("button", {
					"data-tab": "masonry",
					children: /* @__PURE__ */ n("span", { children: "Кладка" })
				}),
				/* @__PURE__ */ n("button", {
					"data-tab": "roof",
					children: /* @__PURE__ */ n("span", { children: "Крыша" })
				}),
				/* @__PURE__ */ n("button", {
					"data-tab": "sheets",
					children: /* @__PURE__ */ n("span", { children: "Листы" })
				})
			]
		}),
		/* @__PURE__ */ n(f, {})
	] });
}
// web/ui/main.tsx
function m(e, i) {
	window.HouseUI = {
		navigate: s,
		constructionStages: r,
		pages: e
	};
	let a = document.getElementById("pages-mount"), { catalog: o } = a.dataset;
	async function c(e, r) {
		try {
			let i = await fetch(e);
			if (!i.ok) throw Error(`HTTP ${i.status}: ${i.url}`);
			let o = document.createElement("script");
			o.id = "project-data", o.type = "application/json", o.textContent = await i.text(), document.body.append(o), t(/* @__PURE__ */ n(p, { offline: !1 }), a), await r();
		} catch (e) {
			console.error(e), t(/* @__PURE__ */ n("p", {
				class: "workspace-loading",
				role: "alert",
				children: [
					"Просмотрщик не загрузился.",
					" ",
					/* @__PURE__ */ n("button", {
						onClick: () => location.reload(),
						children: "Повторить"
					})
				]
			}), a);
		} finally {
			document.getElementById("initial-loading")?.remove(), a.setAttribute("aria-busy", "false");
		}
	}
	o && i ? c(o, i) : t(/* @__PURE__ */ n(p, { offline: !0 }), a);
}
// web/ui/hosted.ts
m(void 0, () => import("./workspace-DqUaxI30.js").then((e) => e.t));
