import * as React from "react";

import { cn } from "@/lib/utils";

// Менший за 16 px текст змушує iPhone збільшувати сторінку під час набору.
export const fieldClassName =
	"w-full rounded-2xl border border-border bg-white px-4 py-3 text-base text-primary outline-none placeholder:text-primary-foreground/70 focus:border-secondary focus:ring-2 focus:ring-secondary/20 aria-invalid:border-destructive aria-invalid:focus:ring-destructive/30";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return <input type={type} data-slot="input" className={cn(fieldClassName, className)} {...props} />;
}

export { Input };
