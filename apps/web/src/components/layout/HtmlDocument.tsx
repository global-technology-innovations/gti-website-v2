export function HtmlDocument({ locale, children }: { locale: string; children: React.ReactNode }) {
	return (
		<html lang={locale}>
			<body className="relative flex min-h-screen flex-col bg-white">{children}</body>
		</html>
	);
}
