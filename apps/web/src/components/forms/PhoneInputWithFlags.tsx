"use client";

import type { ComponentProps } from "react";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";

/** Прапори беремо зі збірки, а не зі стороннього сайту. Файл вантажиться окремо, бо він великий. */
export default function PhoneInputWithFlags(props: ComponentProps<typeof PhoneInput>) {
	return <PhoneInput {...props} flags={flags} />;
}
