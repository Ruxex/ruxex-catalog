import React, { useEffect, useRef, useState } from "react";
import {
	initialControls,
	type Control,
	type ControlValue,
} from "./controls.js";
import { ExampleBoundary } from "./example-boundary.js";

const themeStorageKey = "ruxex-component-catalog:theme";
type Theme = "light" | "dark";

function readTheme(): Theme {
	try {
		return localStorage.getItem(themeStorageKey) === "dark" ? "dark" : "light";
	} catch {
		return "light";
	}
}

export type Variant = {
	name: string;
	render: (args: Record<string, ControlValue>) => React.ReactNode;
};
export type Entry = {
	title: string;
	variants: readonly Variant[];
	controls?: Record<string, Control>;
	contain?: boolean;
};

export function Catalog({
	entries,
	onThemeChange,
	wrapVariant,
}: {
	entries: readonly Entry[];
	onThemeChange?: (theme: "light" | "dark") => void;
	wrapVariant?: (children: React.ReactNode, title: string) => React.ReactNode;
}) {
	const [index, setIndex] = useState(0);
	const [theme, setTheme] = useState<Theme>(readTheme);
	const mainRef = useRef<HTMLElement>(null);
	const entry = entries[index];
	const [values, setValues] = useState<Record<string, ControlValue>>(() =>
		initialControls(entry?.controls ?? {}),
	);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		document.documentElement.style.colorScheme = theme;
		try {
			localStorage.setItem(themeStorageKey, theme);
		} catch {
			/* Storage may be unavailable. */
		}
		onThemeChange?.(theme);
	}, [theme, onThemeChange]);
	useEffect(() => {
		const onStorage = (event: StorageEvent) => {
			if (
				event.key === themeStorageKey &&
				(event.newValue === "light" || event.newValue === "dark")
			)
				setTheme(event.newValue);
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);

	function selectEntry(next: number) {
		setIndex(next);
		setValues(initialControls(entries[next]?.controls ?? {}));
		if (mainRef.current) mainRef.current.scrollTop = 0;
	}

	return (
		<div className="rc-app" data-theme={theme}>
			<header className="rc-header">
				<strong>Catalog</strong>
				<label>
					Theme{" "}
					<select
						value={theme}
						onChange={(event) =>
							setTheme(event.target.value as "light" | "dark")
						}
					>
						<option value="light">Light</option>
						<option value="dark">Dark</option>
					</select>
				</label>
			</header>
			<div className="rc-layout">
				<nav className="rc-nav" aria-label="Components">
					{entries.map((item, i) => (
						<button
							key={item.title}
							type="button"
							aria-current={index === i ? "page" : undefined}
							onClick={() => selectEntry(i)}
						>
							{item.title}
						</button>
					))}
				</nav>
				<main ref={mainRef} className="rc-main">
					{entry ? (
						<>
							<h1>{entry.title}</h1>
							<div className="rc-controls">
								{Object.entries(entry.controls ?? {}).map(([name, control]) => (
									<label key={name}>
										{name}
										{control.type === "select" ? (
											<select
												value={String(values[name])}
												onChange={(e) =>
													setValues({ ...values, [name]: e.target.value })
												}
											>
												{control.options.map((option) => (
													<option key={option}>{option}</option>
												))}
											</select>
										) : (
											<input
												type={
													control.type === "boolean" ? "checkbox" : control.type
												}
												checked={
													control.type === "boolean"
														? Boolean(values[name])
														: undefined
												}
												value={
													control.type === "boolean"
														? undefined
														: String(values[name])
												}
												onChange={(e) =>
													setValues({
														...values,
														[name]:
															control.type === "boolean"
																? e.target.checked
																: control.type === "number"
																	? e.target.valueAsNumber
																	: e.target.value,
													})
												}
											/>
										)}
									</label>
								))}
							</div>
							<div className="rc-variants">
								{entry.variants.map((variant) => (
									<section key={variant.name} className="rc-variant">
										<h2>{variant.name}</h2>
										<div
											className={
												entry.contain ? "rc-preview-contained" : undefined
											}
										>
											<ExampleBoundary key={`${entry.title}:${variant.name}`}>
												{wrapVariant
													? wrapVariant(
															React.createElement(variant.render, values),
															entry.title,
														)
													: React.createElement(variant.render, values)}
											</ExampleBoundary>
										</div>
									</section>
								))}
							</div>
						</>
					) : (
						<p>No components found.</p>
					)}
				</main>
			</div>
		</div>
	);
}
