"use client";

import { languages } from "@/config/languages";
import { usePathname } from "@/i18n/navigation";
import { getLocalizedHref, isLanguageChosen, rememberLanguageChoice } from "@/lib/languageChoice";
import { X } from "lucide-react";
import { useLocale } from "next-intl";
import { useState, useSyncExternalStore } from "react";

const getBrowserLanguage = () =>
	isLanguageChosen()
		? undefined
		: navigator.languages.map((tag) => tag.slice(0, 2).toLowerCase()).find((tag) => languages.some(({ code }) => code === tag));

const subscribe = () => () => {};

/** Пропонує мову браузера, якщо сторінка іншою. Сама нікого не перекидає. */
export function LanguageHint() {
	const locale = useLocale();
	const pathname = usePathname();
	const [isClosed, setIsClosed] = useState(false);
	const browserLanguage = useSyncExternalStore(subscribe, getBrowserLanguage, () => undefined);
	const language = languages.find(({ code }) => code === browserLanguage && code !== locale);

	if (!language || isClosed) return null;

	return (
		<div
			lang={language.code}
			className="flex items-center justify-center gap-3 bg-secondary py-2 pr-2 pl-4 text-sm font-medium text-white max-md:justify-between"
		>
			<span>{language.hint}</span>
			<span className="flex items-center gap-1">
				<button
					type="button"
					className="cursor-pointer rounded-full bg-white px-4 py-1.5 font-semibold text-secondary"
					onClick={() => {
						rememberLanguageChoice();
						window.location.assign(getLocalizedHref(pathname, language.code));
					}}
				>
					{language.switchTo}
				</button>
				<button
					type="button"
					aria-label={language.close}
					className="flex size-9 cursor-pointer items-center justify-center"
					onClick={() => {
						rememberLanguageChoice();
						setIsClosed(true);
					}}
				>
					<X className="size-5" aria-hidden />
				</button>
			</span>
		</div>
	);
}
