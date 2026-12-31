import type { Language, Piece, Studio } from "../../../../shared/setStudio";
import type { Example } from "../../../../shared/studioDisplay";

// These examples fit only the workshop's original geometry. Uploaded models
// and photos keep their own presentation, even when reusing an existing ID.
const forms = {
  "34_Kolonna_Classic": "wax", "21_Skaldne_Modern": "wax",
  "11_Ausma_Classic": "teaLight", "11_Ausma_Modern": "teaLight",
  "12_Kapa_Classic": "teaLight", "12_Kapa_Modern": "teaLight",
  "39_Rita_Classic": "lamp", "40_Prizma_Modern": "lamp",
  "35_Trilis_Classic": "tray", "36_Sturis_Modern": "tray",
  "37_Rozete_Classic": "tray", "38_Rezgis_Modern": "tray",
  "30_Ovala_Classic": "tray", "31_Mala_Modern": "tray",
  "41_Saule_Gift": "led", "42_Sils_Gift": "card", "43_Bastions_Gift": "led",
  "44_Tilts_Gift": "card", "45_Majup_Gift": "card", "46_Sirds_Gift": "rings", "47_Kopa_Gift": "twin",
  "26_Lilija_Classic": "vase", "27_Loks_Modern": "vase",
  "28_Mals_Classic": "plant", "29_Suna_Modern": "plant",
  "05_Asns_Classic": "plant", "05_Asns_Modern": "plant",
  "04_Aka_Classic": "stem", "04_Aka_Modern": "stem",
  "13_Gadi_Classic": "coaster", "13_Gadi_Modern": "coaster",
  "03_Lapa_Classic": "tea", "03_Lapa_Modern": "tea",
  "14_Vilnis_Classic": "soap", "14_Vilnis_Modern": "soap",
  "02_Meldri_Classic": "brushes", "02_Meldri_Modern": "brushes",
  "04_Vainags_Classic": "cotton", "04_Vainags_Modern": "cotton",
  "06_Laiva_Classic": "spoon", "06_Laiva_Modern": "spoon",
  "09_Kroka_Classic": "napkins", "09_Kroka_Modern": "napkins",
  "03_Dzirnas_Classic": "clips", "03_Dzirnas_Modern": "clips",
  "08_Stelles_Classic": "cables", "08_Stelles_Modern": "cables",
  "01_Kokle_Classic": "glasses", "01_Kokle_Modern": "glasses",
  "06_Sakta_Classic": "ringCard", "06_Sakta_Modern": "ringCard",
  "07_Josta_Classic": "charger", "07_Josta_Modern": "charger",
  "10_Pults_Classic": "remotes", "10_Pults_Modern": "remotes",
  "48_Daugavpils": "tray", "49_Dinaburga": "wax", "50_Varti": "card",
  "51_Valnis": "led", "52_Loki": "cables", "53_TuUnEs": "tray", "54_Roze": "wax",
  "55_Apskaviens": "card", "56_Sirsnina": "box", "57_Muziba": "lid",
  "58_Raksti": "tray", "59_Mals": "wax", "60_Cirulis": "stem", "61_Cimds": "studs",
  "62_Orbita": "tray", "63_Virpe": "wax", "64_Stabules": "pencils", "65_Vilnis": "phone",
  "66_Sirdspine": "rings", "67_Pinums": "bowl", "68_Celms": "trough", "69_Adijums": "leaves",
  "70_Bante": "pearls", "71_Meness": "grasses", "72_Sauja": "pearls", "73_Pumpurs": "vase",
  "74_Miers": "leaf", "75_Divseja": "vase", "76_Plivurs": "wax", "77_Flora": "bust",
  "78_Sapnis": "led", "79_Puskis": "led", "80_Atbalss": "vase", "81_Domas": "vase",
  "82_Skaviens": "wax",
} as const;
export type Use = Example | "lamp";
const legacy: Record<string, string> = {
  "55_Apskaviens": "55_Vestule", "57_Muziba": "57_Zieds", "60_Cirulis": "60_Vainags", "61_Cimds": "61_Pipene",
};
// The editor can restore an original file even after its URL has been replaced.
export function originalCasts() {
  return Object.keys(forms).map(id => ({ id, stem: "/sets/" + (legacy[id] || id) }));
}

export function originalExample(p: Piece): Use | undefined {
  if (!Object.hasOwn(forms, p.id) || p.model !== "/sets/" + (legacy[p.id] || p.id) + ".glb") return;
  return forms[p.id as keyof typeof forms];
}

export function exampleFor(p: Piece): Use | undefined {
  const override = p.display?.prop?.kind;
  if (override === "none") return;
  if (override) return override;
  const original = originalExample(p);
  return original === "wax" && !p.candle ? undefined : original;
}

export type Subject = Piece | Studio["presets"][number];

const column: Record<Language, number> = { en: 0, lv: 1, ru: 2, pl: 3, uk: 4 };
type Label = readonly [string, string, string, string, string];
// Plain-language product names, independent of collection and finish.
const purposes: Record<Use, Label> = {
  model: ["Accessory", "Piederums", "Аксессуар", "Dodatek", "Аксесуар"],
  wax: ["Candle", "Svece", "Свеча", "Świeca", "Свічка"],
  teaLight: ["Tealight holder", "Tējas sveces svečturis", "Подсвечник", "Świecznik na tealight", "Свічник"],
  lamp: ["Table lamp", "Galda lampa", "Настольная лампа", "Lampa stołowa", "Настільна лампа"],
  tray: ["Tray", "Paplāte", "Поднос", "Taca", "Таця"],
  keys: ["Key tray", "Atslēgu paplāte", "Поднос для ключей", "Taca na klucze", "Таця для ключів"],
  perfume: ["Vanity tray", "Kosmētikas paplāte", "Поднос для косметики", "Taca na kosmetyki", "Таця для косметики"],
  bangle: ["Jewellery tray", "Rotu paplāte", "Поднос для украшений", "Tacka na biżuterię", "Таця для прикрас"],
  glassesPen: ["Desk tray", "Galda paplāte", "Настольный поднос", "Tacka na biurko", "Настільна таця"],
  pen: ["Pen tray", "Paplāte pildspalvām", "Поднос для ручек", "Tacka na długopisy", "Таця для ручок"],
  led: ["LED tealight holder", "LED svečturis", "Подсвечник для LED-свечи", "Świecznik LED", "Свічник для LED-свічки"],
  card: ["Photo holder", "Foto turētājs", "Подставка для фото", "Stojak na zdjęcia", "Тримач для фото"],
  rings: ["Ring dish", "Gredzenu trauciņš", "Блюдце для колец", "Talerzyk na pierścionki", "Блюдце для каблучок"],
  twin: ["Double vase", "Dubultā vāze", "Двойная ваза", "Podwójny wazon", "Подвійна ваза"],
  vase: ["Vase", "Vāze", "Ваза", "Wazon", "Ваза"],
  plant: ["Planter", "Puķupods", "Кашпо", "Doniczka", "Кашпо"],
  stem: ["Bud vase", "Vāzīte vienam ziedam", "Ваза для одного цветка", "Wazon na jeden kwiat", "Ваза для однієї квітки"],
  coaster: ["Coaster", "Krūzes paliktnis", "Подставка под чашку", "Podkładka", "Підставка під чашку"],
  tea: ["Tea coaster", "Tējas paliktnis", "Подставка для чая", "Podkładka pod herbatę", "Підставка для чаю"],
  soap: ["Soap dish", "Ziepju trauks", "Мыльница", "Mydelniczka", "Мильниця"],
  brushes: ["Toothbrush holder", "Zobu suku turētājs", "Стакан для зубных щёток", "Stojak na szczoteczki", "Тримач для зубних щіток"],
  cotton: ["Cotton pad holder", "Vates plāksnīšu turētājs", "Держатель ватных дисков", "Pojemnik na płatki", "Тримач ватних дисків"],
  spoon: ["Spoon rest", "Karotes paliktnis", "Подставка для ложки", "Podstawka pod łyżkę", "Підставка для ложки"],
  napkins: ["Napkin holder", "Salvešu turētājs", "Салфетница", "Serwetnik", "Серветниця"],
  clips: ["Desk organiser", "Galda organizators", "Органайзер", "Organizer na biurko", "Органайзер"],
  cables: ["Cable organiser", "Vadu turētājs", "Держатель кабелей", "Uchwyt na kable", "Тримач кабелів"],
  glasses: ["Glasses tray", "Briļļu paliktnis", "Лоток для очков", "Tacka na okulary", "Лоток для окулярів"],
  ringCard: ["Photo and ring holder", "Foto un gredzenu turētājs", "Держатель фото и колец", "Stojak na zdjęcia i pierścionki", "Тримач фото й каблучок"],
  charger: ["Charging stand", "Uzlādes statīvs", "Подставка для зарядки", "Stojak do ładowania", "Підставка для заряджання"],
  remotes: ["Remote holder", "Pulšu turētājs", "Подставка для пультов", "Stojak na piloty", "Тримач для пультів"],
  box: ["Jewellery box", "Rotu kārbiņa", "Шкатулка", "Szkatułka", "Скринька"],
  lid: ["Box lid", "Kārbiņas vāciņš", "Крышка шкатулки", "Wieczko", "Кришка скриньки"],
  studs: ["Earring dish", "Trauciņš auskariem", "Блюдце для серёг", "Talerzyk na kolczyki", "Блюдце для сережок"],
  pencils: ["Pen holder", "Zīmuļu turētājs", "Карандашница", "Pojemnik na długopisy", "Олівниця"],
  phone: ["Phone stand", "Telefona statīvs", "Подставка для телефона", "Stojak na telefon", "Підставка для телефона"],
  bowl: ["Bowl", "Bļoda", "Чаша", "Misa", "Чаша"],
  trough: ["Pen tray", "Zīmuļu paplāte", "Лоток для ручек", "Tacka na długopisy", "Лоток для ручок"],
  leaves: ["Decorative pot", "Dekoratīvs pods", "Декоративный горшок", "Osłonka", "Декоративний горщик"],
  pearls: ["Jewellery dish", "Rotu trauks", "Чаша для украшений", "Miseczka na biżuterię", "Чаша для прикрас"],
  grasses: ["Vase", "Vāze", "Ваза", "Wazon", "Ваза"],
  leaf: ["Keepsake tray", "Rotu paplāte", "Поднос для украшений", "Tacka na biżuterię", "Таця для прикрас"],
  bust: ["Sculpture", "Skulptūra", "Скульптура", "Rzeźba", "Скульптура"],
};

export function purpose(piece: Piece, language: Language) {
  if (piece.display?.subtitle?.[language]) return piece.display.subtitle[language];
  const role = originalExample(piece) || exampleFor(piece);
  return role ? purposes[role][column[language]] : "";
}

export function pieceSubtitle(p: Piece, language: Language) {
  if (p.display?.subtitle?.[language]) return p.display.subtitle[language];
  const [, ...parts] = p.name[language].split(" · ");
  const style = parts.join(" · ");
  const name = purpose(p, language);
  if (!name) return style || p.detail[language];
  if (p.collection === "Veidoli" || !style) return name;
  return /_(Classic|Modern)$/.test(p.id) ? name + " · " + style : style;
}

// A mounted tray already demonstrates its purpose. A lid on a tray has no
// space underneath for the matching box. Both can still be viewed solo.
export function exampleAvailable(p: Piece, occupied: boolean, mounted: boolean) {
  const role = exampleFor(p);
  return !!role && role !== "lamp" && !(occupied && (p.group === "tray" || role === "tray" || role === "trough"))
    && !(mounted && (role === "lid" || role === "bust"));
}

// Object labels accompany the preview switch. Keep these out of the cart,
// which describes only the selected workshop piece, finish and candle options.
const extras = {
  keys: ["Keys", "Atslēgas", "Ключи", "Klucze", "Ключі"],
  perfume: ["Perfume & ring", "Smaržas un gredzens", "Духи и кольцо", "Perfumy i pierścionek", "Парфуми й каблучка"],
  bangle: ["Bangle & ring", "Aproce un gredzens", "Браслет и кольцо", "Bransoletka i pierścionek", "Браслет і каблучка"],
  glassesPen: ["Glasses & pen", "Brilles un pildspalva", "Очки и ручка", "Okulary i długopis", "Окуляри й ручка"],
  pen: ["Pen", "Pildspalva", "Ручка", "Długopis", "Ручка"],
  model: purposes.model,
  wax: ["Wax & wick", "Vasks un dakts", "Воск и фитиль", "Wosk i knot", "Віск і ґніт"],
  teaLight: ["Tealight", "Tējas svece", "Чайная свеча", "Podgrzewacz", "Чайна свічка"],
  led: ["LED tealight", "LED tējas svece", "LED-свеча", "Podgrzewacz LED", "LED-свічка"],
  tray: ["Jewellery", "Rotas", "Украшения", "Biżuteria", "Прикраси"],
  card: ["Photo", "Fotogrāfija", "Фотография", "Zdjęcie", "Фотографія"],
  ringCard: ["Photo & ring", "Foto un gredzens", "Фото и кольцо", "Zdjęcie i pierścionek", "Фото й каблучка"],
  rings: ["Rings", "Gredzeni", "Кольца", "Pierścionki", "Каблучки"],
  vase: ["Dried flowers", "Sausie ziedi", "Сухоцветы", "Suszone kwiaty", "Сухоцвіти"],
  plant: ["Plant", "Augs", "Растение", "Roślina", "Рослина"],
  coaster: ["Coffee cup", "Kafijas tase", "Чашка кофе", "Filiżanka kawy", "Чашка кави"],
  tea: ["Tea & teabag", "Tase un tējas maisiņš", "Чашка и чайный пакетик", "Herbata i torebka", "Чашка й чайний пакетик"],
  soap: ["Soap", "Ziepes", "Мыло", "Mydło", "Мило"],
  brushes: ["Toothbrushes", "Zobu sukas", "Зубные щётки", "Szczoteczki", "Зубні щітки"],
  cotton: ["Cotton pads", "Vates plāksnītes", "Ватные диски", "Płatki kosmetyczne", "Ватні диски"],
  spoon: ["Spoon", "Karote", "Ложка", "Łyżka", "Ложка"],
  napkins: ["Napkins", "Salvetes", "Салфетки", "Serwetki", "Серветки"],
  clips: ["Paper clips", "Saspraudes", "Скрепки", "Spinacze", "Скріпки"],
  cables: ["Cable", "Vads", "Кабель", "Kabel", "Кабель"],
  glasses: ["Glasses", "Brilles", "Очки", "Okulary", "Окуляри"],
  charger: ["Phone & cable", "Telefons un vads", "Телефон и кабель", "Telefon i kabel", "Телефон і кабель"],
  remotes: ["Remotes", "Pultis", "Пульты", "Piloty", "Пульти"],
  box: ["Ring", "Gredzens", "Кольцо", "Pierścionek", "Каблучка"],
  lid: ["Matching box", "Pieskaņota kārbiņa", "Шкатулка", "Pasująca szkatułka", "Скринька"],
  studs: ["Earrings", "Auskari", "Серьги", "Kolczyki", "Сережки"],
  pencils: ["Stationery", "Rakstāmpiederumi", "Канцелярия", "Przybory", "Канцелярія"],
  phone: ["Phone", "Telefons", "Телефон", "Telefon", "Телефон"],
  bowl: ["Nuts", "Rieksti", "Орехи", "Orzechy", "Горіхи"],
  trough: ["Pencils", "Zīmuļi", "Карандаши", "Ołówki", "Олівці"],
  leaves: ["Eucalyptus", "Eikalipts", "Эвкалипт", "Eukaliptus", "Евкаліпт"],
  pearls: ["Pearls", "Pērles", "Жемчуг", "Perły", "Перли"],
  grasses: ["Dried grasses", "Sausās smilgas", "Сухие травы", "Suszone trawy", "Сухі трави"],
  bust: ["Books", "Grāmatas", "Книги", "Książki", "Книжки"],
} satisfies Record<Exclude<Use, "twin" | "stem" | "lamp" | "leaf">, Label>;

const trayLabels: Record<string, Label> = {
  "30_Ovala_Classic": extras.perfume,
  "38_Rezgis_Modern": extras.glassesPen,
  "62_Orbita": extras.pencils,
};
export function exampleLabel(p: Piece, language: Language) {
  const role = exampleFor(p);
  if (!role || role === "lamp") return "";
  const custom = p.display?.prop?.label?.[language];
  if (custom) return custom;
  if (role === "tray") {
    const label = ["31_Mala_Modern", "36_Sturis_Modern", "48_Daugavpils"].includes(p.id) ? extras.keys : trayLabels[p.id];
    if (label) return label[column[language]];
  }
  const key = role === "twin" || role === "stem" ? "vase" : role === "leaf" ? "rings" : role;
  return extras[key][column[language]];
}
