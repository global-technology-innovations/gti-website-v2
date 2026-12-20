import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import { assertNotEmpty, collectContent, createClient, LOCALES } from "../scripts/fetch-content.mjs";

const image = {
	documentId: "img",
	url: "/uploads/a.jpg",
	mime: "image/jpeg",
	width: 2560,
	height: 1707,
	formats: { large: { url: "/uploads/large_a.jpg", width: 1000 }, small: { url: "/uploads/small_a.jpg", width: 500 } },
};

const service = (index, extra = {}) => ({
	documentId: `s${index}`,
	locale: "uk",
	slug: `service-${index}`,
	title: `Послуга ${String(index).padStart(3, "0")}`,
	shortDescription: "Опис",
	description: [
		{ type: "paragraph", children: [{ type: "text", text: "Текст" }] },
		{ type: "image", image },
	],
	image,
	updatedAt: "2026-12-17T00:00:00.000Z",
	localizations: [
		{ locale: "sk", slug: `sluzba-${index}` },
		{ locale: "de", slug: null },
	],
	...extra,
});

async function withCms(handler, run) {
	const server = createServer((request, response) => {
		const url = new URL(request.url, "http://cms");
		const result = handler(url, request) ?? { data: [] };
		response.statusCode = result.status ?? 200;
		response.end(JSON.stringify(result));
	});
	await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
	const url = `http://127.0.0.1:${server.address().port}`;
	try {
		return await run(createClient({ url, token: "t", attempts: 2, retryMs: 1, timeoutMs: 200 }), url);
	} finally {
		server.closeAllConnections();
		server.close();
	}
}

const ukServices = (items) => (url) =>
	url.pathname === "/api/services" && url.searchParams.get("locale") === "uk" ? { data: items } : undefined;

test("takes every page, not only the first hundred", async () => {
	const all = Array.from({ length: 230 }, (_, index) => service(index));
	const handler = (url) => {
		if (url.pathname !== "/api/services" || url.searchParams.get("locale") !== "uk") return undefined;
		const page = Number(url.searchParams.get("pagination[page]"));
		return { data: all.slice((page - 1) * 100, page * 100), meta: { pagination: { pageCount: 3 } } };
	};
	const content = await withCms(handler, collectContent);
	assert.deepEqual(Object.keys(content.locales), LOCALES);
	assert.equal(content.locales.uk.services.length, 230);
	assert.equal(content.locales.sk.services.length, 0);
});

test("media addresses become absolute and the original is not offered as a thumbnail", async () => {
	const { content, url } = await withCms(ukServices([service(1)]), async (client, url) => ({
		content: await collectContent(client),
		url,
	}));
	const [item] = content.locales.uk.services;
	assert.equal(item.image.src, `${url}/uploads/a.jpg`);
	assert.deepEqual(item.image.sources, [
		{ src: `${url}/uploads/small_a.jpg`, width: 500 },
		{ src: `${url}/uploads/large_a.jpg`, width: 1000 },
	]);
	assert.equal(item.description[1].media.src, `${url}/uploads/a.jpg`);
	assert.deepEqual(item.translations, { uk: "service-1", sk: "sluzba-1" });
});

test("one incomplete record is skipped and does not break the site", async () => {
	const content = await withCms(ukServices([service(1, { image: null }), service(2)]), collectContent);
	assert.deepEqual(
		content.locales.uk.services.map((item) => item.id),
		["s2"]
	);
});

test("a wrong token stops at once, a CMS that is down stops after retries", async () => {
	let calls = 0;
	const refuse = (status) => () => {
		calls += 1;
		return { status };
	};
	await assert.rejects(withCms(refuse(401), collectContent), /401/);
	assert.equal(calls, 1);
	calls = 0;
	await assert.rejects(withCms(refuse(503), collectContent), /503/);
	assert.equal(calls, 2);
});

test("a short outage is survived", async () => {
	let calls = 0;
	const content = await withCms((url) => {
		calls += 1;
		return calls === 1 ? { status: 502 } : ukServices([service(1)])(url);
	}, collectContent);
	assert.equal(content.locales.uk.services.length, 1);
});

test("an empty CMS never replaces a working site", async () => {
	assert.throws(() => assertNotEmpty({ locales: { uk: { services: [] }, sk: { services: [] } } }), /немає жодної/);
	assertNotEmpty({ locales: { uk: { services: [{}] }, sk: { services: [] } } });
});

test("a record with an address that cannot be a folder is skipped", async () => {
	const slugs = [".", "..", "index.html", "_", "a/b", "x".repeat(250), "ok-1"];
	const content = await withCms(ukServices(slugs.map((slug, index) => service(index, { slug }))), collectContent);
	assert.deepEqual(
		content.locales.uk.services.map(({ slug }) => slug),
		["ok-1"]
	);
});

test("links to /uk/ lead to the root, other links stay as they are", async () => {
	const link = (url) => ({ type: "paragraph", children: [{ type: "link", url, children: [{ type: "text", text: "x" }] }] });
	const urls = ["/uk/about/", "/uk", "https://www.example.test/uk/blog/", "/ukraine/", "/sk/about/", "https://example.test/a"];
	const content = await withCms(ukServices([service(1, { description: urls.map(link) })]), collectContent);
	assert.deepEqual(
		content.locales.uk.services[0].description.map((block) => block.children[0].url),
		["/about/", "/", "https://www.example.test/blog/", "/ukraine/", "/sk/about/", "https://example.test/a"]
	);
});

test("a small original is offered too: otherwise phones get a 500 px copy of a 640 px photo", async () => {
	const small = { ...image, url: "/uploads/b.webp", width: 640, formats: { small: { url: "/uploads/small_b.webp", width: 500 } } };
	const { content, url } = await withCms(ukServices([service(1, { image: small })]), async (client, url) => ({
		content: await collectContent(client),
		url,
	}));
	assert.deepEqual(content.locales.uk.services[0].image.sources, [
		{ src: `${url}/uploads/small_b.webp`, width: 500 },
		{ src: `${url}/uploads/b.webp`, width: 640 },
	]);
});
