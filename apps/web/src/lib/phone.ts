// Довідник країн великий, тому вантажимо його лише тоді, коли він потрібен.
const loadPhoneLibrary = () => import("react-phone-number-input");

/** Перевіряє довжину номера для його країни. */
export async function isPhoneNumber(value: string | undefined) {
	return (await loadPhoneLibrary()).isPossiblePhoneNumber(value ?? "");
}

/** +421917089618 → +421 917 089 618 */
export async function formatPhone(value: string) {
	return (await loadPhoneLibrary()).formatPhoneNumberIntl(value) || value;
}
