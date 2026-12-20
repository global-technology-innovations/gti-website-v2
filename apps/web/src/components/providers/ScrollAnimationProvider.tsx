"use client";

import { useEffect } from "react";

const ANIMATION_SELECTOR = ".animate-slide-left, .animate-slide-up, .animate-slide-bottom, .animate-slide-right";

/** Ховає до появи лише те, що нижче екрана. Видиме не чіпає, тому перший екран не блимає. */
export function ScrollAnimationProvider() {
	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const intersectionObserver = new IntersectionObserver(
			(entries) => {
				for (const { isIntersecting, target } of entries) {
					if (!isIntersecting) continue;

					target.classList.replace("animate-wait", "animate-in-view");
					intersectionObserver.unobserve(target);
				}
			},
			// Без відсотка видимої площі: блок, вищий за кілька екранів, ніколи б його не набрав.
			{ threshold: 0, rootMargin: "0px 0px -10% 0px" }
		);

		const registerElement = (element: Element) => {
			if (element.matches(".animate-wait, .animate-in-view")) return;
			if (element.getBoundingClientRect().top < window.innerHeight) return;

			element.classList.add("animate-wait");
			intersectionObserver.observe(element);
		};

		const registerTree = (root: Document | Element) => {
			if (root instanceof Element && root.matches(ANIMATION_SELECTOR)) registerElement(root);
			root.querySelectorAll(ANIMATION_SELECTOR).forEach(registerElement);
		};

		registerTree(document);

		const mutationObserver = new MutationObserver((mutations) => {
			for (const { addedNodes } of mutations) {
				addedNodes.forEach((node) => node instanceof Element && registerTree(node));
			}
		});

		mutationObserver.observe(document.body, { childList: true, subtree: true });

		return () => {
			mutationObserver.disconnect();
			intersectionObserver.disconnect();
			document.querySelectorAll(".animate-wait").forEach((element) => element.classList.remove("animate-wait"));
		};
	}, []);

	return null;
}
