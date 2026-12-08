import React from "react";

export class ExampleBoundary extends React.Component<
	{ children: React.ReactNode },
	{ error: Error | null }
> {
	state: { error: Error | null } = { error: null };
	static getDerivedStateFromError(error: Error) {
		return { error };
	}
	render() {
		return this.state.error ? (
			<p role="alert" data-catalog-error="">
				{this.state.error.message}
			</p>
		) : (
			this.props.children
		);
	}
}
