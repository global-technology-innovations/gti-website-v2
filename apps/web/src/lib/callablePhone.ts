import { parsePhoneNumber } from "react-phone-number-input/max";

const CALLABLE = ["MOBILE", "FIXED_LINE", "FIXED_LINE_OR_MOBILE"];

/**
 * Чи це справжній мобільний або стаціонарний номер своєї країни. Самої довжини мало: український 097…
 * чи чеський 602… без коду країни мають стільки ж цифр, що й словацький, і передзвонити було б нікуди.
 */
export function canCallBack(value: string | undefined) {
	return CALLABLE.includes((value && parsePhoneNumber(value)?.getType()) || "");
}
