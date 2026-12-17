import { CmsImage } from "@/components/ui/cms-image";
import { cn } from "@/lib/utils";
import type { RichTextNode } from "@/types/content";
import React from "react";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type RichTextClassNames = Partial<
	Record<
		| "paragraph"
		| "heading"
		| "heading2"
		| "heading3"
		| "heading4"
		| "heading5"
		| "heading6"
		| "blockquote"
		| "ul"
		| "ol"
		| "li"
		| "link"
		| "image"
		| "code",
		string
	>
>;

export default function renderRichText(nodes: RichTextNode[], className?: RichTextClassNames) {
	return nodes.map((node, index) => renderNode(node, index, className));
}

function renderNode(node: RichTextNode, key: React.Key, className?: RichTextClassNames): React.ReactNode {
	if (typeof node.text === "string") {
		return renderText(node, key, className);
	}

	const children = node.children?.map((child, index) => renderNode(child, index, className));

	switch (node.type) {
		case "paragraph":
			return (
				<p key={key} className={cn(className?.paragraph)}>
					{children}
				</p>
			);

		case "list":
			return node.format === "ordered" ? (
				<ol key={key} className={cn("list-decimal list-inside", className?.ol)}>
					{children}
				</ol>
			) : (
				<ul key={key} className={cn("list-disc list-inside", className?.ul)}>
					{children}
				</ul>
			);

		case "list-item":
			return (
				<li key={key} className={cn(className?.li)}>
					{children}
				</li>
			);

		case "heading":
			return renderHeading(node, key, children, className);

		case "quote":
			return (
				<blockquote key={key} className={cn("border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4", className?.blockquote)}>
					{children}
				</blockquote>
			);

		case "code":
			return (
				<pre key={key} className="overflow-x-auto rounded-2xl bg-gray-100 p-4 text-sm">
					{children}
				</pre>
			);

		case "link":
			return (
				<a
					key={key}
					href={node.url}
					target="_blank"
					rel="noopener noreferrer"
					className={cn("underline text-blue-600", className?.link)}
				>
					{children}
				</a>
			);

		case "image":
			return node.media ? (
				<figure key={key} className="my-8">
					<CmsImage
						image={node.media}
						alt={node.caption ?? ""}
						sizes="(max-width: 1100px) 100vw, 1100px"
						className={cn("h-auto w-full rounded-3xl object-cover", className?.image)}
					/>
					{node.caption ? (
						<figcaption className="mt-3 text-center text-sm text-primary-foreground/70">{node.caption}</figcaption>
					) : null}
				</figure>
			) : null;

		default:
			return <div key={key}>{children}</div>;
	}
}

function renderText(node: RichTextNode, key: React.Key, className?: RichTextClassNames) {
	let content: React.ReactNode = node.text;

	if (node.bold) content = <strong>{content}</strong>;
	if (node.italic) content = <em>{content}</em>;
	if (node.underline) content = <u>{content}</u>;
	if (node.strikethrough) content = <s>{content}</s>;
	if (node.code) content = <code className={cn("bg-gray-100 px-1 py-0.5 rounded text-sm font-mono", className?.code)}>{content}</code>;

	return <React.Fragment key={key}>{content}</React.Fragment>;
}

function renderHeading(node: RichTextNode, key: React.Key, children: React.ReactNode, className?: RichTextClassNames) {
	// h1 на сторінці вже є, це її назва.
	const level = Math.min(Math.max(node.level ?? 2, 2), 6) as Exclude<HeadingLevel, 1>;
	const Tag = `h${level}` as const;

	return (
		<Tag key={key} className={cn(className?.[`heading${level}`])}>
			{children}
		</Tag>
	);
}
