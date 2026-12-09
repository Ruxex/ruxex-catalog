import { afterEach, expect, it } from "vitest";
import type { ViteDevServer } from "vite";
import { createCatalogServer } from "../src/server.js";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

let server: ViteDevServer | undefined;
afterEach(async () => {
	await server?.close();
});

it("includes all story modules in the initial catalog entry", async () => {
	const root = await mkdtemp(join(tmpdir(), "catalog-stories-"));
	try {
		await mkdir(join(root, "src"));
		await writeFile(
			join(root, "src", "one.stories.js"),
			"export const One = () => null;",
		);
		await writeFile(
			join(root, "src", "two.stories.js"),
			"export const Two = () => null;",
		);
		server = await createCatalogServer({ root });
		const result = await server.transformRequest("\0virtual:catalog-entry");
		expect(result?.code).toMatch(/import \* as __vite_glob_0_0/);
		expect(result?.code).toContain("one.stories.js");
		expect(result?.code).toContain("two.stories.js");
	} finally {
		await server?.close();
		server = undefined;
		await rm(root, { recursive: true, force: true });
	}
});

it("uses port 6006 by default while allowing an explicit port override", async () => {
	const defaultServer = await createCatalogServer({ root: process.cwd() });
	expect(defaultServer.config.server.port).toBe(6006);
	await defaultServer.close();

	server = await createCatalogServer({ root: process.cwd(), port: 0 });
	expect(server.config.server.port).toBe(0);
});

it("serves the catalog entry while retaining the consumer Vite configuration", async () => {
	server = await createCatalogServer({ root: process.cwd(), port: 0 });
	await server.listen();
	const address = server.httpServer?.address();
	if (!address || typeof address === "string")
		throw new Error("No HTTP server");
	const host = address.family === "IPv6" ? `[${address.address}]` : address.address;
	const html = await fetch(`http://${host}:${address.port}/`).then(
		(response) => response.text(),
	);
	expect(html).toContain("virtual:catalog-entry");
	expect(html).toContain("/@vite/client");
	expect(server.config.optimizeDeps.include).toContain("react-dom/client");
});
