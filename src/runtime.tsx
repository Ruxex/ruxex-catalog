import React from "react";
import { createRoot } from "react-dom/client";
import { Catalog } from "./catalog.js";
import { entriesFromModules } from "./entries.js";
import "./style.css";

export function start(
	modules: Record<string, Record<string, unknown>>,
	preview: {
		Provider?: React.ComponentType<{ children: React.ReactNode }>;
		onThemeChange?: (theme: "light" | "dark") => void;
		wrapVariant?: (children: React.ReactNode, title: string) => React.ReactNode;
	},
) {
	const root = document.getElementById("root");
	if (!root) throw new Error("Catalog root not found");
	const Provider = preview.Provider ?? React.Fragment;
	createRoot(root).render(
		<Provider>
			<Catalog
				entries={entriesFromModules(modules)}
				onThemeChange={preview.onThemeChange}
				wrapVariant={preview.wrapVariant}
			/>
		</Provider>,
	);
}
