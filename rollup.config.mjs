import json from '@rollup/plugin-json';
import nodeResolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';
import typescript from '@rollup/plugin-typescript';

const dev = process.env.ROLLUP_WATCH === 'true';

export default {
  input: 'src/light-entity-card.ts',
  output: {
    file: 'dist/light-entity-card.js',
    format: 'es',
    sourcemap: dev,
    inlineDynamicImports: true,
  },
  plugins: [
    nodeResolve(),
    json(),
    typescript({ sourceMap: dev, inlineSources: dev }),
    !dev && terser({ ecma: 2022, module: true, format: { comments: false } }),
  ].filter(Boolean),
};
