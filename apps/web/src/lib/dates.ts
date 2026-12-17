import { format } from "date-fns";
import { cs, de, enUS, fr, sk, uk, type Locale } from "date-fns/locale";

const dateLocales: Record<string, Locale> = { uk, sk, cs, en: enUS, de, fr };

// Дати з CMS не мають часового поясу, тому беремо полудень: день не зсунеться ніде.
const parse = (value: string) => new Date(`${value.slice(0, 10)}T12:00:00`);

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export function formatDay(value: string, locale: string) {
	return format(parse(value), "d MMMM yyyy", { locale: dateLocales[locale] ?? uk });
}

export function formatPeriod(start: string | null, end: string | null, locale: string) {
	const months = [start, end]
		.filter((value): value is string => Boolean(value))
		.map((value) => capitalize(format(parse(value), "LLLL yyyy", { locale: dateLocales[locale] ?? uk })));

	return [...new Set(months)].join(" – ");
}
