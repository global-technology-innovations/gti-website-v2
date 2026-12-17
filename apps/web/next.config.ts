import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Сайт збирається у готові файли (папка out), сервер Next.js під час роботи не потрібен.
const nextConfig: NextConfig = {
	output: "export",
	trailingSlash: true,
	images: { unoptimized: true },
};

export default createNextIntlPlugin()(nextConfig);
