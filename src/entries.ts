import type { Entry, Variant } from "./catalog.js";
import type { Control } from "./controls.js";

export function entriesFromModules(
	modules: Record<string, Record<string, unknown>>,
): Entry[] {
	return Object.entries(modules)
		.map(([path, module]) => {
			const metadata = (module.default ?? {}) as {
				title?: string;
				controls?: Record<string, Control>;
				contain?: boolean;
			};
			const variants = Object.entries(module)
				.filter(
					([name, value]) => name !== "default" && typeof value === "function",
				)
				.map(([name, value]) => ({ name, render: value as Variant["render"] }));
			return {
				title: metadata.title ?? path,
				controls: metadata.controls,
				contain: metadata.contain,
				variants,
			};
		})
		.filter((entry) => entry.variants.length > 0)
		.sort((a, b) => a.title.localeCompare(b.title));
}
