"use client";

import { contactFormId, phoneHref, siteContact, whatsappHref } from "@/config/site-contact";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const itemClassName = "flex h-12 min-w-0 items-center justify-center rounded-2xl px-2 text-[15px] font-bold";

/** Кнопки зв'язку, які на телефоні завжди внизу екрана. Під час набору ховаються, щоб не заступати поле. */
export function MobileContactBar() {
	const t = useTranslations("ContactActions");
	const [isTyping, setIsTyping] = useState(false);

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const update = () => {
			const isField = !!document.activeElement?.matches("input, textarea, select");

			clearTimeout(timer);
			// Повертаємо із затримкою: інакше панель з'являється під пальцем, і торкання галочки чи кнопки форми пропадає.
			timer = setTimeout(() => setIsTyping(isField), isField ? 0 : 400);
		};

		document.addEventListener("focusin", update);
		document.addEventListener("focusout", update);

		return () => {
			clearTimeout(timer);
			document.removeEventListener("focusin", update);
			document.removeEventListener("focusout", update);
		};
	}, []);

	return (
		<>
			{/* Місце під панель, щоб вона не закривала кінець підвалу. */}
			<div className="h-20 md:hidden" aria-hidden />
			<nav
				aria-label={t("barLabel")}
				className={cn(
					"fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-2 border-t border-border bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(0_0_0/0.07)] md:hidden",
					isTyping && "hidden"
				)}
			>
				<a href={phoneHref(siteContact.phones.sk)} className={cn(itemClassName, "bg-secondary text-white")}>
					{t("call")}
				</a>
				<a
					href={whatsappHref}
					target="_blank"
					rel="noopener noreferrer"
					className={cn(itemClassName, "bg-green-100 text-green-800")}
				>
					WhatsApp
				</a>
				<Link
					href={{ pathname: "/contact", hash: contactFormId }}
					className={cn(itemClassName, "bg-primary text-white")}
					onClick={(event) => {
						const form = document.getElementById(contactFormId);
						if (!form) return;

						event.preventDefault();
						form.scrollIntoView({ behavior: "smooth" });
					}}
				>
					{t("request")}
				</Link>
			</nav>
		</>
	);
}
