export type ControlValue = boolean | string | number;
export type Control =
	| { type: "boolean"; default: boolean }
	| { type: "text"; default: string }
	| { type: "number"; default: number }
	| { type: "select"; default: string; options: readonly string[] };

export function initialControls(
	controls: Record<string, Control>,
): Record<string, ControlValue> {
	return Object.fromEntries(
		Object.entries(controls).map(([name, control]) => [name, control.default]),
	);
}

export function applyControls<T extends object>(
	variant: T,
	controls: Record<string, ControlValue>,
): T & Record<string, ControlValue> {
	return { ...variant, ...controls };
}
