import type { Service } from "@/types/content";

// Послуги впізнаємо за українською адресою: вона однакова для всіх мов сторінки.
const HOME = [
	"shtukaturka",
	"shpaklivka",
	"monolitni-roboty",
	"montazh-hipsokartonu",
	"ukladannya-brukivky",
	"ukladannya-parketu",
	"malyarni-roboty",
	"ozdoblennya-fasadiv",
];

const RELATED: Record<string, string[]> = {
	"vnutrishni-roboty": ["shtukaturka", "montazh-hipsokartonu", "plytochni-roboty"],
	"dorozhni-roboty": ["ukladannya-brukivky", "monolitni-roboty", "zovnishni-roboty"],
	"zovnishni-roboty": ["ozdoblennya-fasadiv", "pokrivelni-roboty", "ukladannya-brukivky"],
	"kvartyra-pid-klyuch": ["vnutrishni-roboty", "plytochni-roboty", "ukladannya-parketu"],
	"malyarni-roboty": ["shpaklivka", "shtukaturka", "pokleyka-shpaler"],
	"monolitni-roboty": ["muruvannya", "pokrivelni-roboty", "dorozhni-roboty"],
	"montazh-hipsokartonu": ["shpaklivka", "malyarni-roboty", "shtukaturka"],
	"montazh-klinkeru": ["ozdoblennya-fasadiv", "muruvannya", "plytochni-roboty"],
	muruvannya: ["monolitni-roboty", "shtukaturka", "montazh-klinkeru"],
	"ozdoblennya-fasadiv": ["montazh-klinkeru", "shtukaturka", "pokrivelni-roboty"],
	"plytochni-roboty": ["shtukaturka", "ukladannya-parketu", "montazh-hipsokartonu"],
	"pokleyka-shpaler": ["shpaklivka", "malyarni-roboty", "ukladannya-parketu"],
	"pokrivelni-roboty": ["ozdoblennya-fasadiv", "zovnishni-roboty", "monolitni-roboty"],
	"ukladannya-brukivky": ["dorozhni-roboty", "zovnishni-roboty", "monolitni-roboty"],
	"ukladannya-parketu": ["plytochni-roboty", "malyarni-roboty", "pokleyka-shpaler"],
	shpaklivka: ["shtukaturka", "malyarni-roboty", "pokleyka-shpaler"],
	shtukaturka: ["shpaklivka", "malyarni-roboty", "montazh-hipsokartonu"],
};

/** Спершу названі послуги. Якщо котрусь у CMS прибрали чи перейменували, місце займає інша. */
function pick(services: Service[], slugs: string[], count: number) {
	const preferred = slugs.flatMap((slug) => services.find(({ translations }) => translations.uk === slug) ?? []);

	return [...new Set([...preferred, ...services])].slice(0, count);
}

export const pickHomeServices = (services: Service[]) => pick(services, HOME, HOME.length);

export const pickRelatedServices = (services: Service[], current: Service) =>
	pick(
		services.filter(({ id }) => id !== current.id),
		RELATED[current.translations.uk ?? ""] ?? [],
		3
	);
