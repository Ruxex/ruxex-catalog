import { describe, expect, it } from "vitest";
import { applyControls, initialControls } from "../src/controls.js";

describe("shared controls", () => {
	it("uses the explicit control defaults", () => {
		expect(
			initialControls({
				disabled: { type: "boolean", default: false },
				label: { type: "text", default: "" },
				count: { type: "number", default: 0 },
				size: { type: "select", default: "small", options: ["small", "large"] },
			}),
		).toEqual({ disabled: false, label: "", count: 0, size: "small" });
	});

	it("applies even false, zero and empty values over each variant", () => {
		const shared = { disabled: false, count: 0, label: "" };
		expect(applyControls({ size: "small", disabled: true }, shared)).toEqual({
			size: "small",
			...shared,
		});
		expect(applyControls({ size: "large", disabled: true }, shared)).toEqual({
			size: "large",
			...shared,
		});
	});
});
