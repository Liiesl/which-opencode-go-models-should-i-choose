import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// GitHub Pages serves project pages from /<repo>, but user/org pages from /.
// GITHUB_REPOSITORY is "owner/repo" during Actions; BASE_PATH can override it.
function toBase(value: string | undefined): '' | `/${string}` {
	if (!value) return '';
	const path = value.startsWith('/') ? value : `/${value}`;
	return path as `/${string}`;
}

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
const base = toBase(
	process.env.BASE_PATH ?? (repoName && !repoName.endsWith('.github.io') ? repoName : '')
);

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Static output for GitHub Pages (all data is bundled, no server needed).
			adapter: adapter(),
			paths: { base }
		})
	]
});
