import type { FilledSections } from "@/types/content";

/** Пункти меню. Порожні розділи з'являються самі, щойно в CMS є перший запис цією мовою. */
export function getNavigation(sections: FilledSections) {
	const items = [
		{ href: "/", key: "home", visible: true },
		{ href: "/about", key: "about", visible: true },
		{ href: "/our-services", key: "services", visible: true },
		{ href: "/portfolio", key: "portfolio", visible: sections.portfolio },
		{ href: "/careers", key: "careers", visible: sections.careers },
		{ href: "/outstaffing", key: "outstaffing", visible: true },
		{ href: "/blog", key: "blog", visible: sections.blog },
		{ href: "/contact", key: "contact", visible: true },
	] as const;

	return items.filter(({ visible }) => visible);
}
