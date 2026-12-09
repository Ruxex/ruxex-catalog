// @vitest-environment jsdom
import React, { useState } from "react";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalog } from "../src/catalog.js";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

describe("Catalog", () => {
	it("nests slash-separated titles into any number of catalog levels", () => {
		render(
			<Catalog
				entries={[
					{
						title: "Feature / Conversation / Composer",
						variants: [
							{ name: "Default", render: () => <span>Composer preview</span> },
						],
					},
					{
						title: "Feature / Conversation / Internal / Message List",
						variants: [
							{ name: "Default", render: () => <span>Message list preview</span> },
						],
					},
				]}
			/>,
		);

		const nav = screen.getByRole("navigation", { name: "Components" });
		const featureSummary = within(nav).getByText("Feature", {
			selector: "summary",
		});
		const featureDetails = featureSummary.closest("details");
		expect(featureDetails).toBeTruthy();
		const conversationSummary = within(featureDetails as HTMLElement).getByText(
			"Conversation",
			{ selector: "summary" },
		);
		expect(conversationSummary.closest("details")?.parentElement?.closest("details")).toBe(
			featureDetails,
		);
		const conversationDetails = conversationSummary.closest("details");
		const internalSummary = within(conversationDetails as HTMLElement).getByText(
			"Internal",
			{ selector: "summary" },
		);
		expect(
			within(internalSummary.closest("details") as HTMLElement).getByRole(
				"button",
				{ name: "Feature / Conversation / Internal / Message List" },
			),
		).toBeTruthy();
		expect(
			within(nav).getByRole("button", {
				name: "Feature / Conversation / Composer",
			}),
		).toBeTruthy();
		expect(screen.getByText("Composer preview")).toBeTruthy();
		expect(
			screen.getByText("Composer preview").parentElement?.classList.contains(
				"rc-preview",
			),
	).toBe(true);
	});

	it("switches between already loaded entries without a loading state", () => {
		render(
			<Catalog
				entries={[
					{
						title: "One",
						variants: [
							{ name: "Example", render: () => <span>First example</span> },
						],
					},
					{
						title: "Two",
						variants: [
							{ name: "Example", render: () => <span>Second example</span> },
						],
					},
				]}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Two" }));
		expect(screen.getByText("Second example")).toBeTruthy();
		expect(screen.queryByText("Loading…")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "One" }));
		expect(screen.getByText("First example")).toBeTruthy();
	});
	it("restores the theme selected before a remount", () => {
		const view = render(<Catalog entries={[]} />);
		fireEvent.change(screen.getByLabelText("Theme"), {
			target: { value: "dark" },
		});
		view.unmount();
		render(<Catalog entries={[]} />);
		expect((screen.getByLabelText("Theme") as HTMLSelectElement).value).toBe(
			"dark",
		);
		expect(document.documentElement.dataset.theme).toBe("dark");
	});

	it("still changes theme when browser storage is unavailable", () => {
		const get = vi
			.spyOn(Storage.prototype, "getItem")
			.mockImplementation(() => {
				throw new Error("blocked");
			});
		const set = vi
			.spyOn(Storage.prototype, "setItem")
			.mockImplementation(() => {
				throw new Error("blocked");
			});
		try {
			render(<Catalog entries={[]} />);
			fireEvent.change(screen.getByLabelText("Theme"), {
				target: { value: "dark" },
			});
			expect(document.documentElement.dataset.theme).toBe("dark");
		} finally {
			get.mockRestore();
			set.mockRestore();
		}
	});

	it("lets consumers wrap each variant with its own provider", () => {
		render(
			<Catalog
				entries={[
					{
						title: "Example",
						variants: [{ name: "One", render: () => <span>Content</span> }],
					},
				]}
				wrapVariant={(children, title) => (
					<div aria-label={`wrapper ${title}`}>{children}</div>
				)}
			/>,
		);
		expect(screen.getByLabelText("wrapper Example").textContent).toBe(
			"Content",
		);
	});
	it("changes text, number and select values for each variant", () => {
		render(
			<Catalog
				entries={[
					{
						title: "Controls",
						controls: {
							text: { type: "text", default: "start" },
							count: { type: "number", default: 1 },
							size: {
								type: "select",
								default: "small",
								options: ["small", "large"],
							},
						},
						variants: [
							{
								name: "One",
								render: (values) => (
									<output>{`${values.text}/${values.count}/${values.size}`}</output>
								),
							},
							{
								name: "Two",
								render: (values) => (
									<output>{`${values.text}/${values.count}/${values.size}`}</output>
								),
							},
						],
					},
				]}
			/>,
		);
		fireEvent.change(screen.getByLabelText("text"), {
			target: { value: "updated" },
		});
		fireEvent.change(screen.getByLabelText("count"), {
			target: { value: "0" },
		});
		fireEvent.change(screen.getByLabelText("size"), {
			target: { value: "large" },
		});
		expect(screen.getAllByText("updated/0/large")).toHaveLength(2);
	});
	it("keeps the catalog usable if an example throws", () => {
		function Broken(): never {
			throw new Error("broken example");
		}
		render(
			<Catalog
				entries={[
					{ title: "Broken", variants: [{ name: "Bad", render: Broken }] },
					{
						title: "Working",
						variants: [{ name: "Good", render: () => <span>Works</span> }],
					},
				]}
			/>,
		);
		expect(screen.getByText(/broken example/)).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Working" }));
		expect(screen.getByText("Works")).toBeTruthy();
	});
	it("shows named variants and updates them together", () => {
		render(
			<Catalog
				entries={[
					{
						title: "Button",
						controls: { disabled: { type: "boolean", default: false } },
						variants: [
							{
								name: "Small",
								render: (args) => (
									<button disabled={Boolean(args.disabled)}>
										Small button
									</button>
								),
							},
							{
								name: "Large",
								render: (args) => (
									<button disabled={Boolean(args.disabled)}>
										Large button
									</button>
								),
							},
						],
					},
				]}
			/>,
		);
		expect(screen.getByText("Small")).toBeTruthy();
		expect(screen.getByText("Large")).toBeTruthy();
		fireEvent.click(screen.getByLabelText("disabled"));
		expect(
			(screen.getByText("Small button") as HTMLButtonElement).disabled,
		).toBe(true);
		expect(
			(screen.getByText("Large button") as HTMLButtonElement).disabled,
		).toBe(true);
	});

	it("renders each variant as an independent React component", () => {
		function Counter() {
			const [count, setCount] = useState(0);
			return <button onClick={() => setCount(count + 1)}>{count}</button>;
		}
		render(
			<Catalog
				entries={[
					{
						title: "Counters",
						variants: [
							{ name: "A", render: Counter },
							{ name: "B", render: Counter },
						],
					},
					{
						title: "Other",
						variants: [
							{ name: "Only", render: () => <span>Other example</span> },
						],
					},
				]}
			/>,
		);
		fireEvent.click(screen.getAllByText("0")[0]);
		expect(screen.getAllByText("0")).toHaveLength(1);
		expect(screen.getByText("1")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Other" }));
		expect(screen.getByText("Other example")).toBeTruthy();
	});
});
