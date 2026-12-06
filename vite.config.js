import { defineConfig } from 'vite';
import { readdirSync, existsSync, readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const sha = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7);
const APPVER = pkg.version + (sha ? '+' + sha : '-local');

// Every page in the repo is an entry: Vite hashes the JS/CSS they reference and
// copies the HTML into dist/ with the hashed names wired in.
const pages = readdirSync('.').filter((f) => f.endsWith('.html'));
const blog = existsSync('blog') ? readdirSync('blog').filter((f) => f.endsWith('.html')).map((f) => `blog/${f}`) : [];
const input = Object.fromEntries([...pages, ...blog].map((f) => [f.replace(/\.html$/, '').replace(/\//g, '-'), f]));

export default defineConfig({
  publicDir: 'static',
  define: { __APPVER__: JSON.stringify(APPVER) },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    minify: 'esbuild',
    cssMinify: true,
    assetsInlineLimit: 0,
    rollupOptions: { input },
  },
});
