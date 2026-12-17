import { getBaseUrl, siteConfig } from "@/config/site";
import "@fontsource-variable/manrope";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	metadataBase: getBaseUrl(),
	applicationName: siteConfig.name,
	manifest: "/manifest.webmanifest",
	icons: {
		icon: [{ url: "/favicon.ico" }, { url: "/icon.png", type: "image/png" }],
		apple: [{ url: "/apple-icon.png", type: "image/png" }],
	},
};

// <html> живе в [locale]/layout і not-found, бо мова сторінки відома лише там.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return children;
}
