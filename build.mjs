// Copia angelus-sitio/ a dist/ y comprime HTML, CSS y JS (saca notas y espacios).
// Cloudflare publica dist/, así que las notas quedan solo en el repo.
import { cp, rm, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { transform } from 'esbuild';
import { minify } from 'html-minifier-terser';

const SRC = 'angelus-sitio';
const OUT = 'dist';

await rm(OUT, { recursive: true, force: true });
await cp(SRC, OUT, { recursive: true });

async function* files(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else yield p;
  }
}

for await (const file of files(OUT)) {
  const ext = extname(file);
  if (!['.html', '.css', '.js'].includes(ext)) continue;
  const code = await readFile(file, 'utf8');
  let out;
  if (ext === '.html') {
    out = await minify(code, {
      removeComments: true,
      collapseWhitespace: true,
      conservativeCollapse: true,
      minifyCSS: true,
      minifyJS: true,
    });
  } else {
    out = (await transform(code, {
      loader: ext.slice(1),
      minify: true,
      legalComments: 'none',
      charset: 'utf8',
    })).code;
  }
  await writeFile(file, out);
}

console.log('Listo: dist/ sin notas');
