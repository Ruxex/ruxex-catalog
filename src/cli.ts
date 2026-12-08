#!/usr/bin/env node
import { createCatalogServer } from "./server.js";

const command = process.argv[2] ?? "dev";
if (command !== "dev") {
	console.error(`Unknown command: ${command}. Usage: component-catalog dev`);
	process.exitCode = 1;
} else {
	const server = await createCatalogServer();
	await server.listen();
	server.printUrls();
}
