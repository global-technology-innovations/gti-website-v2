import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-plugin-prettier/recommended";

const config = [
	{ ignores: [".next/**", "out/**", ".content/**", "next-env.d.ts"] },
	...nextCoreWebVitals,
	...nextTypescript,
	prettier,
	{
		// Згоду читаємо з localStorage, а це можливо лише після завантаження сторінки.
		files: ["src/components/cookie/**"],
		rules: { "react-hooks/set-state-in-effect": "off" },
	},
];

export default config;
