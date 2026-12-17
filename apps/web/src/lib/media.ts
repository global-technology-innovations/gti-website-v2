import type { MediaFile } from "@/types/content";

/** Фото для соцмереж: зменшена копія, бо великі оригінали месенджери не показують. */
export const getShareImage = (image: MediaFile) => image.sources.at(-1)?.src ?? image.src;
