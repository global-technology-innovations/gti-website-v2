// Довідник країн великий, тому вантажимо його лише тоді, коли він потрібен.

export async function isPhoneNumber(value: string | undefined) {
	return (await import("./callablePhone")).canCallBack(value);
}

/** +421917089618 → +421 917 089 618 */
export async function formatPhone(value: string) {
	return (await import("react-phone-number-input/max")).formatPhoneNumberIntl(value) || value;
}
