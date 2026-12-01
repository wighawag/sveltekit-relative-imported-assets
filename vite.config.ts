import adapter from '@sveltejs/adapter-static';
import {sveltekit} from '@sveltejs/kit/vite';
import {defineConfig} from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({fallback: '404.html'}),
			// the default, written out: every path in the HTML should be
			// relative, so the build works under any base (an IPFS gateway's
			// /ipfs/<cid>/, a sub-folder of a static host)
			paths: {relative: true},
		}),
	],
});
