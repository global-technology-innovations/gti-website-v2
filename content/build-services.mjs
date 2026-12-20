// Збирає content/services.json з content/services/<мова>.md і перевіряє, що всі мови повні.
// Запуск: node content/build-services.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const photos = join(here, "photos");
const LOCALES = ["uk", "sk", "cs", "en", "de", "fr"];
const HEADINGS = {
	uk: ["Що ми робимо", "Корисно знати"],
	sk: ["Čo zabezpečíme", "Dobré vedieť"],
	cs: ["Co zajistíme", "Dobré vědět"],
	en: ["What we do", "Good to know"],
	de: ["Das übernehmen wir", "Gut zu wissen"],
	fr: ["Ce que nous faisons", "Bon à savoir"],
};
// Фото з content/photos. Чи можна їх публікувати: docs/audit/05-photo-rights.md (не в git).
const IMAGES = {
	putty: "service-putty.jpg",
	plaster: "service-plaster.jpg",
	monolithic: "service-monolithic.jpg",
	drywall: "service-drywall.jpg",
	paving: "service-paving.jpg",
	parquet: "service-parquet.jpg",
	painting: "service-painting.jpg",
	facade: "service-facade.jpg",
	tiling: "22_e4b9239039.jpg",
	masonry: "service-masonry.jpg",
	clinker: "service-clinker.jpg",
	roofing: "service-roofing.jpg",
	wallpaper: "Leopolis_18_scaled_jpg_eae5d8a30b.webp",
	interior: "9_0a6e62b461.jpg",
	exterior: "117_768x575_98a57e75e8.jpg",
	roads: "service-roads.jpg",
	turnkey: "6_bfcd6180e3.jpg",
};

const text = (t) => [{ type: "text", text: t }];
const paragraph = (t) => ({ type: "paragraph", children: text(t) });
const heading = (t) => ({ type: "heading", level: 2, children: text(t) });

function parse(locale) {
	const source = readFileSync(join(here, "services", `${locale}.md`), "utf8");
	return source
		.split(/^## /m)
		.slice(1)
		.map((chunk) => {
			const [title, ...rest] = chunk.trim().split("\n");
			const meta = {};
			const body = [];
			for (const line of rest) {
				const match = body.length === 0 && line.match(/^(id|slug|short): (.+)$/);
				if (match) meta[match[1]] = match[2].trim();
				else if (line.trim()) body.push(line.trim());
			}
			const items = body.filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
			const paragraphs = body.filter((l) => !l.startsWith("- "));
			if (!meta.id || !meta.slug || !meta.short || paragraphs.length !== 2 || items.length < 4) {
				throw new Error(`${locale}: неповна послуга «${title}»`);
			}
			const [whatWeDo, goodToKnow] = HEADINGS[locale];
			return {
				id: meta.id,
				entry: {
					title: title.trim(),
					slug: meta.slug,
					shortDescription: meta.short,
					description: [
						paragraph(paragraphs[0]),
						heading(whatWeDo),
						{
							type: "list",
							format: "unordered",
							children: items.map((i) => ({ type: "list-item", children: text(i) })),
						},
						heading(goodToKnow),
						paragraph(paragraphs[1]),
					],
				},
			};
		});
}

const parsed = Object.fromEntries(LOCALES.map((l) => [l, parse(l)]));
const ids = parsed.uk.map((s) => s.id);

for (const locale of LOCALES) {
	const own = parsed[locale];
	if (own.map((s) => s.id).join() !== ids.join()) throw new Error(`${locale}: інший набір або порядок послуг`);
	const slugs = own.map((s) => s.entry.slug);
	if (new Set(slugs).size !== slugs.length) throw new Error(`${locale}: slug повторюється`);
	for (const { entry } of own) {
		if (!/^[a-z0-9-]+$/.test(entry.slug)) throw new Error(`${locale}: некоректний slug ${entry.slug}`);
		if (entry.shortDescription.length > 160) console.warn(`${locale}: довгий опис (${entry.shortDescription.length}) ${entry.slug}`);
	}
}

const services = ids.map((id, index) => {
	const file = IMAGES[id];
	if (!existsSync(join(photos, file))) throw new Error(`Немає фото ${file}`);
	return {
		id,
		image: file,
		locales: Object.fromEntries(LOCALES.map((l) => [l, parsed[l][index].entry])),
	};
});

writeFileSync(join(here, "services.json"), JSON.stringify(services, null, "\t") + "\n");
console.log(`Готово: ${services.length} послуг × ${LOCALES.length} мов = ${services.length * LOCALES.length} записів`);
