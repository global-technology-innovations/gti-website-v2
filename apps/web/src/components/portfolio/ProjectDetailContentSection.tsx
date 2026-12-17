import { DETAIL_CONTENT_CLASSNAMES } from "@/lib/detailContentClassNames";
import renderRichText from "@/lib/renderRichText";
import type { RichTextNode } from "@/types/content";

export function ProjectDetailContentSection({ content }: { content: RichTextNode[] }) {
	return (
		<section className="px-4 py-10 lg:py-16 animate-slide-bottom">
			<div className="container mx-auto">
				<div className="mx-auto max-w-[1100px] space-y-6">{renderRichText(content, DETAIL_CONTENT_CLASSNAMES)}</div>
			</div>
		</section>
	);
}
