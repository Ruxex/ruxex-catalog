# Component Catalog

A small React and Vite catalog for viewing explicitly written examples together and changing shared controls.

## Setup

Install the package as a development dependency alongside React, React DOM and Vite:

```sh
npm install -D @ruxex/component-catalog
npx component-catalog dev
```

Your Vite configuration is loaded automatically. Add `.catalog/preview.tsx` to load your application's global CSS and providers:

```tsx
import "../src/styles/index.css";
import type { ReactNode } from "react";

export function Provider({ children }: { children: ReactNode }) {
  return children;
}

// Optional: connect the catalog's theme selection to your theme system.
export function onThemeChange(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
}

// Optional: wrap each example separately, for example with a router.
export function wrapVariant(children: ReactNode, title: string) {
  return children;
}
```

Place `*.stories.tsx` files under `src`. Each named component is an explicitly selected variant; the default export supplies its title and optional shared controls. All story modules load when the catalog starts, so switching entries does not trigger additional module loads:

```tsx
import type { Story } from "@ruxex/component-catalog";
import { Button } from "./Button";

type Args = { disabled: boolean };
export default {
  title: "Controls / Button",
  controls: { disabled: { type: "boolean", default: false } },
};
export const Small: Story<Args> = ({ disabled }) => <Button size="small" disabled={disabled}>Save</Button>;
export const Large: Story<Args> = ({ disabled }) => <Button size="large" disabled={disabled}>Save</Button>;
```

Control types are `boolean`, `text`, `number`, and `select` (the latter has an `options` array of strings). All variants receive the same control values. Use ordinary React state to open dialogs from a trigger button. Components must work in a browser without a native Tauri runtime.

For examples that deliberately occupy the entire viewport with `position: fixed`, set `contain: true` in the default export to keep them inside the preview. This changes the containing block and clips overflow, so use it only where needed. The catalog dev server uses `/` as its base URL, independently of the app's production base.

## Publishing

The `Publish to npm` GitHub Actions workflow runs only when a `v*` tag is pushed. It checks that the tag matches the package version, installs the frozen dependencies, runs tests, builds the package, and publishes `@ruxex/component-catalog` publicly. For example, set the package version to `0.1.0` and push the tag `v0.1.0`.

For the initial publish, add a granular npm access token with publish permission as the `NPM_TOKEN` secret in the GitHub repository settings. After the package exists on npm, configure npm Trusted Publishing for GitHub Actions using organization/user `Ruxex`, repository `ruxex-catalog`, workflow filename `publish.yml`, and allow direct `npm publish`. The workflow has OIDC permission and npm CLI 11.5.1; once a trusted publish succeeds, remove the `NPM_TOKEN` secret. Subsequent publishes use short-lived OIDC authentication and automatically receive npm provenance.
