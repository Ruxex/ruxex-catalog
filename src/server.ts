import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, type ViteDevServer } from "vite";

export async function createCatalogServer({
	root = process.cwd(),
	port,
}: {
	root?: string;
	port?: number;
} = {}): Promise<ViteDevServer> {
	const runtimeDir = dirname(fileURLToPath(import.meta.url));
	const preview = resolve(root, ".catalog/preview.tsx");
	const app = resolve(runtimeDir, "runtime.js");
	return createServer({
		root,
		base: "/",
		server: { port: port ?? 6006, fs: { allow: [root, runtimeDir] } },
		resolve: { dedupe: ["react", "react-dom"] },
		optimizeDeps: {
			include: ["react", "react/jsx-runtime", "react-dom/client"],
		},
		plugins: [
			{
				name: "component-catalog",
				configureServer(server) {
					const refreshIndex = (file: string) => {
						if (!/\.stories\.(ts|tsx|js|jsx)$/.test(file)) return;
						const module = server.moduleGraph.getModuleById(
							"\0virtual:catalog-entry",
						);
						if (module) server.moduleGraph.invalidateModule(module);
						server.ws.send({ type: "full-reload" });
					};
					server.watcher.on("add", refreshIndex);
					server.watcher.on("unlink", refreshIndex);
					server.middlewares.use(async (request, response, next) => {
						if (request.url?.split("?")[0] !== "/") return next();
						response.setHeader("Content-Type", "text/html");
						const html =
							'<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Component catalog</title><script type="module" src="/@vite/client"></script></head><body><div id="root"></div><script type="module" src="/@id/__x00__virtual:catalog-entry"></script></body></html>';
						try {
							response.end(await server.transformIndexHtml("/", html));
						} catch (error) {
							next(error);
						}
					});
				},
				handleHotUpdate({ file, server }) {
					if (!/\.stories\.(ts|tsx|js|jsx)$/.test(file)) return;
					const module = server.moduleGraph.getModuleById(
						"\0virtual:catalog-entry",
					);
					if (module) server.moduleGraph.invalidateModule(module);
					server.ws.send({ type: "full-reload" });
					return [];
				},
				resolveId(id) {
					if (id === "virtual:catalog-entry") return "\0virtual:catalog-entry";
				},
				load(id) {
					if (id !== "\0virtual:catalog-entry") return;
					return `import { start } from ${JSON.stringify(`/@fs/${app}`)};\n${existsSync(preview) ? `import * as preview from ${JSON.stringify(`/@fs/${preview}`)};` : "const preview = {};"}\nconst modules = import.meta.glob('/src/**/*.stories.{ts,tsx,js,jsx}', { eager: true });\nstart(modules, preview);`;
				},
			},
		],
	});
}
