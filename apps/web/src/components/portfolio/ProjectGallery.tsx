"use client";

import { CmsImage } from "@/components/ui/cms-image";
import { cn } from "@/lib/utils";
import type { MediaFile } from "@/types/content";
import { Play, ZoomIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import Lightbox from "yet-another-react-lightbox";
import Video from "yet-another-react-lightbox/plugins/video";
import "yet-another-react-lightbox/styles.css";

const isVideo = (item: MediaFile) => item.mime.startsWith("video/");

interface ProjectGalleryProps {
	images: MediaFile[];
	title: string;
	navigationPrevEl: string;
	navigationNextEl: string;
}

export function ProjectGallery({ images, title, navigationPrevEl, navigationNextEl }: ProjectGalleryProps) {
	const [open, setOpen] = useState(false);
	const [index, setIndex] = useState(0);
	const tMedia = useTranslations("Media");

	if (!images || images.length === 0) {
		return null;
	}

	// Prepare slides for lightbox (images and videos)
	const slides = images.map((item) =>
		isVideo(item)
			? {
					type: "video" as const,
					width: item.width ?? 1280,
					height: item.height ?? 720,
					sources: [{ src: item.src, type: item.mime }],
				}
			: {
					src: item.src,
					alt: item.alt || title,
					width: item.width ?? undefined,
					height: item.height ?? undefined,
					// На весь екран потрібен і оригінал: зменшені копії не ширші за 1000 px.
					srcSet: [
						...item.sources,
						...(item.width && item.sources.at(-1)?.src !== item.src ? [{ src: item.src, width: item.width }] : []),
					].map(({ src, width }) => ({
						src,
						width,
						height: Math.round((width * (item.height ?? 1)) / (item.width ?? 1)),
					})),
				}
	);

	return (
		<>
			<Swiper
				modules={[Navigation, Pagination]}
				navigation={{
					prevEl: navigationPrevEl,
					nextEl: navigationNextEl,
				}}
				pagination={{ clickable: true }}
				spaceBetween={24}
				slidesPerView="auto"
				className="!overflow-visible !pb-10 [&_.swiper-pagination]:!bottom-0 md:[&_.swiper-pagination]:hidden [&_.swiper-pagination-bullet]:!mx-1 [&_.swiper-pagination-bullet]:!h-1.5 [&_.swiper-pagination-bullet]:!w-1.5 [&_.swiper-pagination-bullet]:!bg-primary [&_.swiper-pagination-bullet]:!opacity-30 [&_.swiper-pagination-bullet-active]:!opacity-100"
			>
				{images.map((image, i) => {
					return (
						<SwiperSlide key={image.id} className="!h-auto !w-[86vw] sm:!w-[62vw] lg:!w-[492px]">
							<button
								type="button"
								className={cn(
									"group relative block h-full w-full cursor-pointer overflow-hidden rounded-3xl bg-muted text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
								)}
								onClick={() => {
									setIndex(i);
									setOpen(true);
								}}
								aria-label={image.alt || tMedia("mediaThumbnail", { index: i + 1 })}
							>
								<div className="relative aspect-[492/320] w-full">
									{isVideo(image) ? (
										<video
											src={`${image.src}#t=0.1`}
											className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
											muted
											playsInline
											preload="metadata"
										/>
									) : (
										<CmsImage
											image={image}
											alt={`${title} - ${tMedia("thumbnail", { index: i + 1 })}`}
											fill
											sizes="(max-width: 640px) 86vw, (max-width: 1024px) 62vw, 492px"
											className="object-cover transition-transform duration-500 group-hover:scale-105"
										/>
									)}
								</div>

								<div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-primary/0 transition-colors duration-300 group-hover:bg-primary/10">
									{isVideo(image) ? (
										<div className="flex size-16 items-center justify-center rounded-full bg-card/85 text-secondary shadow-sm">
											<Play className="ml-1 size-7 fill-current" />
										</div>
									) : (
										<div className="flex size-14 items-center justify-center rounded-full bg-card/0 text-secondary-foreground opacity-0 transition-all duration-300 group-hover:bg-card/85 group-hover:text-primary group-hover:opacity-100">
											<ZoomIn className="size-6" />
										</div>
									)}
								</div>
							</button>
						</SwiperSlide>
					);
				})}
			</Swiper>

			<Lightbox
				open={open}
				close={() => setOpen(false)}
				index={index}
				slides={slides}
				plugins={[Video]}
				video={{
					autoPlay: true,
					controls: true,
				}}
				styles={{
					container: { backgroundColor: "rgba(0, 0, 0, 0.95)" },
				}}
				controller={{ closeOnBackdropClick: true }}
			/>
		</>
	);
}
