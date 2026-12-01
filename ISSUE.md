<!-- DRAFT, not posted. A comment for sveltejs/kit#9569 (an issue already covers this, so no new one). Posting it is the human's. -->

This still happens on SvelteKit 3 (3.4.1) for **imported** assets, with `paths.relative` at its default `true`. Minimal reproduction: https://github.com/wighawag/sveltekit-relative-imported-assets

In a prerendered page two levels deep, SvelteKit's own links are relative (`../../_app/immutable/entry/start...`, `base: new URL("../..", location)`), and so is `asset('/favicon.svg')` (`../../favicon.svg`), but an imported file is root-absolute:

```html
<img src="/_app/immutable/assets/logo.B34dhwdS.svg" alt="imported"/>
<img src="../../favicon.svg" alt="static"/>
```

On a host where the base is unknown at build time (an IPFS path gateway, `/ipfs/<cid>/`) the first request leaves the base and 404s, and hydration does not repair the attribute. The same goes for `?url` imports and for `@sveltejs/enhanced-img`'s `srcset` (and for an imported image used in a `style`'s `url()`).

It comes from SvelteKit's `renderBuiltUrl` in `src/exports/vite/build/index.js`, which returns `base + filename` for `hostType === 'js'` in the SSR build. The docs of `paths.relative` read as if this should be relative too ("If `false`, ... references to build artifacts will always be root-relative paths").

As noted above, Vite's own relative output (`./_app/...`) is relative to the module, not to the page, so it cannot simply be switched on. What works for us in the meantime is a post-adapter rewrite of each prerendered page's `/_app/immutable/` attribute values to the prefix SvelteKit already computed for that page's entry link (a Vite `buildApp` hook with `order: 'post'` after `sveltekit()`), but a fix in SvelteKit would presumably render these URLs from the same relative base it uses for its own links during prerendering.
