import * as React from "react";

import { cn } from "@/lib/utils";
import { fieldClassName } from "./input";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			data-slot="textarea"
			className={cn(fieldClassName, "flex field-sizing-content min-h-28 resize-none", className)}
			{...props}
		/>
	);
}

export { Textarea };
