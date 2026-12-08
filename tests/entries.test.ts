import { expect, it } from "vitest";
import { entriesFromModules } from "../src/entries.js";

it("collects explicitly exported examples under their component title", () => {
	const first = () => "small";
	const second = () => "large";
	const entries = entriesFromModules({
		"/src/Button.stories.tsx": {
			default: { title: "Controls / Button" },
			Small: first,
			Large: second,
		},
	});
	expect(entries.map((entry) => entry.title)).toEqual(["Controls / Button"]);
	expect(entries[0].variants.map((variant) => variant.name)).toEqual([
		"Small",
		"Large",
	]);
	expect(entries[0].variants[0].render({})).toBe("small");
});
