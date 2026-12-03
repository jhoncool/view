// web/ui/stages.ts
var e = {
	model: {
		title: "Дом целиком",
		scenes: ["house"]
	},
	foundation: {
		title: "Фундамент и закладные",
		action: "Выбрать конструкцию или гильзу",
		scenes: [
			"foundation",
			"foundation-stack",
			"rebar",
			"section-field",
			"section-external",
			"section-edge",
			"section-internal",
			"lap",
			"services3d"
		],
		sheets: [
			[
				"house_2",
				7,
				"revision"
			],
			["house_2", 8],
			[
				"house_2",
				9,
				"revision"
			],
			[
				"house_2",
				10,
				"revision"
			],
			[
				"house_2",
				11,
				"revision"
			],
			[
				"embeds",
				1,
				"revision"
			]
		],
		materials: [["foundation.concrete.quantity", "Бетон В25"], ["foundation.blinding.quantity", "Подготовка В10"]]
	},
	masonry: {
		title: "Кладка и перемычки",
		action: "Выбрать стену или перемычку",
		scenes: [
			"floor1",
			"floor2",
			"masonry3d"
		],
		sheets: [
			["house_1", 3],
			["house_1", 4],
			["house_1", 5],
			["house_1", 6],
			["house_1", 7],
			...[
				1,
				2,
				3,
				4,
				5,
				15,
				16,
				17,
				18,
				19
			].map((e) => ["house_2", e]),
			...[
				20,
				21,
				22
			].map((e) => ["house_1", e])
		],
		materials: [
			["masonry.appendix.block_length", "Длина блока"],
			["masonry.appendix.joint_range", "Клеевой шов"],
			["masonry.reinforcement.bar_diameter", "Кладочная арматура"]
		]
	},
	slab: {
		title: "Перекрытие и лестница",
		action: "Открыть плиту или лестницу",
		scenes: ["stairs"],
		sheets: [
			["house_2", 12],
			["house_2", 13],
			["house_2", 14],
			["house_2", 15],
			["house_2", 20]
		],
		materials: [["slab.Пм1.concrete.quantity", "Бетон Пм 1 по спецификации"]]
	},
	roof: {
		title: "Крыша",
		action: "Выбрать узел крыши",
		scenes: ["frame", "roof"],
		sheets: [
			...[
				9,
				10,
				11,
				12,
				23
			].map((e) => ["house_1", e]),
			["house_2", 15],
			["house_2", 21],
			["house_2", 22],
			["house_2", 23],
			["house_2", 24]
		],
		materials: [["roof.osb.thickness", "Настил OSB-3"], ["roof.insulation_thickness", "Утепление между стропилами"]]
	},
	networks: {
		title: "Инженерные сети",
		action: "Найти сеть или прибор",
		scenes: ["services3d"],
		sheets: [
			["embeds", 1],
			...[
				3,
				4,
				5,
				20,
				21,
				22
			].map((e) => ["house_1", e]),
			["house_2", 7]
		],
		materials: []
	},
	facade: {
		title: "Фасады, окна и двери",
		action: "Найти окно или дверь",
		scenes: [
			"house",
			"floor1",
			"floor2"
		],
		sheets: [
			13,
			14,
			15,
			16,
			17,
			18,
			19
		].map((e) => ["house_1", e]),
		materials: []
	},
	interiors: {
		title: "Помещения и отделка",
		action: "Выбрать помещение",
		scenes: ["floor1", "floor2"],
		sheets: [
			4,
			5,
			8,
			17
		].map((e) => ["house_1", e]),
		materials: []
	}
};
export { e as t };
