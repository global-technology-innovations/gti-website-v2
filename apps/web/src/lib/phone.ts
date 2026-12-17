/** Перевіряє довжину номера для його країни. Довідник країн великий, тому вантажимо його лише під час перевірки. */
export async function isPhoneNumber(value: string | undefined) {
	const { isPossiblePhoneNumber } = await import("react-phone-number-input");

	return isPossiblePhoneNumber(value ?? "");
}
