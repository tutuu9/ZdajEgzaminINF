// Bundles server entry points of the calling workspace into its dist/ directory.
// Production then runs one Node process on plain JavaScript, without tsx and its esbuild
// service in memory. Only @zdaj/* sources are bundled; npm packages stay in node_modules.
//
// Every output lies one level below the workspace, like src/, so paths derived from
// import.meta.url keep pointing at the repository root.
import { rm } from 'node:fs/promises';
import { build } from 'esbuild';

const entryPoints = process.argv.slice(2);
if (!entryPoints.length) throw new Error('Usage: node bundle-server.mjs <entry.ts> [...]');

await rm('dist', { recursive: true, force: true });
await build({
  entryPoints,
  outdir: 'dist',
  bundle: true,
  splitting: true,
  chunkNames: 'chunk-[name]-[hash]',
  format: 'esm',
  platform: 'node',
  target: 'node24',
  logLevel: 'warning',
  plugins: [
    {
      name: 'npm-packages-stay-external',
      setup(context) {
        context.onResolve({ filter: /^[^./]/ }, ({ path, kind }) =>
          kind === 'entry-point' || path.startsWith('@zdaj/') ? undefined : { external: true },
        );
      },
    },
  ],
});
