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

Separate title segments with `/` to organize the navigation. Every segment except the last becomes a collapsible category, so the catalog supports as many category levels as needed. For example, `"Base / Common / Button"` creates two category levels and a `Button` entry. Titles without `/` remain top-level entries.

Control types are `boolean`, `text`, `number`, and `select` (the latter has an `options` array of strings). All variants receive the same control values. Use ordinary React state to open dialogs from a trigger button. Components must work in a browser without a native Tauri runtime.

For examples that deliberately occupy the entire viewport with `position: fixed`, set `contain: true` in the default export to keep them inside the preview. This changes the containing block and clips overflow, so use it only where needed. The catalog dev server uses `/` as its base URL, independently of the app's production base.

## Publishing

The `Publish to npm` GitHub Actions workflow runs only when a `v*` tag is pushed. It checks that the tag matches the package version, installs the frozen dependencies, runs tests, builds the package, and stages `@ruxex/component-catalog` for review. For example, set the package version to `0.2.0` and push the tag `v0.2.0`.

The workflow uses npm Trusted Publishing with GitHub Actions, configured for organization/user `Ruxex`, repository `ruxex-catalog`, and workflow filename `publish.yml`. It stages the package with OIDC; a package maintainer reviews and approves the staged version on npm, where npm requires MFA before it goes live. No `NPM_TOKEN` secret is needed. Staged publishing requires npm CLI 11.15.0 or later.
