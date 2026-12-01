# SvelteKit: an imported asset is root-absolute in prerendered HTML, whatever `paths.relative` says

A minimal reproduction. `paths.relative` (default `true`) makes SvelteKit's own links in prerendered pages relative (`../../_app/...`, and `asset()`/`resolve()` from `$app/paths`), so a static build works under a base it cannot know: an IPFS path gateway's `/ipfs/<cid>/`, a sub-folder of a static host. An asset a component IMPORTS (`import logo from '#lib/logo.svg'`, a `?url` import, the `srcset` of `@sveltejs/enhanced-img`) is still written root-absolute (`/_app/immutable/assets/...`) in the same page, so on such a host it is fetched outside the base and 404s. Hydration does not fix an attribute, so the page keeps the broken URL.

The cause is SvelteKit's own `experimental.renderBuiltUrl` (`@sveltejs/kit` 3.4.1, `src/exports/vite/build/index.js`): for an asset referenced from JS in the SSR build it returns `base + filename` ("SSR builds should use an absolute path in JS modules"), and only the client build gets `{relative}`. SvelteKit 2 behaves the same.

## Steps

```sh
pnpm install
pnpm build
node check.mjs
```

`src/routes/nested/page/+page.svelte` renders an imported SVG (over Vite's 4 KiB inline limit, so it is emitted as a file) and a static one through `asset()`, on a page two levels deep.

## Observed (`build/nested/page/index.html`)

```html
<img src="/_app/immutable/assets/logo.B34dhwdS.svg" alt="imported"/>
<img src="../../favicon.svg" alt="static"/>
```

and SvelteKit's own entry links in the same page are relative (`../../_app/immutable/entry/start...`, `base: new URL("../..", location)`).

## Expected

```html
<img src="../../_app/immutable/assets/logo.B34dhwdS.svg" alt="imported"/>
```

like every other URL SvelteKit writes in that page.

## Versions

`@sveltejs/kit` 3.4.1, `@sveltejs/adapter-static` 4.0.1, `@sveltejs/vite-plugin-svelte` 7.3.0, `svelte` 5.59.2, `vite` 8.2.4, Node 24.19.

## Related

sveltejs/kit#9569 ("Allow for relative paths of assets when building for static deployments"), whose later comments say the issue "only remains for imported asset URLs".

## A workaround

After the adapter has written the site, rewrite in each prerendered page an attribute value starting with `/_app/immutable/` (and a `srcset` candidate or a `style`'s `url(...)` that does) to the prefix SvelteKit already used for that page's own entry link. The template tree this was found in does it with a small Vite plugin (a `buildApp` hook with `order: 'post'`, registered after `sveltekit()`): wighawag/template-svelte `web/vite.relative-imported-assets.ts`.
