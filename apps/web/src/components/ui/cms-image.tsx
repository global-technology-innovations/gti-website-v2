import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types/content";

interface CmsImageProps {
	image: MediaFile;
	alt: string;
	sizes: string;
	className?: string;
	/** Заповнити батьківський блок із position: relative. */
	fill?: boolean;
	priority?: boolean;
}

/** Фото з CMS. Зменшені копії вже зробила Strapi, тому сервер для стиснення не потрібен. */
export function CmsImage({ image, alt, sizes, className, fill = false, priority = false }: CmsImageProps) {
	const largest = image.sources.at(-1);

	return (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			src={largest?.src ?? image.src}
			srcSet={image.sources.length > 1 ? image.sources.map(({ src, width }) => `${src} ${width}w`).join(", ") : undefined}
			sizes={image.sources.length > 1 ? sizes : undefined}
			alt={image.alt || alt}
			width={fill ? undefined : (image.width ?? undefined)}
			height={fill ? undefined : (image.height ?? undefined)}
			loading={priority ? "eager" : "lazy"}
			decoding="async"
			draggable={false}
			className={cn(fill && "absolute inset-0 h-full w-full", className)}
		/>
	);
}
