import type { ProjectStatus } from "@/types/content";

export const STATUS_KEYS = {
	planned: "planned",
	"in-progress": "inProgress",
	completed: "completed",
} as const satisfies Record<ProjectStatus, string>;
