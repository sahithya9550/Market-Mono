import { readFile, writeFile } from 'node:fs/promises';

const [template, engine] = await Promise.all([
  readFile('page.html', 'utf8'),
  readFile('engine.mjs', 'utf8')
]);

await writeFile('index.html', template.replace('/* ENGINE */', () => engine.replace(/^export /gm, '')));
