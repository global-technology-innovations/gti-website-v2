import type { AppLocale } from "./site";

interface Language {
	code: AppLocale;
	flag: string;
	shortName: string;
	/** Підказка відвідувачу, чий браузер налаштовано цією мовою. Тому текст завжди нею, а не мовою сторінки. */
	hint: string;
	switchTo: string;
	close: string;
}

export const languages: Language[] = [
	{ code: "uk", flag: "ua", shortName: "UA", hint: "Ця сторінка є українською", switchTo: "Перейти", close: "Закрити" },
	{ code: "sk", flag: "sk", shortName: "SK", hint: "Táto stránka je aj po slovensky", switchTo: "Prepnúť", close: "Zavrieť" },
	{ code: "cs", flag: "cz", shortName: "CZ", hint: "Tato stránka je i v češtině", switchTo: "Přepnout", close: "Zavřít" },
	{ code: "de", flag: "de", shortName: "DE", hint: "Diese Seite gibt es auch auf Deutsch", switchTo: "Wechseln", close: "Schließen" },
	{ code: "fr", flag: "fr", shortName: "FR", hint: "Cette page existe aussi en français", switchTo: "Changer", close: "Fermer" },
	{ code: "en", flag: "gb", shortName: "EN", hint: "This page is also available in English", switchTo: "Switch", close: "Close" },
];
